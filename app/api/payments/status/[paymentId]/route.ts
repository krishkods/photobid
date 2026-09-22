import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { syncPaymentFromDodo } from "@/lib/payments/processor";
import { getPaymentsSupportEmail } from "@/lib/payments/support";
import Payment from "@/models/Payment";
import Post from "@/models/Post";

export const runtime = "nodejs";

export async function GET(request: NextRequest, context: { params: Promise<{ paymentId: string }> }) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) return NextResponse.json({ error: "Log in to view payment status." }, { status: 401 });

    const { paymentId } = await context.params;
    if (!isValidObjectId(paymentId)) return NextResponse.json({ error: "Invalid payment." }, { status: 400 });

    await connectDb();
    let payment = await Payment.findOne({ _id: paymentId, userId }).select("status processedAt failureReason postId invoiceUrl").lean();
    if (!payment) return NextResponse.json({ error: "Payment not found." }, { status: 404 });

    const isCancelledRequest = request.nextUrl.searchParams.get("cancelled") === "true";

    if (payment.status === "pending" || payment.status === "processing") {
      try {
        const synced = await syncPaymentFromDodo(paymentId);
        if (synced) {
          payment = {
            status: synced.status,
            processedAt: synced.processedAt ?? null,
            failureReason: synced.failureReason ?? null,
            postId: synced.postId,
            invoiceUrl: synced.invoiceUrl ?? null,
          };
        }
      } catch (error) {
        console.error("Payment status sync failed.", {
          paymentId,
          error: error instanceof Error ? error.message : "unknown",
        });
      }

      if (isCancelledRequest && (payment.status === "pending" || payment.status === "processing")) {
        await Payment.updateOne(
          { _id: paymentId, status: { $in: ["pending", "processing"] } },
          { $set: { status: "cancelled", failureReason: "Checkout was cancelled by user.", processedAt: new Date() } },
        );
        await Post.updateOne(
          { _id: payment.postId, status: "pending_payment" },
          { $set: { status: "cancelled", paymentStatus: "cancelled", visibility: "hidden" } },
        );
        payment = {
          ...payment,
          status: "cancelled",
          failureReason: "Checkout was cancelled by user.",
        };
      }
    }

    return NextResponse.json({
      status: payment.status,
      processedAt: payment.processedAt,
      failureReason: payment.failureReason,
      postId: payment.postId.toString(),
      invoiceUrl: payment.invoiceUrl ?? null,
      supportEmail: getPaymentsSupportEmail(),
    });
  } catch {
    return NextResponse.json({ error: "Could not load payment status." }, { status: 500 });
  }
}