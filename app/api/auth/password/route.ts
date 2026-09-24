import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { enforceRateLimit } from "@/lib/rate-limit";
import { isValidPassword } from "@/lib/validation";
import User from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "You must be logged in to manage your password." }, { status: 401 });
    }

    // Rate-limit password creation/change attempts (5 attempts per 15 minutes per user)
    const rateLimit = await enforceRateLimit(request, "password-management", 5, 15 * 60, userId);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many password attempts. Try again later." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } }
      );
    }

    const body: unknown = await request.json();
    const { currentPassword, newPassword, confirmPassword } = body as {
      currentPassword?: unknown;
      newPassword?: unknown;
      confirmPassword?: unknown;
    };

    if (!isValidPassword(newPassword)) {
      return NextResponse.json(
        { error: "Password must be between 8 and 128 characters long." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirmation do not match." },
        { status: 400 }
      );
    }

    await connectDb();
    const user = await User.findById(userId).select("+passwordHash");
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (user.accountStatus === "suspended" || user.accountStatus === "terminated") {
      return NextResponse.json({ error: "This account is unavailable." }, { status: 403 });
    }

    const hasExistingPassword = typeof user.passwordHash === "string" && user.passwordHash.length > 0;

    if (hasExistingPassword) {
      // User is changing an existing password - require correct current password
      if (typeof currentPassword !== "string" || !currentPassword) {
        return NextResponse.json(
          { error: "Current password is required to change your password." },
          { status: 400 }
        );
      }

      const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isCurrentValid) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
    } else {
      // User is creating an initial password (e.g. Google-created account)
      // Ensure the account email is verified before enabling password login
      if (!user.emailVerified) {
        return NextResponse.json(
          { error: "Your email must be verified before creating a password." },
          { status: 400 }
        );
      }
    }

    // Hash password with bcryptjs
    const passwordHash = await bcrypt.hash(newPassword, 12);
    user.passwordHash = passwordHash;
    await user.save();

    return NextResponse.json({
      ok: true,
      hasPassword: true,
      message: hasExistingPassword ? "Password updated successfully." : "Password created successfully.",
    });
  } catch {
    return NextResponse.json({ error: "Could not update password. Please try again." }, { status: 500 });
  }
}
