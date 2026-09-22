import { isValidObjectId } from "mongoose";

import type { DodoPayment, NormalizedDodoEvent } from "@/lib/payments/dodo/gateway";
import { getDodoMetadata, isDodoPaymentPaid, isExpectedDodoPayment, retrieveDodoCheckoutSession, retrieveDodoPayment } from "@/lib/payments/dodo/gateway";
import { createReceiptIfMissing } from "@/lib/payments/receipts";
import Payment from "@/models/Payment";
import PaymentWebhookEvent from "@/models/PaymentWebhookEvent";
import Post from "@/models/Post";
import User from "@/models/User";

type DodoEventInput = NormalizedDodoEvent;

type PaymentStatus = "pending" | "processing" | "paid" | "failed" | "cancelled" | "refunded" | "disputed";
const WEBHOOK_LOCK_TIMEOUT_MS = 10 * 60 * 1000;
const TERMINAL_PAYMENT_STATUSES = new Set<PaymentStatus>(["paid", "failed", "cancelled", "refunded", "disputed"]);

type PaymentRecord = {
  _id: { toString(): string };
  postId: { toString(): string };
  userId: { toString(): string };
  amountCents: number;
  currency: string;
  checkoutSessionId?: string | null;
};

function mapProviderIntentStatus(status: DodoPayment["status"]): PaymentStatus | null {
  if (status === "succeeded") return "paid";
  if (status === "failed") return "failed";
  if (status === "cancelled") return "cancelled";
  if (
    status === "processing" ||
    status === "requires_customer_action" ||
    status === "requires_merchant_action" ||
    status === "requires_payment_method" ||
    status === "requires_confirmation" ||
    status === "requires_capture" ||
    status === "partially_captured" ||
    status === "partially_captured_and_capturable"
  ) {
    return "processing";
  }
  return null;
}

function mapProviderRefundStatus(providerPayment: DodoPayment): PaymentStatus | null {
  if (providerPayment.refund_status === "full" || providerPayment.refund_status === "partial") {
    return "refunded";
  }
  if (providerPayment.refunds?.some((refund) => refund.status === "succeeded")) {
    return "refunded";
  }
  if (providerPayment.disputes?.length) {
    return "disputed";
  }
  return null;
}

function toInternalStatus(type: DodoEventInput["type"]): PaymentStatus | null {
  if (type === "payment.processing") return "processing";
  if (type === "payment.succeeded" || type === "dispute.won" || type === "dispute.cancelled") return "paid";
  if (type === "payment.failed" || type === "refund.failed") return "failed";
  if (type === "payment.cancelled") return "cancelled";
  if (type === "refund.succeeded") return "refunded";
  if (
    type === "dispute.opened" ||
    type === "dispute.lost" ||
    type === "dispute.accepted" ||
    type === "dispute.challenged" ||
    type === "dispute.expired"
  ) {
    return "disputed";
  }
  return null;
}

function retryAfter(retryCount: number) {
  return new Date(Date.now() + Math.min(60 * 60 * 1000, 60_000 * 2 ** Math.min(retryCount, 6)));
}

async function markReceiptFailure(paymentId: string, error: unknown) {
  const message = error instanceof Error ? error.message.slice(0, 1000) : "Receipt generation failed.";
  const payment = await Payment.findByIdAndUpdate(
    paymentId,
    { $inc: { receiptRetryCount: 1 }, $set: { receiptLastError: message } },
    { new: true },
  ).select("receiptRetryCount");
  await Payment.updateOne(
    { _id: paymentId },
    { $set: { receiptRetryAfter: retryAfter(payment?.receiptRetryCount ?? 1) } },
  );
  console.error("Receipt generation failed after verified payment.", { paymentId, error: message });
}

async function createReceiptForPayment(input: {
  paymentId: string;
  userId: string;
  postId: string;
  providerPaymentId: string;
  amountCents: number;
  currency: string;
  invoiceUrl?: string | null;
  invoiceId?: string | null;
}) {
  try {
    const user = await User.findById(input.userId).select("_id").lean();
    if (!user) throw new Error("Payment owner no longer exists.");
    await createReceiptIfMissing(input);
    await Payment.updateOne(
      { _id: input.paymentId },
      { $set: { receiptRetryCount: 0, receiptLastError: null, receiptRetryAfter: null } },
    );
  } catch (error) {
    await markReceiptFailure(input.paymentId, error);
  }
}

