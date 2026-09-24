import mongoose from "mongoose";

const { Schema } = mongoose;

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: false, select: false },
  provider: { type: String, enum: ["credentials", "google"], default: "credentials", index: true },
  providerAccountId: { type: String },
  googleEmail: { type: String, lowercase: true, trim: true, maxlength: 254 },
  image: { type: String, default: "", trim: true, maxlength: 1000 },
  emailVerified: { type: Boolean, default: false },
  emailVerifiedAt: { type: Date },
  name: { type: String, default: "", trim: true, maxlength: 80 },
  description: { type: String, default: "", trim: true, maxlength: 500 },
  socialMedia: {
    instagram: { type: String, default: "", trim: true, maxlength: 200 },
    tiktok: { type: String, default: "", trim: true, maxlength: 200 },
    x: { type: String, default: "", trim: true, maxlength: 200 },
    website: { type: String, default: "", trim: true, maxlength: 200 },
  },
  termsAcceptedAt: { type: Date, required: true },
  role: { type: String, enum: ["user", "admin"], default: "user", index: true },
  accountStatus: { type: String, enum: ["active", "suspended", "terminated"], default: "active", index: true },
  tokenVersion: { type: Number, default: 0 },
  policyAcceptance: [{ type: String }],
}, { timestamps: true });

UserSchema.index({ providerAccountId: 1 }, { unique: true, sparse: true });

export default mongoose.models.User || mongoose.model("User", UserSchema);
