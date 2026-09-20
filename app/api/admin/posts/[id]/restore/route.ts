import { NextRequest } from "next/server";
import { runPostAdminAction } from "@/lib/admin-moderation";
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) { return runPostAdminAction(request, (await context.params).id, "restore"); }
