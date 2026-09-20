import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import User from "@/models/User";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) return NextResponse.json({ user: null }, { status: 401 });
    await connectDb();
    const user = await User.findById(userId).select("email name description socialMedia").lean();
    if (!user) return NextResponse.json({ user: null }, { status: 401 });
    return NextResponse.json({ user: { id: user._id.toString(), email: user.email, name: user.name || "", description: user.description || "", socialMedia: user.socialMedia || {} } });
  } catch { return NextResponse.json({ error: "Could not load the current user." }, { status: 500 }); }
}
