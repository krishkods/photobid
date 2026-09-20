import { Schema, model, models } from "mongoose";

const VisitorSchema = new Schema(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    firstSeenAt: { type: Date, required: true },
    lastSeenAt: { type: Date, required: true },
  },
  { versionKey: false }
);

export default models.Visitor || model("Visitor", VisitorSchema);
