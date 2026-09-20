import { NextRequest, NextResponse } from "next/server";
import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export async function GET(request: NextRequest) {
  try {
    if (!(await getAdminUserId(request))) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    await connectDb();
    const posts = await Post.find({}).sort({ createdAt: -1 }).limit(100).select("handle caption imageUrl contentRating visibility reviewStatus reviewReason reportCount isReported bid createdAt ownerId").lean();
    return NextResponse.json({ posts });
  } catch { return NextResponse.json({ error: "Could not load posts." }, { status: 500 }); }
}
