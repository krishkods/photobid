import { NextRequest, NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import { bidToCents } from "@/lib/validation";
import Post from "@/models/Post";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const bid = Number(request.nextUrl.searchParams.get("bid"));
    const bidCents = bidToCents(bid);
    if (bidCents === null) return NextResponse.json({ error: "Enter a valid bid amount." }, { status: 400 });
    await connectDb();
    const higherBids = await Post.countDocuments({ visibility: "public", status: "published", reviewStatus: { $ne: "rejected" }, moderationStatus: "active", bid: { $gt: bidCents / 100 } });
    // A new post wins ties because the gallery sorts equal bids by newest first.
    return NextResponse.json({ rank: higherBids + 1 });
  } catch { return NextResponse.json({ error: "Could not estimate rank." }, { status: 500 }); }
}
