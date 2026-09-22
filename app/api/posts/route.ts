import { NextRequest, NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { escapeRegex } from "@/lib/validation";
import Payment from "@/models/Payment";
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
    const ranking = request.nextUrl.searchParams.get("ranking") === "today" ? "today" : "all-time";
    const mine = request.nextUrl.searchParams.get("mine") === "true";
    if (mine && !currentUserId) return NextResponse.json({ error: "Log in to view your posts." }, { status: 401 });
    const filter = mine
      ? { ownerId: currentUserId, status: { $nin: ["deleted", "cancelled"] }, reviewStatus: { $ne: "rejected" } }
      : { visibility: "public", status: "published", reviewStatus: { $ne: "rejected" }, moderationStatus: "active", ...(ranking === "today" ? { createdAt: { $gte: new Date(new Date().setUTCHours(0, 0, 0, 0)) } } : {}), ...(rawQuery ? { handle: { $regex: escapeRegex(rawQuery), $options: "i" } } : {}) };
    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ bid: -1, createdAt: -1 }).skip((page - 1) * POSTS_PER_PAGE).limit(POSTS_PER_PAGE).lean(),
      Post.countDocuments(filter),
    ]);
    const checkoutUrlByPaymentId = new Map<string, string>();
    if (mine) {
      const pendingPaymentIds = posts
        .filter((post) => post.paymentId && (post.status === "pending_payment" || post.status === "payment_failed"))
        .map((post) => post.paymentId);
      if (pendingPaymentIds.length) {
        const pendingPayments = await Payment.find({
          _id: { $in: pendingPaymentIds },
          status: { $in: ["pending", "processing"] },
        }).select("_id checkoutUrl").lean();
        for (const payment of pendingPayments) {
          if (payment.checkoutUrl && payment.checkoutUrl !== "pending") {
            checkoutUrlByPaymentId.set(payment._id.toString(), payment.checkoutUrl);
          }
        }
      }
    }
    const consented = request.headers.get("x-nsfw-consent") === "1";
    return NextResponse.json({
      posts: posts.map((post) => ({
        id: post._id.toString(), handle: post.handle, socialUrl: post.socialUrl ?? "", profileClickCount: post.profileClickCount ?? 0, caption: post.caption,
        imageUrl: post.contentRating === "nsfw" && !consented ? null : post.imageUrl,
        contentRating: post.contentRating ?? "general", bid: post.bid, createdAt: post.createdAt,
        status: post.status,
        paymentStatus: post.paymentStatus ?? null,
        paymentId: post.paymentId?.toString() ?? null,
        checkoutUrl: post.paymentId ? checkoutUrlByPaymentId.get(post.paymentId.toString()) ?? null : null,
        isOwner: currentUserId === post.ownerId.toString(),
      })),
      total, page,
    });
  } catch { return NextResponse.json({ error: "Could not load posts." }, { status: 500 }); }
}

export async function POST() {
  return NextResponse.json(
    { error: "Direct publishing is unavailable. Create a checkout session before publishing a post." },
    { status: 410 },
  );
}
