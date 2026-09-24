import { Schema, model, models } from "mongoose";

const PAYMENT_STATUSES = [
  "pending",
  "processing",
  "paid",
  "failed",
  "cancelled",
  "expired",
  "refunded",
  "disputed",
] as const;

const PaymentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
      index: true,
    },

    postId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Post",
      index: true,
    },

    paymentType: {
      type: String,
      enum: ["initial", "boost"],
      default: "initial",
      index: true,
    },

    provider: {
      type: String,
      enum: ["dodo"],
      required: true,
      default: "dodo",
    },

    // Do not use unique:true here.
    // The compound partial index below handles uniqueness.
    providerPaymentId: {
      type: String,
      trim: true,
      default: undefined,
    },

    checkoutSessionId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    amountCents: {
      type: Number,
      required: true,
      min: 101,
      max: 10_000_000,
    },

    currency: {
      type: String,
      required: true,
      enum: ["USD"],
      default: "USD",
    },

    status: {
      type: String,
      enum: PAYMENT_STATUSES,
      required: true,
      default: "pending",
      index: true,
    },

    checkoutUrl: {
      type: String,
      required: true,
      maxlength: 2000,
    },

    webhookProcessed: {
      type: Boolean,
      required: true,
      default: false,
      index: true,
    },

    processedAt: {
      type: Date,
      default: null,
    },

    rawEventId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    failureReason: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },

    receiptRetryCount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    receiptLastError: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: null,
    },

    receiptRetryAfter: {
      type: Date,
      default: null,
      index: true,
    },

    invoiceUrl: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },

    invoiceId: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },

    paymentMethod: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    paymentMethodType: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },

    cardLastFour: {
      type: String,
      trim: true,
      maxlength: 10,
      default: null,
    },

    cardNetwork: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

PaymentSchema.index({ userId: 1, createdAt: -1 });

PaymentSchema.index({ postId: 1, status: 1 });

// Only enforce uniqueness when providerPaymentId is an actual string.
// Null or missing providerPaymentId values are ignored.
PaymentSchema.index(
  { provider: 1, providerPaymentId: 1 },
  {
    name: "provider_1_providerPaymentId_1",
    unique: true,
    partialFilterExpression: {
      providerPaymentId: {
        $type: "string",
      },
    },
  }
);

export default models.Payment || model("Payment", PaymentSchema);