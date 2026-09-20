import { NextRequest, NextResponse } from "next/server";

import { getRequestUserId } from "@/lib/auth";
import { connectDb } from "@/lib/mongodb";
import { normalizeOptionalDescription, normalizeProfileName, normalizeSocialUrl } from "@/lib/validation";
import User from "@/models/User";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) return NextResponse.json({ error: "Log in to edit your profile." }, { status: 401 });

    const body: unknown = await request.json();
    const { name, description, socialMedia } = body as { name?: unknown; description?: unknown; socialMedia?: Record<string, unknown> };
    const normalizedName = normalizeProfileName(name);
    const normalizedDescription = normalizeOptionalDescription(description);
    const normalizedSocialMedia = {
      instagram: normalizeSocialUrl(socialMedia?.instagram),
      tiktok: normalizeSocialUrl(socialMedia?.tiktok),
      x: normalizeSocialUrl(socialMedia?.x),
      website: normalizeSocialUrl(socialMedia?.website),
    };

    if (!normalizedName || normalizedDescription === null || Object.values(normalizedSocialMedia).some((value) => value === null)) {
      return NextResponse.json({ error: "Enter a name, a description up to 500 characters, and valid social links." }, { status: 400 });
    }

    await connectDb();
    const user = await User.findByIdAndUpdate(
      userId,
      { name: normalizedName, description: normalizedDescription, socialMedia: normalizedSocialMedia },
      { new: true, runValidators: true },
    ).select("email name description socialMedia").lean();
    if (!user) return NextResponse.json({ error: "Account not found." }, { status: 404 });

    return NextResponse.json({ user: { id: user._id.toString(), email: user.email, name: user.name, description: user.description, socialMedia: user.socialMedia } });
  } catch {
    return NextResponse.json({ error: "Could not save your profile. Please try again." }, { status: 500 });
  }
}
