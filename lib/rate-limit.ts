import { NextRequest } from "next/server";

import { connectDb } from "@/lib/mongodb";
import RateLimit from "@/models/RateLimit";

export function getClientAddress(request: NextRequest) {
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export async function enforceRateLimit(request: NextRequest, action: string, limit: number, windowSeconds: number, subject?: string) {
  const identity = subject ?? getClientAddress(request);
  const key = `${action}:${identity}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
  const expiresAt = new Date(Date.now() + windowSeconds * 1000);
  await connectDb();
  const entry = await RateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, returnDocument: "after" }
  ).lean();
  return { allowed: entry.count <= limit, retryAfter: windowSeconds };
}
