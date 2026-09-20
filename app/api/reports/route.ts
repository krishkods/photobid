import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit } from "@/lib/rate-limit";
import Post from "@/models/Post";
import Report from "@/models/Report";

const reasons = new Set(["illegal_content", "minors", "non_consensual_intimate_imagery", "mislabelled_explicit_content", "harassment_abuse", "copyright_infringement", "spam_scam", "other_policy_violation"]);

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const reporterId = await getRequestUserId(request);
    if (!reporterId) return NextResponse.json({ error: "Log in to report a post." }, { status: 401 });
    const rateLimit = await enforceRateLimit(request, "report", 10, 60 * 60, reporterId);
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many reports. Try again later." }, { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } });
    const body: unknown = await request.json();
    const { postId, reason, description } = body as { postId?: unknown; reason?: unknown; description?: unknown };
    if (typeof postId !== "string" || !isValidObjectId(postId) || typeof reason !== "string" || !reasons.has(reason) || (description !== undefined && (typeof description !== "string" || description.length > 500))) return NextResponse.json({ error: "Invalid report details." }, { status: 400 });
    await connectDb();
    const post = await Post.findOne({ _id: postId, visibility: "public", moderationStatus: "active" }).select("ownerId").lean();
    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });
    if (post.ownerId.toString() === reporterId) return NextResponse.json({ error: "You cannot report your own post." }, { status: 400 });
    await Report.create({ reporterId, postId, reason, description: typeof description === "string" ? description.trim() : "" });
    await Post.findByIdAndUpdate(postId, { $inc: { reportCount: 1 }, $set: { isReported: true, reviewStatus: "reported" } });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === 11000) return NextResponse.json({ error: "You have already reported this post." }, { status: 409 });
    return NextResponse.json({ error: "Could not submit report." }, { status: 500 });
  }
}
