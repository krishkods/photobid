import { Schema, model, models } from "mongoose";

const ReceiptCounterSchema = new Schema({
  year: { type: Number, required: true, unique: true },
  sequence: { type: Number, required: true, default: 0, min: 0 },
}, { timestamps: true });

export default models.ReceiptCounter || model("ReceiptCounter", ReceiptCounterSchema);