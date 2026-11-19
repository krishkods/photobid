import { NextRequest, NextResponse } from "next/server";

import { getAdminUserId } from "@/lib/admin";
import { connectDb } from "@/lib/mongodb";
import { syncPaymentFromDodo } from "@/lib/payments/processor";
import Payment from "@/models/Payment";
import PaymentWebhookEvent from "@/models/PaymentWebhookEvent";

export const runtime = "nodejs";

const STALE_PAYMENT_MS = 24 * 60 * 60 * 1000;
const STALE_WEBHOOK_MS = 10 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    if (!(await getAdminUserId(request))) {
      return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
    }

    await connectDb();
    const now = new Date();
    const stalePaymentBefore = new Date(now.getTime() - STALE_PAYMENT_MS);
    const staleWebhookBefore = new Date(now.getTime() - STALE_WEBHOOK_MS);

    const pendingPayments = await Payment.find({
      status: { $in: ["pending", "processing"] },
      createdAt: { $lte: stalePaymentBefore },
    }).select("_id status").lean();

    let recoveredPaidCount = 0;
    const expiredPaymentIds: unknown[] = [];

    for (const payment of pendingPayments) {
      try {
        const synced = await syncPaymentFromDodo(payment._id.toString());
        if (synced && synced.status === "paid") {
          recoveredPaidCount += 1;
          continue;
        }
      } catch {
        // sync failed
      }
      expiredPaymentIds.push(payment._id);
    }

    const expiredPayments = await Payment.updateMany(
      { _id: { $in: expiredPaymentIds }, status: { $in: ["pending", "processing"] } },
      { $set: { status: "expired", failureReason: "Checkout expired before payment confirmation." } }
    );

    const staleWebhookRecords = await PaymentWebhookEvent.updateMany(
      { processedAt: null, processingStartedAt: { $lte: staleWebhookBefore } },
      { $set: { processingError: "Processing lock expired; eligible for retry." }, $unset: { processingStartedAt: 1 } }
    );

    return NextResponse.json({
      recoveredPaidPayments: recoveredPaidCount,
      expiredPayments: expiredPayments.modifiedCount,
      releasedWebhookLocks: staleWebhookRecords.modifiedCount,
    });
  } catch (error) {
    console.error("Payment reconciliation failed.", { error: error instanceof Error ? error.message : "unknown" });
    return NextResponse.json({ error: "Payment reconciliation failed." }, { status: 500 });
  }
}