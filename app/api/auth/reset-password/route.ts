import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit } from "@/lib/rate-limit";
import { SESSION_COOKIE } from "@/lib/session";
import { isValidPassword } from "@/lib/validation";
import PasswordResetToken from "@/models/PasswordResetToken";
import User from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // 1. Rate limiting (10 attempts per 15 minutes)
    const rateLimit = await enforceRateLimit(request, "reset-password", 10, 15 * 60);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many password reset attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } }
      );
    }

    const body: unknown = await request.json();
    const { token, newPassword, confirmPassword } = (body && typeof body === "object" ? body : {}) as {
      token?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };

    if (typeof token !== "string" || !token.trim()) {
      return NextResponse.json(
        { error: "A valid reset token is required." },
        { status: 400 }
      );
    }

    if (!isValidPassword(newPassword)) {
      return NextResponse.json(
        { error: "Password must be between 8 and 128 characters long." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match." },
        { status: 400 }
      );
    }

    await connectDb();

    // 2. Hash incoming token and atomically consume it to prevent double-use / race conditions
    const tokenHash = createHash("sha256").update(token.trim()).digest("hex");

    const resetRecord = await PasswordResetToken.findOneAndUpdate(
      {
        tokenHash,
        usedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: { usedAt: new Date() },
      },
      { new: false }
    );

    if (!resetRecord) {
      return NextResponse.json(
        { error: "This password reset link is invalid or has expired." },
        { status: 400 }
      );
    }

    // 3. Find the associated user
    const user = await User.findById(resetRecord.userId);
    if (!user) {
      return NextResponse.json(
        { error: "Account associated with this reset link was not found." },
        { status: 400 }
      );
    }

    if (user.accountStatus === "suspended" || user.accountStatus === "terminated") {
      return NextResponse.json(
        { error: "This account is unavailable." },
        { status: 403 }
      );
    }

    // 4. Hash new password with bcryptjs
    const passwordHash = await bcrypt.hash(newPassword, 12);
    user.passwordHash = passwordHash;
    user.emailVerified = true;
    if (!user.emailVerifiedAt) {
      user.emailVerifiedAt = new Date();
    }
    // Increment tokenVersion to immediately invalidate all existing sessions across all devices
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    // 5. Clean up any remaining reset tokens for this user
    await PasswordResetToken.deleteMany({ userId: user._id });

    // 6. Clear current session cookie (if any was present) so user logs in freshly
    const response = NextResponse.json({
      ok: true,
      message: "Your password has been successfully reset. You can now log in with your new password.",
    });

    response.cookies.set(SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error: unknown) {
    console.error("Reset password error:", error instanceof Error ? error.message : "Internal error");
    return NextResponse.json(
      { error: "Could not reset password. Please try again." },
      { status: 500 }
    );
  }
}
