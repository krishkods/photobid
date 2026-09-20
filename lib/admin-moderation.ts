import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import AdminActionLog from "@/models/AdminActionLog";
import Post from "@/models/Post";

const postUpdates: Record<string, Record<string, unknown>> = {
  approve: { visibility: "public", reviewStatus: "approved", moderationStatus: "active" },
  reject: { visibility: "hidden", reviewStatus: "rejected", moderationStatus: "hidden" },
  hide: { visibility: "hidden", moderationStatus: "hidden" },
  remove: { visibility: "hidden", reviewStatus: "rejected", moderationStatus: "hidden" },
  restore: { visibility: "public", reviewStatus: "approved", moderationStatus: "active" },
};

export async function runPostAdminAction(request: NextRequest, id: string, action: string) {
  const adminId = await getAdminUserId(request);
  if (!adminId) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  if (!isValidObjectId(id) || !postUpdates[action]) return NextResponse.json({ error: "Invalid post action." }, { status: 400 });
  const body: unknown = await request.json();
  const { reason, confirmed } = body as { reason?: unknown; confirmed?: unknown };
  if (confirmed !== true || typeof reason !== "string" || reason.trim().length < 3 || reason.length > 1000) return NextResponse.json({ error: "A reason and explicit confirmation are required." }, { status: 400 });
  await connectDb();
  const post = await Post.findByIdAndUpdate(id, { ...postUpdates[action], reviewReason: reason.trim(), reviewedBy: adminId, reviewedAt: new Date() }, { new: true }).select("_id visibility reviewStatus").lean();
  if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });
  await AdminActionLog.create({ adminId, targetType: "post", targetId: post._id, action, reason: reason.trim(), metadata: { visibility: post.visibility, reviewStatus: post.reviewStatus } });
  return NextResponse.json({ ok: true, post });
}
