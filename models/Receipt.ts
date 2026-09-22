import { Schema, model, models } from "mongoose";

const ReceiptSchema = new Schema({
  paymentId: { type: Schema.Types.ObjectId, required: true, ref: "Payment", unique: true },
  userId: { type: Schema.Types.ObjectId, required: true, ref: "User", index: true },
  postId: { type: Schema.Types.ObjectId, required: true, ref: "Post", index: true },
  receiptNumber: { type: String, required: true, unique: true, trim: true },
  amountCents: { type: Number, required: true, min: 0 },
  currency: { type: String, required: true, enum: ["USD"] },
  provider: { type: String, required: true, enum: ["dodo"] },
  providerPaymentId: { type: String, required: true, unique: true, trim: true },
  issuedAt: { type: Date, required: true, default: Date.now },
  receiptGenerated: { type: Boolean, required: true, default: false },
  receiptGeneratedAt: { type: Date, default: null },
  receiptFileKey: { type: String, default: null, maxlength: 1000 },
  receiptUrl: { type: String, default: null, maxlength: 2000 },
  invoiceUrl: { type: String, default: null, maxlength: 2000 },
  invoiceId: { type: String, default: null, maxlength: 500 },
}, { timestamps: true });

ReceiptSchema.index({ userId: 1, issuedAt: -1 });
ReceiptSchema.index({ postId: 1 });
ReceiptSchema.index({ receiptNumber: 1 }, { unique: true });

export default models.Receipt || model("Receipt", ReceiptSchema);