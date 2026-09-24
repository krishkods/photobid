import { NextRequest } from "next/server";

import { connectDb } from "@/lib/mongodb";
import { getSessionPayload, SESSION_COOKIE } from "@/lib/session";
import User from "@/models/User";

export async function getRequestUserId(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = await getSessionPayload(token);
  if (!payload) return null;

  try {
    await connectDb();
    const user = await User.findById(payload.userId)
      .select("tokenVersion accountStatus")
      .lean();

    if (!user) return null;
    if (user.accountStatus === "suspended" || user.accountStatus === "terminated") return null;

    const currentVersion = typeof user.tokenVersion === "number" ? user.tokenVersion : 0;
    if (payload.version !== currentVersion) return null;

    return user._id.toString();
  } catch {
    return null;
  }
}
