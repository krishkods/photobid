import { NextRequest, NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import PlatformVisit from "@/models/PlatformVisit";

export const runtime = "nodejs";

export async function GET() {
  try {
    await connectDb();
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    const [totalVisitors, todayVisitors] = await Promise.all([
      PlatformVisit.countDocuments(),
      PlatformVisit.countDocuments({ visitedAt: { $gte: startOfToday } }),
    ]);
    return NextResponse.json({ totalVisitors, todayVisitors });
  } catch {
    return NextResponse.json({ error: "Could not load visitor count." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const now = new Date();
    await connectDb();
    await PlatformVisit.create({ visitedAt: now });
    const startOfToday = new Date(now);
    startOfToday.setUTCHours(0, 0, 0, 0);
    const [totalVisitors, todayVisitors] = await Promise.all([
      PlatformVisit.countDocuments(),
      PlatformVisit.countDocuments({ visitedAt: { $gte: startOfToday } }),
    ]);
    return NextResponse.json({ totalVisitors, todayVisitors });
  } catch {
    return NextResponse.json({ error: "Could not record visit." }, { status: 500 });
  }
}
