import { NextRequest, NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import { DodoWebhookPayloadError, DodoWebhookVerificationError, verifyAndNormalizeDodoWebhook } from "@/lib/payments/dodo/gateway";
import { processDodoWebhook } from "@/lib/payments/processor";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  let event;

  try {
    event = verifyAndNormalizeDodoWebhook(rawBody, request.headers);
  } catch (error) {
    if (error instanceof DodoWebhookPayloadError) {
      return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
    }

    if (error instanceof DodoWebhookVerificationError) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    console.error("Dodo webhook verification failed.", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json({ error: "Webhook verification failed." }, { status: 500 });
  }

  if (!event.eventId) return NextResponse.json({ error: "Missing webhook event identifier." }, { status: 400 });
  if (!event.providerPaymentId) {
    // Non-payment event or test ping; acknowledge with 200 so Dodo doesn't flag endpoint as unhealthy
    return NextResponse.json({ received: true, ignored: true }, { status: 200 });
  }

  try {
    await connectDb();
    await processDodoWebhook(event);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Dodo webhook processing failed.", {
      eventId: event.eventId,
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}