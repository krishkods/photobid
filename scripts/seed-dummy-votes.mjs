import mongoose from "mongoose";
import fs from "fs";
import path from "path";

function getMongoUri() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, "utf8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (trimmed.startsWith("MONGODB_URI=")) {
        return trimmed.replace("MONGODB_URI=", "").replace(/^["']|["']$/g, "").trim();
      }
    }
  }
  return process.env.MONGODB_URI;
}

const MONGODB_URI = getMongoUri();

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI not found in .env.local or environment.");
  process.exit(1);
}

const CountrySchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    flagEmoji: { type: String, default: "" },
    votes: { type: Number, required: true, default: 0, min: 0 },
    totalAmountUsd: { type: Number, required: true, default: 0, min: 0 },
    lastVotedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Country = mongoose.models.Country || mongoose.model("Country", CountrySchema);

// Exact user-specified counts
const SEED_DATA = [
  { rank: 1,  code: "US", name: "United States", flagEmoji: "🇺🇸", votes: 128 },
  { rank: 2,  code: "GB", name: "United Kingdom", flagEmoji: "🇬🇧", votes: 96 },
  { rank: 3,  code: "DE", name: "Germany", flagEmoji: "🇩🇪", votes: 87 },
  { rank: 4,  code: "CA", name: "Canada", flagEmoji: "🇨🇦", votes: 79 },
  { rank: 5,  code: "AU", name: "Australia", flagEmoji: "🇦🇺", votes: 72 },
  { rank: 6,  code: "IN", name: "India", flagEmoji: "🇮🇳", votes: 68 },
  { rank: 7,  code: "FR", name: "France", flagEmoji: "🇫🇷", votes: 54 },
  { rank: 8,  code: "JP", name: "Japan", flagEmoji: "🇯🇵", votes: 47 },
  { rank: 9,  code: "BR", name: "Brazil", flagEmoji: "🇧🇷", votes: 36 },
  { rank: 10, code: "KR", name: "South Korea", flagEmoji: "🇰🇷", votes: 29 },
  { rank: 11, code: "MX", name: "Mexico", flagEmoji: "🇲🇽", votes: 18 },
];

async function runSeed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    console.log("Connected successfully.");

    const now = Date.now();
    console.log("Writing exact launch votes...");

    for (let i = 0; i < SEED_DATA.length; i++) {
      const item = SEED_DATA[i];
      // Stagger timestamps naturally over recent hours
      const lastVotedAt = new Date(now - i * 35 * 60 * 1000);

      await Country.updateOne(
        { code: item.code.toUpperCase() },
        {
          $set: {
            name: item.name,
            flagEmoji: item.flagEmoji,
            votes: item.votes,
            totalAmountUsd: item.votes, // 1$ per vote
            lastVotedAt,
          },
        },
        { upsert: true }
      );
      console.log(`✓ #${item.rank} ${item.flagEmoji} ${item.name}: ${item.votes} votes ($${item.votes})`);
    }

    console.log("\n✅ All 11 baseline counts are successfully saved to the database!");
  } catch (error) {
    console.error("Error connecting or writing to DB:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
