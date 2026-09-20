import { Schema, model, models } from "mongoose";

const PlatformVisitSchema = new Schema(
  { visitedAt: { type: Date, required: true, default: Date.now, index: true } },
  { versionKey: false },
);

PlatformVisitSchema.index({ visitedAt: -1 });
export default models.PlatformVisit || model("PlatformVisit", PlatformVisitSchema);