async function applyPaymentTransition(input: {
  payment: PaymentRecord;
  providerPayment: DodoPayment;
  targetStatus: PaymentStatus;
  rawEventId?: string | null;
}) {
  if (input.targetStatus === "paid" && !isDodoPaymentPaid(input.providerPayment)) {
    throw new Error("Dodo payment is not confirmed as succeeded.");
  }

  const failureReason = typeof input.providerPayment.error_message === "string" ? input.providerPayment.error_message.slice(0, 1000) : null;
  const mutableStatuses = input.targetStatus === "paid"
    ? { $nin: ["paid", "refunded", "disputed"] }
    : input.targetStatus === "refunded" || input.targetStatus === "disputed"
      ? { $ne: "refunded" }
      : { $in: ["pending", "processing"] };

  await Payment.updateOne(
    { _id: input.payment._id, status: mutableStatuses },
    {
      $set: {
        providerPaymentId: input.providerPayment.payment_id,
        status: input.targetStatus,
        webhookProcessed: true,
        processedAt: new Date(),
        ...(input.rawEventId ? { rawEventId: input.rawEventId } : {}),
        failureReason: input.targetStatus === "failed" || input.targetStatus === "cancelled" ? failureReason : null,
        invoiceUrl: input.providerPayment.invoice_url ?? null,
        invoiceId: input.providerPayment.invoice_id ?? null,
        paymentMethod: input.providerPayment.payment_method ?? null,
        paymentMethodType: input.providerPayment.payment_method_type ?? null,
        cardLastFour: input.providerPayment.card_last_four ?? null,
        cardNetwork: input.providerPayment.card_network ?? null,
      },
    },
  );

  if (input.targetStatus === "paid") {
    await Post.updateOne(
      { _id: input.payment.postId, ownerId: input.payment.userId, paymentId: input.payment._id },
      { $set: { status: "published", paymentStatus: "paid", visibility: "public", moderationStatus: "active" } },
    );
    await createReceiptForPayment({
      paymentId: input.payment._id.toString(),
      userId: input.payment.userId.toString(),
      postId: input.payment.postId.toString(),
      providerPaymentId: input.providerPayment.payment_id,
      amountCents: input.payment.amountCents,
      currency: input.payment.currency,
      invoiceUrl: input.providerPayment.invoice_url ?? null,
      invoiceId: input.providerPayment.invoice_id ?? null,
    });
  } else if (input.targetStatus === "failed" || input.targetStatus === "cancelled") {
    await Post.updateOne(
      { _id: input.payment.postId, ownerId: input.payment.userId, paymentId: input.payment._id, status: "pending_payment" },
      { $set: { status: input.targetStatus === "failed" ? "payment_failed" : "cancelled", paymentStatus: input.targetStatus, visibility: "hidden" } },
    );
  } else if (input.targetStatus === "refunded" || input.targetStatus === "disputed") {
    // Hide refunded or disputed posts so they cannot retain public gallery or spotlight placement
    await Post.updateOne(
      { _id: input.payment.postId, ownerId: input.payment.userId, paymentId: input.payment._id },
      { $set: { paymentStatus: input.targetStatus, visibility: "hidden" } },
    );
  } else {
    await Post.updateOne(
      { _id: input.payment.postId, ownerId: input.payment.userId, paymentId: input.payment._id, status: "pending_payment" },
      { $set: { paymentStatus: input.targetStatus } },
    );
  }

  return { paymentId: input.payment._id.toString(), status: input.targetStatus };
}

export async function syncPaymentFromDodo(paymentId: string) {
  if (!isValidObjectId(paymentId)) return null;

  const payment = await Payment.findOne({ _id: paymentId, provider: "dodo" });
  if (!payment) return null;
  if (payment.status === "expired" || TERMINAL_PAYMENT_STATUSES.has(payment.status as PaymentStatus)) {
    return payment;
  }

  let providerPaymentId = payment.providerPaymentId ?? null;
  if (!providerPaymentId && payment.checkoutSessionId) {
    try {
      const session = await retrieveDodoCheckoutSession(payment.checkoutSessionId);
      providerPaymentId = session.payment_id ?? null;
      if (providerPaymentId) {
        await Payment.updateOne({ _id: payment._id }, { $set: { providerPaymentId } });
      } else if (session.payment_status === "failed" || session.payment_status === "cancelled") {
        const mapped = mapProviderIntentStatus(session.payment_status);
        if (mapped) {
          await Payment.updateOne({ _id: payment._id }, { $set: { status: mapped, processedAt: new Date() } });
          await Post.updateOne({ _id: payment.postId }, { $set: { status: mapped === "failed" ? "payment_failed" : "cancelled", paymentStatus: mapped, visibility: "hidden" } });
          return Payment.findById(payment._id);
        }
      }
    } catch (error) {
      console.error("Dodo checkout session lookup failed.", {
        paymentId: payment._id.toString(),
        error: error instanceof Error ? error.message : "unknown",
      });
    }
  }

  if (!providerPaymentId) return payment;

  const providerPayment = await retrieveDodoPayment(providerPaymentId);
  if (!isExpectedDodoPayment(providerPayment, {
    paymentId: payment._id.toString(),
    postId: payment.postId.toString(),
    userId: payment.userId.toString(),
    amountCents: payment.amountCents,
    currency: payment.currency,
    checkoutSessionId: payment.checkoutSessionId,
  })) {
    throw new Error("Dodo payment verification failed.");
  }

  const targetStatus = mapProviderRefundStatus(providerPayment) ?? mapProviderIntentStatus(providerPayment.status);
  if (!targetStatus || targetStatus === payment.status) return payment;

  await applyPaymentTransition({ payment, providerPayment, targetStatus });
  return Payment.findById(payment._id);
}

