import mongoose from "mongoose";

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error("MONGODB_URI is required to run migration.");
  process.exit(1);
}

async function run() {
  console.log("Connecting to MongoDB for Google auth migration...");
  await mongoose.connect(mongoUri);

  const db = mongoose.connection.db;
  const usersCollection = db.collection("users");

  console.log("Ensuring sparse unique index on providerAccountId...");
  try {
    await usersCollection.createIndex(
      { providerAccountId: 1 },
      { unique: true, sparse: true, background: true, name: "providerAccountId_1_sparse" }
    );
    console.log("Index on providerAccountId verified/created.");
  } catch (err) {
    console.warn("Index creation note:", err.message);
  }

  console.log("Backfilling provider field for existing users without provider...");
  const updateProviderResult = await usersCollection.updateMany(
    { provider: { $exists: false } },
    { $set: { provider: "credentials" } }
  );
  console.log(`Updated ${updateProviderResult.modifiedCount} users to default 'credentials' provider.`);

  console.log("Backfilling emailVerified for existing password users...");
  const updateVerifiedResult = await usersCollection.updateMany(
    { emailVerified: { $exists: false }, passwordHash: { $exists: true, $ne: "" } },
    { $set: { emailVerified: true } }
  );
  console.log(`Updated ${updateVerifiedResult.modifiedCount} users to emailVerified: true.`);

  console.log("Google Auth migration completed successfully!");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
