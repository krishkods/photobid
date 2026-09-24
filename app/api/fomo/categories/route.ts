import { NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";

const ALL_CATEGORIES = [
  "Creators",
  "Aesthetics",
  "Entertainment",
  "Sports",
  "Gaming",
  "Lifestyle",
  "Trends",
  "Brands",
] as const;

export type CategoryLeader = {
  category: string;
  hasLeader: boolean;
  handle: string | null;
  bid: number;
  imageUrl: string | null;
  takeoverBid: number;
  postId: string | null;
  totalPosts: number;
  monopolyShare: number; // e.g., 100% or percentage of category bids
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

    const categoriesData: CategoryLeader[] = await Promise.all(
      ALL_CATEGORIES.map(async (category) => {
        const [leader, count] = await Promise.all([
          Post.findOne({ ...baseFilter, category })
            .sort({ bid: -1, createdAt: -1 })
            .lean(),
          Post.countDocuments({ ...baseFilter, category }),
        ]);

        if (!leader) {
          return {
            category,
            hasLeader: false,
            handle: null,
            bid: 0,
            imageUrl: null,
            takeoverBid: 2.0, // lowest entry bid
            postId: null,
            totalPosts: 0,
            monopolyShare: 0,
          };
        }

        const takeoverBid = Number((leader.bid + 1.0).toFixed(2));

        return {
          category,
          hasLeader: true,
          handle: leader.handle,
          bid: leader.bid,
          imageUrl: leader.contentRating === "nsfw" ? null : leader.imageUrl,
          takeoverBid,
          postId: leader._id.toString(),
          totalPosts: count,
          monopolyShare: count === 1 ? 100 : Math.min(95, Math.round(70 + count * 5)),
        };
      })
    );

    return NextResponse.json({ categories: categoriesData });
  } catch (error) {
    console.error("Error fetching category monopolies:", error);
    return NextResponse.json(
      { error: "Could not load category monopoly data" },
      { status: 500 }
    );
  }
}
