import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import {
  buildGoogleAuthUrl,
  createOAuthStateToken,
  generateCryptoRandomString,
  getGoogleClientCredentials,
  getGoogleRedirectUri,
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_MAX_AGE,
  sanitizeRedirectUrl,
} from "@/lib/google-oauth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedAction = searchParams.get("action");
    const action = requestedAction === "link" ? "link" : "signin";
    const nextPath = sanitizeRedirectUrl(searchParams.get("next"));

    let userId: string | undefined;

    if (action === "link") {
      const currentUserId = await getRequestUserId(request);
      if (!currentUserId) {
        return NextResponse.redirect(new URL("/login?error=auth_required", request.url));
      }
      userId = currentUserId;
    }

    const { clientId } = getGoogleClientCredentials();
    const redirectUri = getGoogleRedirectUri(request.nextUrl.origin);

    const state = generateCryptoRandomString(32);
    const nonce = generateCryptoRandomString(32);

    const stateToken = await createOAuthStateToken({
      state,
      nonce,
      action,
      userId,
      nextPath,
    });

    const googleAuthUrl = buildGoogleAuthUrl({
      clientId,
      redirectUri,
      state,
      nonce,
    });

    const response = NextResponse.redirect(googleAuthUrl);

    response.cookies.set(OAUTH_STATE_COOKIE, stateToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: OAUTH_STATE_MAX_AGE,
    });

    return response;
  } catch (error: unknown) {
    console.error("Google OAuth start error:", error instanceof Error ? error.message : "Configuration error");
    return NextResponse.redirect(new URL("/login?error=oauth_config_error", request.url));
  }
}
