import { Schema, model, models } from "mongoose";

const PostSchema = new Schema({
	ownerId: { type: Schema.Types.ObjectId, required: true, ref: "User", index: true },
	handle: { type: String, required: true, trim: true, maxlength: 60 },
	socialUrl: { type: String, trim: true, maxlength: 500, default: "" },
	profileClickCount: { type: Number, default: 0, min: 0, index: true },
	caption: { type: String, default: "", trim: true, maxlength: 500 },
	imageUrl: { type: String, required: true },
	imageKey: { type: String, required: true, unique: true },
	bid: { type: Number, required: true, min: 0, max: 100_000 },
	contentRating: { type: String, enum: ["general", "nsfw"], default: "general", index: true },
	visibility: { type: String, enum: ["public", "hidden", "under_review"], default: "public", index: true },
	reviewStatus: { type: String, enum: ["not_reviewed", "approved", "rejected", "reported"], default: "not_reviewed", index: true },
	reviewReason: { type: String, trim: true, maxlength: 1000, default: null },
	reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
	reviewedAt: { type: Date, default: null },
	isReported: { type: Boolean, default: false, index: true },
	reportCount: { type: Number, default: 0, min: 0, index: true },
	moderationStatus: { type: String, enum: ["active", "hidden"], default: "active", index: true },
}, { timestamps: true });

PostSchema.index({ bid: -1, createdAt: -1 });
PostSchema.index({ visibility: 1, contentRating: 1, reviewStatus: 1, createdAt: -1 });
export default models.Post || model("Post", PostSchema);
