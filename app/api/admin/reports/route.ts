import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import Report from "@/models/Report";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    if (!(await getAdminUserId(request))) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const status = request.nextUrl.searchParams.get("status");
    const reports = await Report.find(status ? { status } : {}).sort({ createdAt: -1 }).limit(100).populate("postId", "handle caption imageUrl visibility contentRating reviewStatus").populate("reporterId", "email").lean();
    return NextResponse.json({ reports });
  } catch { return NextResponse.json({ error: "Could not load reports." }, { status: 500 }); }
}
