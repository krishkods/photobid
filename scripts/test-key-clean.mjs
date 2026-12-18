import nextEnv from "@next/env";
import crypto from "crypto";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(".");
const rawKey = process.env.GOOGLE_CLOUD_PRIVATE_KEY;

export function formatPrivateKey(raw) {
  if (!raw) return undefined;
  let formatted = raw.trim();

  // Strip trailing commas if copied from JSON file
  while (formatted.endsWith(",")) {
    formatted = formatted.slice(0, -1).trim();
  }

  // Strip leading and trailing quotes (double or single)
  while (
    (formatted.startsWith('"') && formatted.endsWith('"')) ||
    (formatted.startsWith("'") && formatted.endsWith("'"))
  ) {
    formatted = formatted.slice(1, -1).trim();
  }

  // Handle escaped newlines
  formatted = formatted.replace(/\\n/g, "\n");
  // Normalize Windows newlines
  formatted = formatted.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  return formatted.trim();
}

const cleaned = formatPrivateKey(rawKey);
console.log("Original length:", rawKey?.length);
console.log("Cleaned length:", cleaned?.length);
console.log("Cleaned starts with:", JSON.stringify(cleaned?.slice(0, 35)));
console.log("Cleaned ends with:", JSON.stringify(cleaned?.slice(-35)));

try {
  const pk = crypto.createPrivateKey(cleaned);
  console.log("SUCCESS! Private key parsed properly! Type:", pk.type);
} catch (e) {
  console.error("FAILED to parse cleaned key:", e.message);
}
