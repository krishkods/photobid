import { Schema, model, models } from "mongoose";

const PostProfileVisitSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, required: true, ref: "Post", index: true },
    visitorHash: { type: String, required: true, index: true },
    visitedAt: { type: Date, default: Date.now, required: true },
  },
  { versionKey: false }
);

PostProfileVisitSchema.index({ postId: 1, visitorHash: 1 }, { unique: true });

export default models.PostProfileVisit || model("PostProfileVisit", PostProfileVisitSchema);
