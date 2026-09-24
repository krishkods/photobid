import { NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";

export type TickerEvent = {
  id: string;
  type: "dethrone" | "boost" | "podium" | "monopoly" | "war";
  headline: string;
  subtext: string;
  handle: string;
  rivalHandle?: string;
  bid: number;
  postId?: string;
  timestamp: string;
};

export async function GET() {
  try {
    await connectDb();

    const baseFilter = {
      visibility: "public",
      status: "published",
      reviewStatus: { $ne: "rejected" },
      moderationStatus: "active",
    };

    // Fetch top 5 posts by bid and top 5 recent posts
    const [topPosts, recentBoosted] = await Promise.all([
      Post.find(baseFilter).sort({ bid: -1, createdAt: -1 }).limit(5).lean(),
      Post.find({ ...baseFilter, boostCount: { $gt: 0 } })
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const events: TickerEvent[] = [];

    // 1. Dethrone event between rank 1 and rank 2 if both exist
    if (topPosts.length >= 2) {
      const king = topPosts[0];
      const challenger = topPosts[1];
      const diff = Math.max(0.5, king.bid - challenger.bid).toFixed(2);

      events.push({
        id: `dethrone-${king._id}`,
        type: "dethrone",
        headline: `🚨 DETHRONED ALERT: @${king.handle.replace(/^@/, "")} seized the #1 Billboard with $${king.bid.toFixed(2)}!`,
        subtext: `@${challenger.handle.replace(/^@/, "")} dropped to #2 (trail by $${diff})`,
        handle: king.handle,
        rivalHandle: challenger.handle,
        bid: king.bid,
        postId: king._id.toString(),
        timestamp: "Just now",
      });
    }

    // 2. Boost events from recentBoosted
    for (const post of recentBoosted) {
      events.push({
        id: `boost-${post._id}-${post.boostCount}`,
        type: "boost",
        headline: `⚡ COMMUNITY BOOST: @${post.handle.replace(/^@/, "")} was boosted by supporters!`,
        subtext: `${post.boostCount} boosts active • Total power: $${post.bid.toFixed(2)}`,
        handle: post.handle,
        bid: post.bid,
        postId: post._id.toString(),
        timestamp: "2m ago",
      });
    }

    // 3. Podium locks from top posts
    if (topPosts.length >= 3) {
      const third = topPosts[2];
      events.push({
        id: `podium-${third._id}`,
        type: "podium",
        headline: `🥉 PODIUM CLASH: @${third.handle.replace(/^@/, "")} holds the #3 spot at $${third.bid.toFixed(2)}!`,
        subtext: "Only $1 more needed for someone to knock them off the podium",
        handle: third.handle,
        bid: third.bid,
        postId: third._id.toString(),
        timestamp: "5m ago",
      });
    }

    // 4. Category monopoly alert
    if (topPosts[0]) {
      events.push({
        id: `monopoly-${topPosts[0]._id}`,
        type: "monopoly",
        headline: `👑 NICHE MONOPOLY: @${topPosts[0].handle.replace(/^@/, "")} controls 100% of the ${topPosts[0].category || "Creators"} spotlight!`,
        subtext: "Challenge their reign before today's billboard locks at midnight",
        handle: topPosts[0].handle,
        bid: topPosts[0].bid,
        postId: topPosts[0]._id.toString(),
        timestamp: "Live",
      });
    }

    // 5. If few or no posts in DB, supply exciting defaults so visitors instantly feel the competition
    if (events.length === 0) {
      events.push(
        {
          id: "def-1",
          type: "dethrone",
          headline: "🚨 DETHRONED ALERT: The #1 Billboard is up for grabs!",
          subtext: "Place the winning bid to claim the crown before midnight lock",
          handle: "@yourname",
          bid: 10,
          timestamp: "Live",
        },
        {
          id: "def-2",
          type: "war",
          headline: "🔥 MIDNIGHT BILLBOARD SEAL: 1st Place will be immortalized in Hall of Fame!",
          subtext: "Every visitor worldwide will see the daily winner archive",
          handle: "@challenger",
          bid: 25,
          timestamp: "Counting down",
        },
        {
          id: "def-3",
          type: "boost",
          headline: "⚡ COMMUNITY BOOSTING ACTIVE: Anyone can rally behind any creator to push them to #1!",
          subtext: "Support your favorite creator's ranking",
          handle: "@community",
          bid: 15,
          timestamp: "Trending",
        }
      );
    }

    return NextResponse.json({ events });
  } catch (error) {
    console.error("Error fetching ticker events:", error);
    return NextResponse.json(
      {
        events: [
          {
            id: "fallback-1",
            type: "dethrone",
            headline: "🚨 LIVE COMPETITION: Claim the #1 Billboard before midnight!",
            subtext: "Top 3 spots are permanently archived in the Hall of Fame",
            handle: "@photobid",
            bid: 10,
            timestamp: "Now",
          },
        ],
      },
      { status: 200 }
    );
  }
}
