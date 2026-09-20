import { Schema, model, models } from "mongoose";

const RateLimitSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { versionKey: false }
);

export default models.RateLimit || model("RateLimit", RateLimitSchema);
