import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import {
  exchangeGoogleCodeForTokens,
  getGoogleClientCredentials,
  getGoogleRedirectUri,
  OAUTH_STATE_COOKIE,
  sanitizeRedirectUrl,
  verifyGoogleIdToken,
  verifyOAuthStateToken,
} from "@/lib/google-oauth";
import { connectDb } from "@/lib/mongodb";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";
import { normalizeEmail } from "@/lib/validation";
import User from "@/models/User";

export const runtime = "nodejs";

function createRedirectWithClearedCookie(url: URL) {
  const response = NextResponse.redirect(url);
  response.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const oauthError = searchParams.get("error");
  const code = searchParams.get("code");
  const stateParam = searchParams.get("state");

  // If user declined or Google returned an error
  if (oauthError) {
    const errorRedirect = new URL(
      oauthError === "access_denied" ? "/login?error=google_cancelled" : "/login?error=oauth_error",
      request.url
    );
    return createRedirectWithClearedCookie(errorRedirect);
  }

  // Ensure code and state query parameters are present
  if (!code || !stateParam) {
    return createRedirectWithClearedCookie(new URL("/login?error=invalid_oauth_callback", request.url));
  }

  // Retrieve state cookie
  const stateCookie = request.cookies.get(OAUTH_STATE_COOKIE)?.value;
  if (!stateCookie) {
    return createRedirectWithClearedCookie(new URL("/login?error=missing_oauth_state", request.url));
  }

  const statePayload = await verifyOAuthStateToken(stateCookie);
  if (!statePayload || statePayload.state !== stateParam) {
    return createRedirectWithClearedCookie(new URL("/login?error=invalid_oauth_state", request.url));
  }

  try {
    const { clientId, clientSecret } = getGoogleClientCredentials();
    const redirectUri = getGoogleRedirectUri(request.nextUrl.origin);

    // Exchange authorization code for tokens
    const tokenResponse = await exchangeGoogleCodeForTokens({
      code,
      clientId,
      clientSecret,
      redirectUri,
    });

    if (!tokenResponse.id_token) {
      return createRedirectWithClearedCookie(new URL("/login?error=missing_id_token", request.url));
    }

    // Verify ID token against Google's public JWKS & expected nonce
    const claims = await verifyGoogleIdToken({
      idToken: tokenResponse.id_token,
      expectedNonce: statePayload.nonce,
      clientId,
    });

    // Ensure email is verified by Google
    if (!claims.email_verified) {
      return createRedirectWithClearedCookie(new URL("/login?error=unverified_google_email", request.url));
    }

    const normalizedGoogleEmail = normalizeEmail(claims.email);
    if (!normalizedGoogleEmail) {
      return createRedirectWithClearedCookie(new URL("/login?error=invalid_google_email", request.url));
    }

    await connectDb();

    // Handling Explicit Account Linking
    if (statePayload.action === "link") {
      const currentUserId = await getRequestUserId(request);
      if (!currentUserId || currentUserId !== statePayload.userId) {
        return createRedirectWithClearedCookie(new URL("/login?error=auth_required", request.url));
      }

      // Check if this Google account is already linked to another user
      const existingOwner = await User.findOne({ providerAccountId: claims.sub });
      if (existingOwner && existingOwner._id.toString() !== currentUserId) {
        return createRedirectWithClearedCookie(new URL("/profile?error=google_already_linked", request.url));
      }

      await User.findByIdAndUpdate(currentUserId, {
        providerAccountId: claims.sub,
        googleEmail: normalizedGoogleEmail,
        emailVerified: true,
        emailVerifiedAt: new Date(),
        ...(claims.picture ? { image: claims.picture } : {}),
      });

      return createRedirectWithClearedCookie(new URL("/profile?success=google_linked", request.url));
    }

    // Handling Sign-in / Signup Flow
    // 1. Check if user already exists by providerAccountId
    let user = await User.findOne({ providerAccountId: claims.sub });

    if (user) {
      // Existing Google user
      if (user.accountStatus === "suspended" || user.accountStatus === "terminated") {
        return createRedirectWithClearedCookie(new URL("/login?error=account_suspended", request.url));
      }

      if (!user.emailVerified) {
        user.emailVerified = true;
        user.emailVerifiedAt = new Date();
        await user.save();
      }
    } else {
      // 2. Check if a user with this email already exists
      const existingEmailUser = await User.findOne({ email: normalizedGoogleEmail }).select("+passwordHash");

      if (existingEmailUser) {
        // Do not auto-merge accounts. Require logging in with password and explicit linking.
        const collisionUrl = new URL("/login", request.url);
        collisionUrl.searchParams.set("error", "account_exists_link_required");
        collisionUrl.searchParams.set("email", normalizedGoogleEmail);
        return createRedirectWithClearedCookie(collisionUrl);
      }

      // 3. New Google User Signup
      user = new User({
        email: normalizedGoogleEmail,
        provider: "google",
        providerAccountId: claims.sub,
        googleEmail: normalizedGoogleEmail,
        image: claims.picture || "",
        name: claims.name || "",
        emailVerified: true,
        emailVerifiedAt: new Date(),
        termsAcceptedAt: new Date(),
        policyAcceptance: ["terms-v1", "content-policy-v1", "community-guidelines-v1"],
        role: "user",
        accountStatus: "active",
      });

      await user.save();
    }

    // Create session cookie
    const session = await createSession(user._id.toString(), user.tokenVersion ?? 0);
    const destination = sanitizeRedirectUrl(statePayload.nextPath);
    const response = createRedirectWithClearedCookie(new URL(destination, request.url));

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
    console.error("Google OAuth callback error:", error instanceof Error ? error.message : "Authentication error");
    return createRedirectWithClearedCookie(new URL("/login?error=auth_failed", request.url));
  }
}
