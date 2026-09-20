import { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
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
  policyAcceptance: [{ type: String }],
}, { timestamps: true });
export default models.User || model("User", UserSchema);
