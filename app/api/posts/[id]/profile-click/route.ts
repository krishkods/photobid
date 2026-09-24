import { createHash } from "crypto";
import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit, getClientAddress } from "@/lib/rate-limit";
import { SESSION_COOKIE, getSessionUserId } from "@/lib/session";
import Post from "@/models/Post";
import PostProfileVisit from "@/models/PostProfileVisit";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post." }, { status: 400 });

    const rateLimit = await enforceRateLimit(request, "profile-click", 120, 60 * 60);
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many profile clicks." }, { status: 429 });

    await connectDb();

    // Verify post exists and is eligible
    const post = await Post.findOne({
      _id: id,
      visibility: "public",
      status: "published",
      reviewStatus: { $ne: "rejected" },
      moderationStatus: "active",
      socialUrl: { $ne: "" },
    }).select("profileClickCount ownerId").lean();

    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

    // Determine unique visitor identity
    const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
    const userId = await getSessionUserId(sessionToken);

    // If post owner is viewing their own profile link, do not count as visit
    if (userId && post.ownerId && post.ownerId.toString() === userId) {
      return NextResponse.json({
        profileClickCount: post.profileClickCount ?? 0,
        unique: false,
        isOwner: true,
      });
    }

    const clientIp = getClientAddress(request);
    const visitorHeader = request.headers.get("x-visitor-id")?.trim() || "";
    const userAgent = request.headers.get("user-agent") || "";

    let visitorHash: string;
    if (userId) {
      visitorHash = `user:${userId}`;
    } else {
      const seed = visitorHeader ? `${clientIp}:${visitorHeader}` : `${clientIp}:${userAgent}`;
      visitorHash = `anon:${createHash("sha256").update(seed).digest("hex")}`;
    }

    let isUnique = false;
    try {
      await PostProfileVisit.create({
        postId: id,
        visitorHash,
        visitedAt: new Date(),
      });
      isUnique = true;
    } catch (err: unknown) {
      // 11000 is Mongo duplicate key error => already visited
      if (err && typeof err === "object" && "code" in err && (err as { code: number }).code === 11000) {
        isUnique = false;
      } else {
        throw err;
      }
    }

    let updatedCount = post.profileClickCount ?? 0;
    if (isUnique) {
      const updatedPost = await Post.findByIdAndUpdate(
        id,
        { $inc: { profileClickCount: 1 } },
        { new: true, projection: "profileClickCount" }
      ).lean();
      updatedCount = updatedPost?.profileClickCount ?? (updatedCount + 1);
    }

    return NextResponse.json({
      profileClickCount: updatedCount,
      unique: isUnique,
    });
  } catch {
    return NextResponse.json({ error: "Could not record profile click." }, { status: 500 });
  }
}