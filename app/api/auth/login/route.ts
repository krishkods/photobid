import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { connectDb } from "@/lib/mongodb";
import { createSession } from "@/lib/session";
import User from "@/models/User";
import { isValidPassword, normalizeEmail } from "@/lib/validation";
import { enforceRateLimit } from "@/lib/rate-limit";
export const runtime = "nodejs";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const rateLimit = await enforceRateLimit(request, "login", 10, 15 * 60);
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many login attempts. Try again later." }, { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } });
    const body: unknown = await request.json();
    const { email, password } = body as { email?: unknown; password?: unknown };
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !isValidPassword(password)) return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    await connectDb();
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash").lean();
    const passwordHash: unknown = user?.passwordHash;
    if (!user || typeof passwordHash !== "string" || !(await bcrypt.compare(password, passwordHash))) return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    if (user.accountStatus === "suspended" || user.accountStatus === "terminated") return NextResponse.json({ error: "This account is unavailable." }, { status: 403 });
    const response = NextResponse.json({ user: { id: user._id.toString(), email: user.email } });
    response.cookies.set(SESSION_COOKIE, await createSession(user._id.toString(), user.tokenVersion ?? 0), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_MAX_AGE, priority: "high" });
    return response;
  } catch { return NextResponse.json({ error: "Could not log in. Please try again." }, { status: 500 }); }
}
