import { NextRequest } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import User from "@/models/User";

export async function getAdminUserId(request: NextRequest) {
  const userId = await getRequestUserId(request);
  if (!userId) return null;
  await connectDb();
  const user = await User.findById(userId).select("email role").lean();
  if (!user) return null;
  const configuredAdmins = new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
  return user.role === "admin" || configuredAdmins.has(user.email) ? userId : null;
}
