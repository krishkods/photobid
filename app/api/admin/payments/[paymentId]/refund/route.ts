import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import { createDodoRefund } from "@/lib/payments/dodo/gateway";
import AdminActionLog from "@/models/AdminActionLog";
import Payment from "@/models/Payment";
import Post from "@/models/Post";

export const runtime = "nodejs";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ paymentId: string }> },
) {
  try {
    const adminId = await getAdminUserId(request);
    if (!adminId) {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }

    const { paymentId } = await context.params;
    if (!isValidObjectId(paymentId)) {
      return NextResponse.json({ error: "Invalid payment identifier." }, { status: 400 });
    }

    let reason = "Refund issued by administrator.";
    let refundAmountCents: number | undefined;

    try {
      const body = await request.json() as { reason?: string; amountCents?: number };
      if (typeof body.reason === "string" && body.reason.trim()) {
        reason = body.reason.trim().slice(0, 500);
      }
      if (typeof body.amountCents === "number" && body.amountCents > 0) {
        refundAmountCents = body.amountCents;
      }
    } catch {
      // Empty or invalid body is acceptable; defaults will be used
    }

    await connectDb();
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    if (payment.status !== "paid") {
      return NextResponse.json(
        { error: `Payment cannot be refunded because status is ${payment.status}.` },
        { status: 400 },
      );
    }

    if (!payment.providerPaymentId) {
      return NextResponse.json(
        { error: "Payment does not have a provider payment identifier." },
        { status: 400 },
      );
    }

    let refundResult;
    try {
      refundResult = await createDodoRefund({
        providerPaymentId: payment.providerPaymentId,
        amountCents: refundAmountCents,
        reason,
      });
    } catch (dodoError) {
      console.error("Dodo refund call failed.", {
        paymentId,
        error: dodoError instanceof Error ? dodoError.message : "unknown",
      });
      return NextResponse.json(
        { error: dodoError instanceof Error ? dodoError.message : "Dodo Payments refund failed." },
        { status: 502 },
      );
    }

    payment.status = "refunded";
    payment.processedAt = new Date();
    await payment.save();

    await Post.updateOne(
      { _id: payment.postId },
      { $set: { paymentStatus: "refunded", visibility: "hidden" } },
    );

    await AdminActionLog.create({
      adminId,
      targetType: "payment",
      targetId: payment._id,
      action: "refund",
      reason,
      metadata: {
        refundId: refundResult.refund_id,
        amountCents: refundResult.amount ?? payment.amountCents,
        postId: payment.postId,
        userId: payment.userId,
      },
    });

    return NextResponse.json({
      ok: true,
      refundId: refundResult.refund_id,
      status: "refunded",
    });
  } catch (error) {
    console.error("Admin payment refund failed.", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json({ error: "Could not issue refund." }, { status: 500 });
  }
}
