import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit } from "@/lib/rate-limit";
import { normalizeCaption, normalizeHandle, normalizeSocialUrl } from "@/lib/validation";
import Post from "@/models/Post";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: RouteContext<"/api/posts/[id]">) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post." }, { status: 400 });
    const currentUserId = await getRequestUserId(request);
    await connectDb();
    const post = await Post.findOne({ _id: id, visibility: "public", reviewStatus: { $ne: "rejected" }, moderationStatus: "active" }).lean();
    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });
    return NextResponse.json({ post: { id: post._id.toString(), handle: post.handle, socialUrl: post.socialUrl ?? "", profileClickCount: post.profileClickCount ?? 0, caption: post.caption, imageUrl: post.contentRating === "nsfw" && request.headers.get("x-nsfw-consent") !== "1" ? null : post.imageUrl, contentRating: post.contentRating ?? "general", bid: post.bid, createdAt: post.createdAt, isOwner: currentUserId === post.ownerId.toString() } });
  } catch { return NextResponse.json({ error: "Could not load post." }, { status: 500 }); }
}

export async function PATCH(request: NextRequest, context: RouteContext<"/api/posts/[id]">) {
  try {
    const ownerId = await getRequestUserId(request);
    if (!ownerId) return NextResponse.json({ error: "Log in to edit a post." }, { status: 401 });
    const rateLimit = await enforceRateLimit(request, "post-edit", 30, 60 * 60, ownerId);
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many edits. Try again later." }, { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } });
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post." }, { status: 400 });
    const body: unknown = await request.json();
    const { handle: rawHandle, socialUrl: rawSocialUrl, caption: rawCaption } = body as { handle?: unknown; socialUrl?: unknown; caption?: unknown };
    const handle = normalizeHandle(rawHandle);
    const socialUrl = normalizeSocialUrl(rawSocialUrl ?? "");
    const caption = normalizeCaption(rawCaption);
    if (!handle || socialUrl === null || caption === null) return NextResponse.json({ error: "Enter a valid handle and social link." }, { status: 400 });
    await connectDb();
    const post = await Post.findOneAndUpdate({ _id: id, ownerId, visibility: "public", moderationStatus: "active" }, { handle, socialUrl, caption }, { new: true }).lean();
    if (!post) return NextResponse.json({ error: "Post not found or cannot be edited." }, { status: 404 });
    return NextResponse.json({ post: { id: post._id.toString(), handle: post.handle, socialUrl: post.socialUrl ?? "", caption: post.caption } });
  } catch { return NextResponse.json({ error: "Could not update post." }, { status: 500 }); }
}

export async function DELETE(request: NextRequest, context: RouteContext<"/api/posts/[id]">) {
  try {
    const ownerId = await getRequestUserId(request);
    if (!ownerId) return NextResponse.json({ error: "Log in to delete a post." }, { status: 401 });
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post." }, { status: 400 });
    await connectDb();
    const result = await Post.deleteOne({ _id: id, ownerId });
    if (!result.deletedCount) return NextResponse.json({ error: "Post not found or cannot be deleted." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not delete post." }, { status: 500 }); }
}