export async function processDodoWebhook(input: DodoEventInput) {
  if (!input.eventId || !input.providerPaymentId) throw new Error("Webhook event is missing a payment identifier.");

  const now = new Date();
  const staleLock = new Date(now.getTime() - WEBHOOK_LOCK_TIMEOUT_MS);
  let event;

  try {
    event = await PaymentWebhookEvent.findOneAndUpdate(
      {
        eventId: input.eventId,
        processedAt: null,
        $or: [{ processingStartedAt: null }, { processingStartedAt: { $lte: staleLock } }],
      },
      {
        $setOnInsert: {
          eventId: input.eventId,
          eventType: input.type,
          providerPaymentId: input.providerPaymentId,
        },
        $set: { processingStartedAt: now, processingError: null },
      },
      { upsert: true, new: true },
    );
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) return { duplicate: true };
    throw error;
  }

  if (!event) return { duplicate: true };

  try {
    const providerPayment = await retrieveDodoPayment(input.providerPaymentId);
    const metadata = getDodoMetadata(providerPayment);
    const metaPaymentId = typeof metadata.payment_id === "string" ? metadata.payment_id : typeof metadata.paymentId === "string" ? metadata.paymentId : null;
    const metaPostId = typeof metadata.post_id === "string" ? metadata.post_id : typeof metadata.postId === "string" ? metadata.postId : null;
    const metaUserId = typeof metadata.user_id === "string" ? metadata.user_id : typeof metadata.userId === "string" ? metadata.userId : null;

    let payment = null;
    if (metaPaymentId && isValidObjectId(metaPaymentId)) {
      payment = await Payment.findOne({ _id: metaPaymentId, provider: "dodo" });
    }
    if (!payment && providerPayment.checkout_session_id) {
      payment = await Payment.findOne({ checkoutSessionId: providerPayment.checkout_session_id, provider: "dodo" });
    }
    if (!payment) {
      payment = await Payment.findOne({ providerPaymentId: input.providerPaymentId, provider: "dodo" });
    }

    if (!payment) {
      throw new Error("No matching Photobid payment exists.");
    }

    if (!isExpectedDodoPayment(providerPayment, {
      paymentId: payment._id.toString(),
      postId: payment.postId.toString(),
      userId: payment.userId.toString(),
      amountCents: payment.amountCents,
      currency: payment.currency,
      checkoutSessionId: payment.checkoutSessionId,
    })) {
      throw new Error("Dodo payment verification failed.");
    }

    await PaymentWebhookEvent.updateOne({ _id: event._id }, { $set: { paymentId: payment._id } });

    const targetStatus = toInternalStatus(input.type);
    if (!targetStatus) {
      await PaymentWebhookEvent.updateOne({ _id: event._id }, { $set: { processedAt: new Date() }, $unset: { processingStartedAt: 1, processingError: 1 } });
      return { ignored: true };
    }

    const result = await applyPaymentTransition({
      payment,
      providerPayment,
      targetStatus,
      rawEventId: input.eventId,
    });

    await PaymentWebhookEvent.updateOne(
      { _id: event._id },
      { $set: { processedAt: new Date() }, $unset: { processingStartedAt: 1, processingError: 1 } },
    );
    return { processed: true, ...result };
  } catch (error) {
    await PaymentWebhookEvent.updateOne(
      { _id: event._id },
      { $set: { processingError: error instanceof Error ? error.message.slice(0, 1000) : "Webhook processing failed." }, $unset: { processingStartedAt: 1 } },
    );
    throw error;
  }
}