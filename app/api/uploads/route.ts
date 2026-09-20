import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextRequest, NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createUploadIntent } from "@/lib/session";
import { createStorageClient, getStorageConfig } from "@/lib/storage";
import { isValidImageUpload } from "@/lib/validation";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) return NextResponse.json({ error: "Log in to upload an image." }, { status: 401 });
    const rateLimit = await enforceRateLimit(request, "upload", 20, 60 * 60, userId);
    if (!rateLimit.allowed) return NextResponse.json({ error: "Too many uploads. Try again later." }, { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } });
    const body: unknown = await request.json();
    const { contentType, size } = body as { contentType?: unknown; size?: unknown };
    if (!isValidImageUpload(contentType, size)) return NextResponse.json({ error: "Upload a JPG, PNG, or WEBP image no larger than 10 MB." }, { status: 400 });
    const validContentType = contentType as string;
    const fileSize = size as number;
    const { bucket } = getStorageConfig();
    const key = `uploads/${userId}/${crypto.randomUUID()}`;
    const client = createStorageClient();
    const uploadUrl = await getSignedUrl(client, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: validContentType }), { expiresIn: 60 });
    const uploadToken = await createUploadIntent({ userId, key, contentType: validContentType, size: fileSize });
    return NextResponse.json({ uploadUrl, uploadToken });
  } catch { return NextResponse.json({ error: "Could not prepare the image upload." }, { status: 500 }); }
}
