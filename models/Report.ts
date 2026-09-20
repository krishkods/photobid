import { Schema, model, models } from "mongoose";

const ReportSchema = new Schema(
  {
    reporterId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    postId: { type: Schema.Types.ObjectId, required: true, ref: "Post" },
    reason: { type: String, required: true, enum: ["illegal_content", "minors", "non_consensual_intimate_imagery", "mislabelled_explicit_content", "harassment_abuse", "copyright_infringement", "spam_scam", "other_policy_violation"] },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    status: { type: String, required: true, enum: ["open", "reviewed", "dismissed", "actioned"], default: "open" },
    reviewerId: { type: Schema.Types.ObjectId, ref: "User" },
    reviewerNote: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

ReportSchema.index({ reporterId: 1, postId: 1 }, { unique: true });
ReportSchema.index({ status: 1, createdAt: -1 });

export default models.Report || model("Report", ReportSchema);
