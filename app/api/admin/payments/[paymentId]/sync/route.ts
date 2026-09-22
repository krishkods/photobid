import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import { syncPaymentFromDodo } from "@/lib/payments/processor";
import Payment from "@/models/Payment";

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

    await connectDb();
    const existing = await Payment.findById(paymentId).lean();
    if (!existing) {
      return NextResponse.json({ error: "Payment not found." }, { status: 404 });
    }

    const synced = await syncPaymentFromDodo(paymentId);
    const finalPayment = synced ?? (await Payment.findById(paymentId).lean());

    return NextResponse.json({
      ok: true,
      payment: {
        id: finalPayment._id.toString(),
        status: finalPayment.status,
        providerPaymentId: finalPayment.providerPaymentId ?? null,
        processedAt: finalPayment.processedAt ?? null,
        failureReason: finalPayment.failureReason ?? null,
        invoiceUrl: finalPayment.invoiceUrl ?? null,
      },
    });
  } catch (error) {
    console.error("Admin payment sync failed.", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not sync payment from Dodo." },
      { status: 500 },
    );
  }
}
