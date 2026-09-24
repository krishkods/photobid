import { Schema, model, models } from "mongoose";

const PaymentWebhookEventSchema = new Schema({
  provider: { type: String, required: true, enum: ["dodo"], default: "dodo" },
  eventId: { type: String, required: true, unique: true, trim: true },
  eventType: { type: String, required: true, trim: true },
  paymentId: { type: Schema.Types.ObjectId, ref: "Payment", default: null, index: true },
  providerPaymentId: { type: String, default: null, trim: true, index: true },
  obsoleteCheckoutSession: { type: Boolean, required: true, default: false, index: true },
  processingStartedAt: { type: Date, default: null, index: true },
  processedAt: { type: Date, default: null },
  processingError: { type: String, default: null, maxlength: 1000 },
}, { timestamps: true });

PaymentWebhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export default models.PaymentWebhookEvent || model("PaymentWebhookEvent", PaymentWebhookEventSchema);