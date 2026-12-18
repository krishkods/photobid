import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import { syncPaymentFromDodo } from "@/lib/payments/processor";
import { getPaymentsSupportEmail } from "@/lib/payments/support";
import Payment from "@/models/Payment";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  try {
    const { paymentId } = await context.params;
    if (!isValidObjectId(paymentId)) {
      return NextResponse.json({ error: "Invalid payment identifier." }, { status: 400 });
    }

    await connectDb();
    let payment = await Payment.findOne({ _id: paymentId })
      .select("status processedAt failureReason countryCode countryName invoiceUrl amountCents")
      .lean();

    if (!payment) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    if (payment.status === "pending" || payment.status === "processing") {
      try {
        const synced = await syncPaymentFromDodo(paymentId);
        if (synced) {
          payment = {
            status: synced.status,
            processedAt: synced.processedAt ?? null,
            failureReason: synced.failureReason ?? null,
            countryCode: synced.countryCode ?? payment.countryCode,
            countryName: synced.countryName ?? payment.countryName,
            invoiceUrl: synced.invoiceUrl ?? null,
            amountCents: synced.amountCents,
          };
        }
      } catch (error) {
        console.error("Payment status sync failed:", error);
      }
    }

    return NextResponse.json({
      status: payment.status,
      processedAt: payment.processedAt,
      failureReason: payment.failureReason,
      countryCode: payment.countryCode,
      countryName: payment.countryName,
      invoiceUrl: payment.invoiceUrl ?? null,
      supportEmail: getPaymentsSupportEmail(),
    });
  } catch (error) {
    console.error("Payment status load error:", error);
    return NextResponse.json({ error: "Could not load payment status." }, { status: 500 });
  }
}