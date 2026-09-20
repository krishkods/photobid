import { Schema, model, models } from "mongoose";

const AdminActionLogSchema = new Schema(
  {
    adminId: { type: Schema.Types.ObjectId, required: true, ref: "User", index: true },
    targetType: { type: String, required: true, enum: ["post", "user", "report"] },
    targetId: { type: Schema.Types.ObjectId, required: true },
    action: { type: String, required: true, trim: true, maxlength: 80 },
    reason: { type: String, required: true, trim: true, maxlength: 1000 },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

AdminActionLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
export default models.AdminActionLog || model("AdminActionLog", AdminActionLogSchema);