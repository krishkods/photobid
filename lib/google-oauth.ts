import { randomBytes } from "node:crypto";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";

export const OAUTH_STATE_COOKIE = "handle_oauth_state";
export const OAUTH_STATE_MAX_AGE = 600; // 10 minutes

const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const GOOGLE_JWKS_URL = new URL("https://www.googleapis.com/oauth2/v3/certs");

let googleRemoteJWKSet: ReturnType<typeof createRemoteJWKSet> | null = null;

function getGoogleJWKS() {
  if (!googleRemoteJWKSet) {
    googleRemoteJWKSet = createRemoteJWKSet(GOOGLE_JWKS_URL);
  }
  return googleRemoteJWKSet;
}

function getAuthSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export function sanitizeRedirectUrl(url: unknown): string {
  if (typeof url !== "string") return "/";
  const trimmed = url.trim();
  // Must start with a single slash, cannot start with // or /\ (protocol-relative attacks)
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/";
  }
  // Prevent javascript:, data:, or any external protocol schemes
  const firstSlashIndex = trimmed.indexOf("/", 1);
  const candidateSchemeCheck = firstSlashIndex === -1 ? trimmed : trimmed.slice(0, firstSlashIndex);
  if (candidateSchemeCheck.includes(":")) {
    return "/";
  }
  return trimmed;
}

export function getGoogleClientCredentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth credentials (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET) are not configured.");
  }
  return { clientId, clientSecret };
}

export function getGoogleRedirectUri(requestOrigin?: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || requestOrigin || "http://localhost:3000";
  return `${base.replace(/\/+$/, "")}/api/auth/google/callback`;
}

export interface OAuthStatePayload {
  state: string;
  nonce: string;
  action: "signin" | "link";
  userId?: string;
  nextPath: string;
}

export async function createOAuthStateToken(data: OAuthStatePayload): Promise<string> {
  return new SignJWT({
    type: "oauth_state",
    provider: "google",
    ...data,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer("photobid")
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getAuthSecretKey());
}

export async function verifyOAuthStateToken(token: string): Promise<OAuthStatePayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecretKey(), { issuer: "photobid" });
    if (
      payload.type !== "oauth_state" ||
      payload.provider !== "google" ||
      typeof payload.state !== "string" ||
      typeof payload.nonce !== "string" ||
      (payload.action !== "signin" && payload.action !== "link") ||
      typeof payload.nextPath !== "string"
    ) {
      return null;
    }
    return {
      state: payload.state,
      nonce: payload.nonce,
      action: payload.action,
      userId: typeof payload.userId === "string" ? payload.userId : undefined,
      nextPath: sanitizeRedirectUrl(payload.nextPath),
    };
  } catch {
    return null;
  }
}

export function generateCryptoRandomString(bytes = 32): string {
  return randomBytes(bytes).toString("hex");
}

export function buildGoogleAuthUrl({
  clientId,
  redirectUri,
  state,
  nonce,
}: {
  clientId: string;
  redirectUri: string;
  state: string;
  nonce: string;
}): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    prompt: "select_account",
    access_type: "online",
  });
  return `${GOOGLE_AUTH_ENDPOINT}?${params.toString()}`;
}

export interface GoogleTokensResponse {
  access_token: string;
  id_token: string;
  token_type: string;
  expires_in: number;
}

export async function exchangeGoogleCodeForTokens({
  code,
  clientId,
  clientSecret,
  redirectUri,
}: {
  code: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}): Promise<GoogleTokensResponse> {
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    // Note: Do not log sensitive code or secret
    throw new Error(`Google token exchange failed with HTTP status ${response.status}`);
  }

  return response.json();
}

export interface GoogleIdTokenClaims {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  picture?: string;
}

export async function verifyGoogleIdToken({
  idToken,
  expectedNonce,
  clientId,
}: {
  idToken: string;
  expectedNonce: string;
  clientId: string;
}): Promise<GoogleIdTokenClaims> {
  const JWKS = getGoogleJWKS();
  const { payload } = await jwtVerify(idToken, JWKS, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: clientId,
  });

  if (payload.nonce !== expectedNonce) {
    throw new Error("Google ID token nonce mismatch.");
  }

  if (typeof payload.sub !== "string" || !payload.sub) {
    throw new Error("Missing subject (sub) claim in Google ID token.");
  }

  if (typeof payload.email !== "string" || !payload.email) {
    throw new Error("Missing email claim in Google ID token.");
  }

  return {
    sub: payload.sub,
    email: payload.email,
    email_verified: Boolean(payload.email_verified),
    name: typeof payload.name === "string" ? payload.name : undefined,
    picture: typeof payload.picture === "string" ? payload.picture : undefined,
  };
}
