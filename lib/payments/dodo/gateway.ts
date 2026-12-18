import type DodoPayments from "dodopayments";

import {
  getAppUrl,
  getDodoClient,
  getDodoProductId,
  PAYMENT_CURRENCY,
} from "@/lib/payments/dodo/client";

type Metadata = Record<string, unknown>;

export type DodoCheckout = {
  checkoutUrl: string;
  checkoutSessionId: string;
};

export type NormalizedDodoEvent = {
  eventId: string;
  type:
    | "payment.processing"
    | "payment.succeeded"
    | "payment.failed"
    | "payment.cancelled"
    | "refund.succeeded"
    | "refund.failed"
    | "dispute.opened"
    | "dispute.expired"
    | "dispute.accepted"
    | "dispute.cancelled"
    | "dispute.challenged"
    | "dispute.won"
    | "dispute.lost"
    | "unknown";
  providerPaymentId: string | null;
};

export class DodoWebhookVerificationError extends Error {
  constructor() {
    super("Dodo webhook signature verification failed.");
    this.name = "DodoWebhookVerificationError";
  }
}

export class DodoWebhookPayloadError extends Error {
  constructor() {
    super("Dodo webhook payload is not valid JSON.");
    this.name = "DodoWebhookPayloadError";
  }
}

export type DodoPayment = Awaited<
  ReturnType<DodoPayments["payments"]["retrieve"]>
>;

// export async function createDodoCheckout(input: {
//   paymentId: string;
//   postId: string;
//   userId: string;
//   amountCents: number;
//   customer: { email: string; name?: string };
// }) {
//   const email = input.customer.email.trim();
//   const name = input.customer.name?.trim();

//   const session = await getDodoClient().checkoutSessions.create({
//     product_cart: [{ product_id: getDodoProductId(), quantity: 1, amount: input.amountCents }],
//     billing_currency: PAYMENT_CURRENCY,
//     feature_flags: {
//       allow_currency_selection: false,
//     },
//     customer: { email, ...(name ? { name } : {}) },
//     return_url: `${getAppUrl()}/payment/verification?paymentId=${encodeURIComponent(input.paymentId)}`,
//     cancel_url: `${getAppUrl()}/payment/verification?paymentId=${encodeURIComponent(input.paymentId)}&cancelled=true`,
//     metadata: {
//       payment_id: input.paymentId,
//       post_id: input.postId,
//       user_id: input.userId,
//       purpose: "photobid_post_publication",
//     },
//   });

//   if (!session.checkout_url || !session.session_id) throw new Error("Dodo did not return a checkout URL.");

//   return { checkoutUrl: session.checkout_url, checkoutSessionId: session.session_id } satisfies DodoCheckout;
// }
export async function createDodoCheckout(input: {
  paymentId: string;
  countryCode?: string;
  countryName?: string;
  postId?: string;
  userId?: string;
  amountCents: number;
  customer?: { email?: string; name?: string };
}) {
  const email = input.customer?.email?.trim();
  const name = input.customer?.name?.trim();

  try {
    const session = await getDodoClient().checkoutSessions.create({
      product_cart: [
        {
          product_id: getDodoProductId(),
          quantity: 1,
          amount: input.amountCents,
        },
      ],
      billing_currency: PAYMENT_CURRENCY,
      feature_flags: {
        allow_currency_selection: false,
        allow_phone_number_collection: false,
        require_phone_number: false,
      },
      ...(email
        ? {
            customer: {
              email,
              ...(name ? { name } : {}),
            },
          }
        : {}),
      return_url: `${getAppUrl()}/payment/verification?paymentId=${encodeURIComponent(input.paymentId)}`,
      cancel_url: `${getAppUrl()}/payment/verification?paymentId=${encodeURIComponent(input.paymentId)}&cancelled=true`,
      metadata: {
        payment_id: input.paymentId,
        ...(input.countryCode ? { country_code: input.countryCode } : {}),
        ...(input.countryName ? { country_name: input.countryName } : {}),
        ...(input.postId ? { post_id: input.postId } : {}),
        ...(input.userId ? { user_id: input.userId } : {}),
        purpose: "country_vote",
      },
    });

    if (!session.checkout_url || !session.session_id) {
      throw new Error("Dodo did not return a checkout URL.");
    }

    return {
      checkoutUrl: session.checkout_url,
      checkoutSessionId: session.session_id,
    } satisfies DodoCheckout;
  } catch (error: unknown) {
    const providerError = error as {
      name?: unknown;
      status?: unknown;
      code?: unknown;
    };
    console.error("Dodo checkout creation request failed.", {
      name:
        typeof providerError.name === "string" ? providerError.name : "unknown",
      status:
        typeof providerError.status === "number"
          ? providerError.status
          : undefined,
      code:
        typeof providerError.code === "string" ? providerError.code : undefined,
    });
    throw error;
  }
}

