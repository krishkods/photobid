import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

import { connectDb } from "@/lib/mongodb";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";
import User from "@/models/User";
import { isValidPassword, normalizeEmail } from "@/lib/validation";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: unknown = await request.json();

    const {
      email,
      password,
      acceptedTerms,
      acceptedContentPolicy,
      acceptedGuidelines,
    } = body as {
      email?: unknown;
      password?: unknown;
      acceptedTerms?: unknown;
      acceptedContentPolicy?: unknown;
      acceptedGuidelines?: unknown;
    };

    // Validate email and password
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !isValidPassword(password)) {
      return NextResponse.json(
        {
          error:
            "Use a valid email and a password between 8 and 128 characters.",
        },
        { status: 400 }
      );
    }

    // Validate terms acceptance
    if (acceptedTerms !== true || acceptedContentPolicy !== true || acceptedGuidelines !== true) {
      return NextResponse.json(
        {
          error:
            "You must agree to the terms before creating an account.",
        },
        { status: 400 }
      );
    }

    // Rate limiting
    const rateLimit = await enforceRateLimit(
      request,
      "signup",
      5,
      60 * 60
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: "Too many signup attempts. Try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        }
      );
    }

    // Connect to MongoDB
    await connectDb();

    // Hash password
    const passwordHash = await bcrypt.hash(password as string, 12);

    // Create user
    const user = new User({
      email: normalizedEmail,
      passwordHash,
      termsAcceptedAt: new Date(),
      policyAcceptance: ["terms-v1", "content-policy-v1", "community-guidelines-v1"],
    });

    // Save user BEFORE creating session
    await user.save();

    // Create session after successful save
    const session = await createSession(user._id.toString(), user.tokenVersion ?? 0);

    // Prepare response
    const response = NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          email: user.email,
        },
      },
      { status: 201 }
    );

    // Set session cookie
    response.cookies.set(SESSION_COOKIE, session, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE,
      priority: "high",
    });

    return response;
  } catch (error: unknown) {
    // Log the actual error for debugging
    console.error("SIGNUP ERROR:", error);

    // Handle duplicate email
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        {
          error: "An account with that email already exists.",
        },
        { status: 409 }
      );
    }

    // Return useful error during development
    const message =
      process.env.NODE_ENV === "development" && error instanceof Error
        ? error.message
        : "Could not create account. Please try again.";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}