import { isValidObjectId } from "mongoose";

import type { DodoPayment, NormalizedDodoEvent } from "@/lib/payments/dodo/gateway";
import { getDodoMetadata, isDodoPaymentPaid, isExpectedDodoPayment, retrieveDodoCheckoutSession, retrieveDodoPayment } from "@/lib/payments/dodo/gateway";
import { createReceiptIfMissing } from "@/lib/payments/receipts";
import Payment from "@/models/Payment";
import PaymentWebhookEvent from "@/models/PaymentWebhookEvent";
import Post from "@/models/Post";
import User from "@/models/User";
import Country from "@/models/Country";
import { codeToFlagEmoji } from "@/lib/countries";

type DodoEventInput = NormalizedDodoEvent;

type PaymentStatus = "pending" | "processing" | "paid" | "failed" | "cancelled" | "refunded" | "disputed";
const WEBHOOK_LOCK_TIMEOUT_MS = 10 * 60 * 1000;
const FINAL_PAYMENT_STATUSES = new Set<PaymentStatus>(["refunded", "disputed"]);

type PaymentRecord = {
  _id: { toString(): string };
  countryCode?: string | null;
  countryName?: string | null;
  postId?: { toString(): string } | null;
  userId?: { toString(): string } | null;
  amountCents: number;
  currency: string;
  checkoutSessionId?: string | null;
  paymentType?: "initial" | "boost" | "country_vote" | string;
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

  const transition = await Payment.updateOne(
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

  if (transition.modifiedCount !== 1) {
    return { paymentId: input.payment._id.toString(), status: "unchanged" as const };
  }

  // Handle successful payment
  if (input.targetStatus === "paid") {
    // 1. Country Vote registration
    if (input.payment.countryCode) {
      const code = input.payment.countryCode.toUpperCase();
      await Country.updateOne(
        { code },
        {
          $setOnInsert: {
            name: input.payment.countryName || code,
            flagEmoji: codeToFlagEmoji(code),
          },
          $inc: { votes: 1, totalAmountUsd: 1 },
          $set: { lastVotedAt: new Date() },
        },
        { upsert: true }
      );
    }

    // 2. Legacy Post boost/post handling (if postId exists)
    if (input.payment.postId) {
      if (input.payment.paymentType === "boost") {
        const addedDollars = input.payment.amountCents / 100;
        await Post.updateOne(
          { _id: input.payment.postId },
          {
            $inc: {
              bidCents: input.payment.amountCents,
              bid: addedDollars,
              boostCount: 1,
              boostAmountCents: input.payment.amountCents,
            },
            $set: {
              status: "published",
              paymentStatus: "paid",
              visibility: "public",
              moderationStatus: "active",
            },
          },
        );
      } else if (input.payment.userId) {
        await Post.updateOne(
          { _id: input.payment.postId, ownerId: input.payment.userId, paymentId: input.payment._id },
          { $set: { status: "published", paymentStatus: "paid", visibility: "public", moderationStatus: "active" } },
        );
      }
    }

    // Optional receipt if user and post exist
    if (input.payment.userId && input.payment.postId) {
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
    }
  } else if (input.targetStatus === "failed" || input.targetStatus === "cancelled") {
    if (input.payment.postId && input.payment.paymentType !== "boost") {
      await Post.updateOne(
        { _id: input.payment.postId, ownerId: input.payment.userId, paymentId: input.payment._id, status: "pending_payment" },
        { $set: { status: input.targetStatus === "failed" ? "payment_failed" : "cancelled", paymentStatus: input.targetStatus, visibility: "hidden" } },
      );
    }
  } else if (input.targetStatus === "refunded" || input.targetStatus === "disputed") {
    if (input.payment.countryCode) {
      const code = input.payment.countryCode.toUpperCase();
      await Country.updateOne(
        { code },
        {
          $inc: { votes: -1, totalAmountUsd: -1 },
        }
      );
    }
    if (input.payment.postId) {
      if (input.payment.paymentType === "boost") {
        const reducedDollars = input.payment.amountCents / 100;
        await Post.updateOne(
          { _id: input.payment.postId },
          {
            $inc: {
              bidCents: -input.payment.amountCents,
              bid: -reducedDollars,
              boostCount: -1,
              boostAmountCents: -input.payment.amountCents,
            },
          },
        );
      } else {
        await Post.updateOne(
          { _id: input.payment.postId, ownerId: input.payment.userId, paymentId: input.payment._id },
          { $set: { paymentStatus: input.targetStatus, visibility: "hidden" } },
        );
      }
    }
  }

  return { paymentId: input.payment._id.toString(), status: input.targetStatus };
}

export async function syncPaymentFromDodo(paymentId: string) {
  if (!isValidObjectId(paymentId)) return null;

  const payment = await Payment.findOne({ _id: paymentId, provider: "dodo" });
  if (!payment) return null;
  if (payment.status === "expired" || FINAL_PAYMENT_STATUSES.has(payment.status as PaymentStatus)) {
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
          if (payment.postId) {
            await Post.updateOne({ _id: payment.postId }, { $set: { status: mapped === "failed" ? "payment_failed" : "cancelled", paymentStatus: mapped, visibility: "hidden" } });
          }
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
    postId: payment.postId?.toString() ?? null,
    userId: payment.userId?.toString() ?? null,
    countryCode: payment.countryCode ?? null,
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
      throw new Error("No matching RateMyCountry payment exists.");
    }

    if (!isExpectedDodoPayment(providerPayment, {
      paymentId: payment._id.toString(),
      postId: payment.postId?.toString() ?? null,
      userId: payment.userId?.toString() ?? null,
      countryCode: payment.countryCode ?? null,
      amountCents: payment.amountCents,
      currency: payment.currency,
      checkoutSessionId: payment.checkoutSessionId,
    })) {
      throw new Error("Dodo payment verification failed.");
    }

    const isObsoleteCheckoutSession = Boolean(
      payment.checkoutSessionId &&
      providerPayment.checkout_session_id &&
      payment.checkoutSessionId !== providerPayment.checkout_session_id,
    );

    await PaymentWebhookEvent.updateOne(
      { _id: event._id },
      {
        $set: {
          paymentId: payment._id,
          ...(isObsoleteCheckoutSession ? { obsoleteCheckoutSession: true } : {}),
        },
      },
    );

    if (isObsoleteCheckoutSession) {
      await PaymentWebhookEvent.updateOne(
        { _id: event._id },
        { $set: { processedAt: new Date() }, $unset: { processingStartedAt: 1, processingError: 1 } },
      );
      return { ignored: true, obsoleteCheckoutSession: true };
    }

    const targetStatus = mapProviderRefundStatus(providerPayment) ?? mapProviderIntentStatus(providerPayment.status);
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