function getString(record: Record<string, unknown>, key: string) {
  const value = record[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function findProviderPaymentId(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  for (const key of ["payment_id", "paymentId"]) {
    const found = getString(record, key);
    if (found) return found;
  }
  for (const nested of Object.values(record)) {
    const found = findProviderPaymentId(nested);
    if (found) return found;
  }
  return null;
}

const SUPPORTED_WEBHOOK_TYPES = new Set<NormalizedDodoEvent["type"]>([
  "payment.processing",
  "payment.succeeded",
  "payment.failed",
  "payment.cancelled",
  "refund.succeeded",
  "refund.failed",
  "dispute.opened",
  "dispute.expired",
  "dispute.accepted",
  "dispute.cancelled",
  "dispute.challenged",
  "dispute.won",
  "dispute.lost",
]);

function normalizeEventType(value: unknown): NormalizedDodoEvent["type"] {
  if (
    typeof value === "string" &&
    SUPPORTED_WEBHOOK_TYPES.has(value as NormalizedDodoEvent["type"])
  ) {
    return value as NormalizedDodoEvent["type"];
  }
  return "unknown";
}

export function verifyAndNormalizeDodoWebhook(
  rawBody: string,
  headers: Headers,
): NormalizedDodoEvent {
  try {
    JSON.parse(rawBody);
  } catch {
    throw new DodoWebhookPayloadError();
  }

  const webhookId = headers.get("webhook-id") ?? headers.get("svix-id") ?? "";
  const webhookSignature =
    headers.get("webhook-signature") ?? headers.get("svix-signature") ?? "";
  const webhookTimestamp =
    headers.get("webhook-timestamp") ?? headers.get("svix-timestamp") ?? "";

  let event: Record<string, unknown>;

  try {
    event = getDodoClient().webhooks.unwrap(rawBody, {
      headers: {
        "webhook-id": webhookId,
        "webhook-signature": webhookSignature,
        "webhook-timestamp": webhookTimestamp,
      },
    }) as unknown as Record<string, unknown>;
  } catch {
    throw new DodoWebhookVerificationError();
  }

  const resolvedEventId =
    webhookId ||
    (typeof event.id === "string" ? event.id : "") ||
    (typeof event.event_id === "string" ? event.event_id : "");

  return {
    eventId: resolvedEventId,
    type: normalizeEventType(event.type),
    providerPaymentId: findProviderPaymentId(event.data),
  };
}

export async function retrieveDodoPayment(providerPaymentId: string) {
  return getDodoClient().payments.retrieve(providerPaymentId);
}

export async function retrieveDodoCheckoutSession(checkoutSessionId: string) {
  return getDodoClient().checkoutSessions.retrieve(checkoutSessionId);
}

export async function createDodoRefund(input: {
  providerPaymentId: string;
  amountCents?: number;
  reason?: string;
}) {
  return getDodoClient().refunds.create({
    payment_id: input.providerPaymentId,
    ...(typeof input.amountCents === "number"
      ? { amount: input.amountCents }
      : {}),
    ...(input.reason ? { reason: input.reason.slice(0, 500) } : {}),
  });
}

export function getDodoMetadata(payment: DodoPayment): Metadata {
  return payment.metadata && typeof payment.metadata === "object"
    ? (payment.metadata as Metadata)
    : {};
}

export function isDodoPaymentPaid(payment: DodoPayment) {
  return payment.status === "succeeded";
}

export function isExpectedDodoPayment(
  payment: DodoPayment,
  expected: {
    paymentId: string;
    postId?: string | null;
    userId?: string | null;
    countryCode?: string | null;
    amountCents: number;
    currency: string;
    checkoutSessionId?: string | null;
  },
) {
  const metadata = getDodoMetadata(payment);
  const metaPaymentId =
    getString(metadata, "payment_id") ?? getString(metadata, "paymentId");
  const metaPostId =
    getString(metadata, "post_id") ?? getString(metadata, "postId");
  const metaUserId =
    getString(metadata, "user_id") ?? getString(metadata, "userId");

  // Currency validation (case-insensitive and supports settlement currency)
  const expectedCurr = expected.currency.toUpperCase();
  const paymentCurr = payment.currency ? payment.currency.toUpperCase() : null;
  const settlementCurr = payment.settlement_currency
    ? payment.settlement_currency.toUpperCase()
    : null;

  const currencyMatch =
    paymentCurr === expectedCurr ||
    settlementCurr === expectedCurr ||
    paymentCurr === PAYMENT_CURRENCY;

  if (!currencyMatch) {
    console.error("Dodo payment currency mismatch:", {
      expected: expectedCurr,
      paymentCurrency: paymentCurr,
      settlementCurrency: settlementCurr,
    });
    return false;
  }

  // Identity validation: match explicit metadata or the cryptographically unique checkout session ID
  const matchesPaymentId = metaPaymentId === expected.paymentId;
  const matchesSession = Boolean(
    expected.checkoutSessionId &&
    payment.checkout_session_id &&
    payment.checkout_session_id === expected.checkoutSessionId,
  );

  if (!matchesPaymentId && !matchesSession) {
    console.error("Dodo payment identity mismatch:", {
      expectedPaymentId: expected.paymentId,
      metaPaymentId,
      expectedSession: expected.checkoutSessionId,
      paymentSession: payment.checkout_session_id,
    });
    return false;
  }

  // Amount validation (handle tax-inclusive amounts and merchant discount codes)
  const totalAmount = payment.total_amount;
  const tax = typeof payment.tax === "number" ? payment.tax : 0;
  const baseAmount = totalAmount - tax;
  const hasDiscounts =
    Array.isArray(payment.discounts) && payment.discounts.length > 0;

  const isAmountValid =
    totalAmount === expected.amountCents ||
    baseAmount === expected.amountCents ||
    (totalAmount >= expected.amountCents &&
      baseAmount === expected.amountCents) ||
    (hasDiscounts && totalAmount <= expected.amountCents); // Discount coupon legitimately lowers total amount

  if (!isAmountValid) {
    console.error("Dodo payment amount mismatch:", {
      expected: expected.amountCents,
      totalAmount,
      baseAmount,
      tax,
      hasDiscounts,
    });
    return false;
  }

  return true;
}
