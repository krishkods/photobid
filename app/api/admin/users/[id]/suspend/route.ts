import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import AdminActionLog from "@/models/AdminActionLog";
import User from "@/models/User";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const adminId = await getAdminUserId(request);
  const { id } = await context.params;
  if (!adminId) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid user." }, { status: 400 });
  const body: unknown = await request.json();
  const { reason, confirmed, permanent } = body as { reason?: unknown; confirmed?: unknown; permanent?: unknown };
  if (confirmed !== true || typeof reason !== "string" || reason.trim().length < 3 || reason.length > 1000 || typeof permanent !== "boolean") return NextResponse.json({ error: "A reason, confirmation, and suspension type are required." }, { status: 400 });
  await connectDb();
  const user = await User.findByIdAndUpdate(id, { accountStatus: permanent ? "terminated" : "suspended" }, { new: true }).select("_id accountStatus").lean();
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });
  await AdminActionLog.create({ adminId, targetType: "user", targetId: user._id, action: permanent ? "terminate" : "suspend", reason: reason.trim(), metadata: { accountStatus: user.accountStatus } });
  return NextResponse.json({ ok: true, user });
}