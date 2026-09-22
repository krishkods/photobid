import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit } from "@/lib/rate-limit";
import Post from "@/models/Post";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post." }, { status: 400 });
    const rateLimit = await enforceRateLimit(request, "profile-click", 120, 60 * 60);
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many profile clicks." }, { status: 429 });
    await connectDb();
    const post = await Post.findOneAndUpdate(
      { _id: id, visibility: "public", status: "published", reviewStatus: { $ne: "rejected" }, moderationStatus: "active", socialUrl: { $ne: "" } },
      { $inc: { profileClickCount: 1 } },
      { new: true, projection: "profileClickCount" },
    ).lean();
    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });
    return NextResponse.json({ profileClickCount: post.profileClickCount });
  } catch { return NextResponse.json({ error: "Could not record profile click." }, { status: 500 }); }
}