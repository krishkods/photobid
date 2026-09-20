import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";
import Report from "@/models/Report";
import AdminActionLog from "@/models/AdminActionLog";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: RouteContext<"/api/admin/reports/[id]">) {
  try {
    const adminId = await getAdminUserId(request);
    if (!adminId) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    const { id } = await context.params;
    if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid report." }, { status: 400 });
    const body: unknown = await request.json();
      const { status, hidePost, reviewerNote, confirmed } = body as { status?: unknown; hidePost?: unknown; reviewerNote?: unknown; confirmed?: unknown };
      if (!( ["reviewed", "dismissed", "actioned"] as string[]).includes(String(status)) || typeof hidePost !== "boolean" || confirmed !== true || typeof reviewerNote !== "string" || reviewerNote.trim().length < 3 || reviewerNote.length > 500) return NextResponse.json({ error: "A reason and explicit confirmation are required." }, { status: 400 });
    await connectDb();
    const report = await Report.findByIdAndUpdate(id, { status, reviewerId: adminId, reviewerNote: reviewerNote.trim() }, { new: true }).lean();
    if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });
    if (hidePost) await Post.findByIdAndUpdate(report.postId, { visibility: "hidden", moderationStatus: "hidden", reviewReason: reviewerNote.trim(), reviewedBy: adminId, reviewedAt: new Date() });
    await AdminActionLog.create({ adminId, targetType: "report", targetId: report._id, action: hidePost ? "action_report_and_hide" : "resolve_report", reason: reviewerNote.trim(), metadata: { postId: report.postId.toString(), status } });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not apply moderation action." }, { status: 500 }); }
}
