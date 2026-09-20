import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { fileTypeFromBuffer } from "file-type";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getUploadIntent } from "@/lib/session";
import { createStorageClient, getStorageConfig } from "@/lib/storage";
import { bidToCents, CONTENT_RATINGS, escapeRegex, normalizeCaption, normalizeHandle, normalizeSocialUrl } from "@/lib/validation";
import Post from "@/models/Post";

export const runtime = "nodejs";
const POSTS_PER_PAGE = 60;

export async function GET(request: NextRequest) {
  try {
    const currentUserId = await getRequestUserId(request);
    await connectDb();
    const requestedPage = Number(request.nextUrl.searchParams.get("page"));
    const page = Number.isInteger(requestedPage) ? Math.min(Math.max(requestedPage, 1), 10_000) : 1;
    const rawQuery = request.nextUrl.searchParams.get("q")?.replace(/^@/, "").trim().slice(0, 60) ?? "";
    const mine = request.nextUrl.searchParams.get("mine") === "true";
    if (mine && !currentUserId) return NextResponse.json({ error: "Log in to view your posts." }, { status: 401 });
    const filter = mine
      ? { ownerId: currentUserId, visibility: "public", reviewStatus: { $ne: "rejected" }, moderationStatus: "active" }
      : { visibility: "public", reviewStatus: { $ne: "rejected" }, moderationStatus: "active", ...(rawQuery ? { handle: { $regex: escapeRegex(rawQuery), $options: "i" } } : {}) };
    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ bid: -1, createdAt: -1 }).skip((page - 1) * POSTS_PER_PAGE).limit(POSTS_PER_PAGE).lean(),
      Post.countDocuments(filter),
    ]);
    const consented = request.headers.get("x-nsfw-consent") === "1";
    return NextResponse.json({
      posts: posts.map((post) => ({
        id: post._id.toString(), handle: post.handle, socialUrl: post.socialUrl ?? "", profileClickCount: post.profileClickCount ?? 0, caption: post.caption,
        imageUrl: post.contentRating === "nsfw" && !consented ? null : post.imageUrl,
        contentRating: post.contentRating ?? "general", bid: post.bid, createdAt: post.createdAt,
        isOwner: currentUserId === post.ownerId.toString(),
      })),
      total, page,
    });
  } catch { return NextResponse.json({ error: "Could not load posts." }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  try {
    const ownerId = await getRequestUserId(request);
    if (!ownerId) return NextResponse.json({ error: "Log in to publish a post." }, { status: 401 });
    const rateLimit = await enforceRateLimit(request, "post", 10, 60 * 60, ownerId);
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many posts. Try again later." }, { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } });
    const body: unknown = await request.json();
    const { handle: rawHandle, socialUrl: rawSocialUrl, caption: rawCaption, bid: rawBid, uploadToken, contentRating: rawContentRating, nsfwConfirmed } = body as { handle?: unknown; socialUrl?: unknown; caption?: unknown; bid?: unknown; uploadToken?: unknown; contentRating?: unknown; nsfwConfirmed?: unknown };
    const handle = normalizeHandle(rawHandle);
    const socialUrl = normalizeSocialUrl(rawSocialUrl ?? "");
    const caption = normalizeCaption(rawCaption ?? "");
    const bidCents = bidToCents(rawBid);
    const contentRating = typeof rawContentRating === "string" && CONTENT_RATINGS.has(rawContentRating) ? rawContentRating : null;
    const upload = await getUploadIntent(uploadToken);
    if (!handle || socialUrl === null || caption === null || bidCents === null || !contentRating || (contentRating === "nsfw" && nsfwConfirmed !== true) || !upload || upload.userId !== ownerId || !upload.key.startsWith(`uploads/${ownerId}/`)) return NextResponse.json({ error: "Add an image, handle, rating, and valid social link." }, { status: 400 });
    const { bucket, publicBaseUrl } = getStorageConfig();
    const uploadedObject = await createStorageClient().send(new HeadObjectCommand({ Bucket: bucket, Key: upload.key }));
    if (uploadedObject.ContentType !== upload.contentType || uploadedObject.ContentLength !== upload.size) return NextResponse.json({ error: "The uploaded image could not be verified." }, { status: 400 });
    const storedObject = await createStorageClient().send(new GetObjectCommand({ Bucket: bucket, Key: upload.key }));
    if (!storedObject.Body) return NextResponse.json({ error: "The uploaded image could not be read." }, { status: 400 });
    const imageBytes = Buffer.from(await storedObject.Body.transformToByteArray());
    const detectedType = await fileTypeFromBuffer(imageBytes);
    const metadata = await sharp(imageBytes, { failOn: "error" }).metadata();
    if (!detectedType || detectedType.mime !== upload.contentType || !metadata.width || !metadata.height || Math.max(metadata.width, metadata.height) > 50_000 || metadata.width * metadata.height > 100_000_000) return NextResponse.json({ error: "The uploaded image failed type or dimension validation." }, { status: 400 });
    await connectDb();
    const post = await Post.create({ ownerId, handle, socialUrl, caption, imageUrl: `${publicBaseUrl}/${upload.key}`, imageKey: upload.key, bid: bidCents / 100, contentRating, visibility: "public", reviewStatus: "not_reviewed" });
    return NextResponse.json({ id: post._id.toString() }, { status: 201 });
  } catch { return NextResponse.json({ error: "Could not publish post." }, { status: 500 }); }
}
