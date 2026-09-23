import { NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";

type SerializablePost = {
  _id: { toString(): string };
  handle: string;
  caption: string;
  socialUrl?: string;
  profileClickCount?: number;
  imageUrl: string;
  bid: number;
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
    imageUrl:
      post.contentRating === "nsfw" ? null : post.imageUrl,
    contentRating: post.contentRating ?? "general",
    bid: post.bid,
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

    // All-time top 3
    const rankings = await Post.find(baseFilter)
      .sort({ bid: -1, createdAt: -1 })
      .limit(3)
      .lean();

    // Today's top 10
    // const now = new Date();

    // const startOfToday = new Date(
    //   Date.UTC(
    //     now.getUTCFullYear(),
    //     now.getUTCMonth(),
    //     now.getUTCDate(),
    //   ),
    // );

    // const todayRankings = await Post.find({
    //   ...baseFilter,
    //   createdAt: { $gte: startOfToday },
    // })
    //   .sort({ bid: -1, createdAt: -1 })
    //   .limit(10)
    //   .lean();

    const now = new Date();

const startOfToday = new Date(
  Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  ),
);

const todayRankings = await Post.find({
  ...baseFilter,
  createdAt: { $gte: startOfToday },
})
  .sort({ bid: -1, createdAt: -1 })
  .limit(10)
  .lean();

// Temporary placeholders for testing
const placeholderTodayRankings = Array.from(
  { length: 10 },
  (_, index) => ({
    id: `placeholder-today-${index + 1}`,
    handle: `creator${index + 1}`,
    caption: `Discover today's trending creator #${index + 1}`,
    socialUrl: "",
    profileClickCount: 0,
    imageUrl: null,
    contentRating: "general",
    bid: 0,
    createdAt: new Date(),
  }),
);

    return NextResponse.json({
      rankings: rankings.map(serialize),
      // todayRankings: todayRankings.map(serialize),
      todayRankings: placeholderTodayRankings,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load discovery posts." },
      { status: 500 },
    );
  }
}