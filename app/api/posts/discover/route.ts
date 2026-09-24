import { NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";

type SerializablePost = {
  _id: {
    toString(): string;
  };
  handle: string;
  caption: string;
  socialUrl?: string;
  profileClickCount?: number;
  imageUrl: string;
  bid: number;
  boostCount?: number;
  contentRating?: string;
  createdAt?: Date;
};

function serialize(post: SerializablePost) {
  return {
    id: post._id.toString(),
    handle: post.handle,
    caption: post.caption,
    socialUrl: post.socialUrl ?? "",
    profileClickCount: post.profileClickCount ?? 0,
    imageUrl: post.contentRating === "nsfw" ? null : post.imageUrl,
    contentRating: post.contentRating ?? "general",
    bid: post.bid,
    boostCount: post.boostCount ?? 0,
    createdAt: post.createdAt,
  };
}

export async function GET() {
  try {
    await connectDb();

    const baseFilter = {
      visibility: "public",
      status: "published",
      reviewStatus: { $ne: "rejected" },
      moderationStatus: "active",
    };

    // All-time top 10 by bids (rankings)
    const rankings = await Post.find(baseFilter)
      .sort({ bid: -1, createdAt: -1 })
      .limit(10)
      .lean();

    const now = new Date();
    const startOfToday = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate(),
      ),
    );

    // Today's top 10 by bids
    const todayRankings = await Post.find({
      ...baseFilter,
      createdAt: { $gte: startOfToday },
    })
      .sort({ bid: -1, createdAt: -1 })
      .limit(10)
      .lean();

    // All-time top 10 by most profile visits
    const topVisits = await Post.find(baseFilter)
      .sort({ profileClickCount: -1, bid: -1, createdAt: -1 })
      .limit(10)
      .lean();

    // Today's top 10 by most profile visits
    const todayVisits = await Post.find({
      ...baseFilter,
      createdAt: { $gte: startOfToday },
    })
      .sort({ profileClickCount: -1, bid: -1, createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({
      rankings: rankings.map(serialize),
      todayRankings: todayRankings.map(serialize),
      topVisits: topVisits.map(serialize),
      todayVisits: todayVisits.map(serialize),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load discovery posts." },
      { status: 500 },
    );
  }
}