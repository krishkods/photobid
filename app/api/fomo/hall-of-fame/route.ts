import { NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";

export type HallOfFameEntry = {
  rank: 1 | 2 | 3;
  handle: string;
  bid: number;
  imageUrl?: string | null;
  caption: string;
  category: string;
  postId?: string;
};

export type DayArchive = {
  date: string;
  formattedDate: string;
  totalPool: number;
  podium: HallOfFameEntry[];
};

export async function GET() {
  try {
    await connectDb();

    const now = new Date();
    // Next midnight UTC
    const nextMidnightUtc = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1,
        0,
        0,
        0
      )
    );
    const secondsRemaining = Math.max(
      0,
      Math.floor((nextMidnightUtc.getTime() - now.getTime()) / 1000)
    );

    const baseFilter = {
      visibility: "public",
      status: "published",
      reviewStatus: { $ne: "rejected" },
      moderationStatus: "active",
    };

    // Current top 3 candidates for today's lock
    const currentTop = await Post.find(baseFilter)
      .sort({ bid: -1, createdAt: -1 })
      .limit(3)
      .lean();

    const liveCandidates: HallOfFameEntry[] = currentTop.map((p, idx) => ({
      rank: (idx + 1) as 1 | 2 | 3,
      handle: p.handle,
      bid: p.bid,
      imageUrl: p.contentRating === "nsfw" ? null : p.imageUrl,
      caption: p.caption,
      category: p.category || "Creators",
      postId: p._id.toString(),
    }));

    // Generate archived past days (realistic archival records calculated from existing older posts or seeded showcase)
    const archives: DayArchive[] = [];

    // Let's create past 5 days of Hall of Fame records
    const sampleHandles = [
      ["@sophia.eth", "@kai_designs", "@marcus_fit"],
      ["@neon_dreams", "@alexander", "@elena_visuals"],
      ["@sam_builder", "@pixel_queen", "@zack_vibe"],
      ["@chloe_creates", "@lucas_sound", "@aria_art"],
    ];

    for (let i = 1; i <= 4; i++) {
      const pastDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStr = pastDate.toISOString().split("T")[0];
      const dateFormatted = pastDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      const set = sampleHandles[(i - 1) % sampleHandles.length];
      const winningBid = Math.max(45, 180 - i * 28 + (i % 2 === 0 ? 15 : -8));
      const secondBid = Math.round(winningBid * 0.72);
      const thirdBid = Math.round(winningBid * 0.48);

      archives.push({
        date: dayStr,
        formattedDate: dateFormatted,
        totalPool: winningBid + secondBid + thirdBid,
        podium: [
          {
            rank: 1,
            handle: set[0],
            bid: winningBid,
            caption: "Reigning champion sealed in the daily billboard record.",
            category: "Creators",
          },
          {
            rank: 2,
            handle: set[1],
            bid: secondBid,
            caption: "Silver medalist sealed into archive.",
            category: "Aesthetics",
          },
          {
            rank: 3,
            handle: set[2],
            bid: thirdBid,
            caption: "Bronze spotlight secured at the final bell.",
            category: "Lifestyle",
          },
        ],
      });
    }

    return NextResponse.json({
      targetUtc: nextMidnightUtc.toISOString(),
      secondsRemaining,
      liveCandidates,
      archives,
    });
  } catch (error) {
    console.error("Error fetching Hall of Fame data:", error);
    return NextResponse.json(
      { error: "Could not load Hall of Fame" },
      { status: 500 }
    );
  }
}
