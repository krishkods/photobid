import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "handle_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

type UploadIntent = { contentType: string; key: string; size: number; userId: string };

function getKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be configured with at least 32 characters.");
  return new TextEncoder().encode(secret);
}

async function sign(payload: Record<string, unknown>, expiresIn: string) {
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setIssuer("photobid").setIssuedAt().setExpirationTime(expiresIn).sign(getKey());
}

async function verify(token: string) {
  return jwtVerify(token, getKey(), { issuer: "photobid" });
}

export function createSession(userId: string, tokenVersion = 0) {
  return sign({ type: "session", userId, version: tokenVersion }, "7d");
}

export async function getSessionPayload(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await verify(token);
    if (payload.type !== "session" || typeof payload.userId !== "string") return null;
    return {
      userId: payload.userId,
      version: typeof payload.version === "number" ? payload.version : 0,
    };
  } catch {
    return null;
  }
}

export async function getSessionUserId(token?: string) {
  const payload = await getSessionPayload(token);
  return payload?.userId ?? null;
}

export function createUploadIntent(intent: UploadIntent) {
  return sign({ type: "upload", ...intent }, "10m");
}

export async function getUploadIntent(token: unknown) {
  if (typeof token !== "string") return null;
  try {
    const { payload } = await verify(token);
    if (payload.type !== "upload" || typeof payload.userId !== "string" || typeof payload.key !== "string" || typeof payload.contentType !== "string" || typeof payload.size !== "number") return null;
    return { userId: payload.userId, key: payload.key, contentType: payload.contentType, size: payload.size };
  } catch { return null; }
}
