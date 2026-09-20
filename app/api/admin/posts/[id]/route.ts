import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";
import AdminActionLog from "@/models/AdminActionLog";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: RouteContext<"/api/admin/posts/[id]">) {
  try {
    const adminId = await getAdminUserId(request);
    if (!adminId) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid post." }, { status: 400 });
    const body: unknown = await request.json();
    const { status, reason, confirmed } = body as { status?: unknown; reason?: unknown; confirmed?: unknown };
    if (status !== "active" && status !== "hidden") return NextResponse.json({ error: "Invalid moderation status." }, { status: 400 });
    if (confirmed !== true || typeof reason !== "string" || reason.trim().length < 3) return NextResponse.json({ error: "A reason and explicit confirmation are required." }, { status: 400 });
    await connectDb();
    const post = await Post.findByIdAndUpdate(id, { moderationStatus: status, visibility: status === "active" ? "public" : "hidden", reviewReason: reason.trim(), reviewedBy: adminId, reviewedAt: new Date() }, { new: true }).select("moderationStatus visibility").lean();
    if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });
    await AdminActionLog.create({ adminId, targetType: "post", targetId: post._id, action: status === "active" ? "restore" : "hide", reason: reason.trim(), metadata: { legacyRoute: true } });
    return NextResponse.json({ post: { id: post._id.toString(), moderationStatus: post.moderationStatus } });
  } catch { return NextResponse.json({ error: "Could not update post moderation." }, { status: 500 }); }
}
