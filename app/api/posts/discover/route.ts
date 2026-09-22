import { NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";

function serialize(post: { _id: { toString(): string }; handle: string; caption: string; socialUrl?: string; profileClickCount?: number; imageUrl: string; bid: number; contentRating?: string }) {
  return { id: post._id.toString(), handle: post.handle, caption: post.caption, socialUrl: post.socialUrl ?? "", profileClickCount: post.profileClickCount ?? 0, imageUrl: post.contentRating === "nsfw" ? null : post.imageUrl, contentRating: post.contentRating ?? "general", bid: post.bid };
}

export async function GET() {
  try {
    await connectDb();
    const now = new Date();
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const filter = { visibility: "public", status: "published", reviewStatus: { $ne: "rejected" }, moderationStatus: "active", createdAt: { $gte: startOfToday } };
    const rankings = await Post.find(filter).sort({ bid: -1, createdAt: -1 }).limit(3).lean();
    return NextResponse.json({ rankings: rankings.map(serialize) });
  } catch { return NextResponse.json({ error: "Could not load discovery posts." }, { status: 500 }); }
}
