import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is required");
await mongoose.connect(uri);
const db = mongoose.connection.db;
const posts = db.collection("posts");
const users = db.collection("users");

await posts.updateMany({}, [
  { $set: {
    contentRating: { $ifNull: ["$contentRating", "general"] },
    visibility: { $ifNull: ["$visibility", { $cond: [{ $eq: ["$moderationStatus", "hidden"] }, "hidden", "public"] }] },
    reviewStatus: { $ifNull: ["$reviewStatus", "not_reviewed"] },
    reviewReason: { $ifNull: ["$reviewReason", null] },
    reviewedBy: { $ifNull: ["$reviewedBy", null] },
    reviewedAt: { $ifNull: ["$reviewedAt", null] },
    isReported: { $ifNull: ["$isReported", false] },
    reportCount: { $ifNull: ["$reportCount", 0] },
    profileClickCount: { $ifNull: ["$profileClickCount", 0] },
  } },
]);
await posts.updateMany({}, { $unset: { profileClickToday: "", profileClickTodayDate: "" } });
await posts.createIndex({ visibility: 1 });
await posts.createIndex({ contentRating: 1 });
await posts.createIndex({ reviewStatus: 1 });
await posts.createIndex({ isReported: 1 });
await posts.createIndex({ reportCount: 1 });
await posts.createIndex({ createdAt: -1 });
await users.updateMany({ policyAcceptance: { $exists: false } }, { $set: { policyAcceptance: ["terms-v1"] } });
await mongoose.disconnect();
console.log("Content moderation backfill and indexes complete.");
