import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

import { sendPasswordResetEmail } from "@/lib/email";
import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit } from "@/lib/rate-limit";
import { normalizeEmail } from "@/lib/validation";
import PasswordResetToken from "@/models/PasswordResetToken";
import User from "@/models/User";

export const runtime = "nodejs";

const GENERIC_SUCCESS_RESPONSE = {
  ok: true,
  message: "If an account with that email exists, you will receive password reset instructions shortly.",
};

export async function POST(request: NextRequest) {
  try {
    // 1. IP-level rate limiting (5 attempts per 15 minutes)
    const ipRateLimit = await enforceRateLimit(request, "forgot-password-ip", 5, 15 * 60);
    if (!ipRateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many password reset requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(ipRateLimit.retryAfter) } }
      );
    }

    const body: unknown = await request.json();
    const { email } = (body && typeof body === "object" ? body : {}) as { email?: unknown };
    const normalizedEmail = normalizeEmail(email);

    // If email format is invalid, return generic response without leaking existence
    if (!normalizedEmail) {
      return NextResponse.json(GENERIC_SUCCESS_RESPONSE, { status: 200 });
    }

    // 2. Email-level rate limiting (3 requests per 15 minutes per email address)
    const emailRateLimit = await enforceRateLimit(request, "forgot-password-email", 3, 15 * 60, normalizedEmail);
    if (!emailRateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests for this email address. Please check your inbox or try again later." },
        { status: 429, headers: { "Retry-After": String(emailRateLimit.retryAfter) } }
      );
    }

    await connectDb();
    const user = await User.findOne({ email: normalizedEmail }).select("_id name accountStatus").lean();

    // If account does not exist or is suspended/terminated, return generic response (anti-enumeration)
    if (!user || user.accountStatus === "suspended" || user.accountStatus === "terminated") {
      return NextResponse.json(GENERIC_SUCCESS_RESPONSE, { status: 200 });
    }

    // 3. Generate high-entropy 64-character hex token
    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 20 * 60 * 1000); // 20 minutes

    // 4. Invalidate any prior active reset tokens for this user
    await PasswordResetToken.deleteMany({ userId: user._id });

    // 5. Store only the SHA-256 hash in MongoDB
    const clientIp = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const userAgent = request.headers.get("user-agent") ?? "unknown";

    await PasswordResetToken.create({
      userId: user._id,
      email: normalizedEmail,
      tokenHash,
      expiresAt,
      requestedIp: clientIp,
      requestedUserAgent: userAgent,
    });

    // 6. Send password reset email with the raw unhashed token in the URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    const resetUrl = `${baseUrl.replace(/\/+$/, "")}/reset-password?token=${rawToken}`;

    try {
      await sendPasswordResetEmail({
        toEmail: normalizedEmail,
        resetUrl,
        userName: user.name || undefined,
      });
    } catch (emailError: unknown) {
      // Log failure without exposing token or secrets
      console.error("Failed to send password reset email:", emailError instanceof Error ? emailError.message : "Delivery failure");
    }

    // Always return generic response
    return NextResponse.json(GENERIC_SUCCESS_RESPONSE, { status: 200 });
  } catch (error: unknown) {
    console.error("Forgot password error:", error instanceof Error ? error.message : "Internal error");
    return NextResponse.json(
      { error: "Could not process your request at this time. Please try again later." },
      { status: 500 }
    );
  }
}
