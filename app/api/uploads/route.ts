import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { moderateImageWithGoogleVision } from "@/lib/moderation/googleVision";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createUploadIntent } from "@/lib/session";
import { createStorageClient, getStorageConfig } from "@/lib/storage";
import { ACCEPTED_IMAGE_TYPES, isValidImageUpload } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const userId = await getRequestUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Log in to upload an image." }, { status: 401 });
    }

    const rateLimit = await enforceRateLimit(request, "upload", 20, 60 * 60, userId);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many uploads. Try again later." },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfter) } }
      );
    }

    let buffer: Buffer | null = null;
    let contentType: string | null = null;

    const reqContentType = request.headers.get("content-type") || "";

    if (reqContentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = (formData.get("file") || formData.get("image")) as File | null;
      if (file && typeof file.arrayBuffer === "function") {
        buffer = Buffer.from(await file.arrayBuffer());
        contentType = file.type || null;
      }
    } else {
      const cleanType = reqContentType.split(";")[0].trim().toLowerCase();
      if (ACCEPTED_IMAGE_TYPES.has(cleanType)) {
        const arrayBuffer = await request.arrayBuffer();
        if (arrayBuffer.byteLength > 0) {
          buffer = Buffer.from(arrayBuffer);
          contentType = cleanType;
        }
      }
    }

    if (!buffer || !contentType || !isValidImageUpload(contentType, buffer.length)) {
      return NextResponse.json(
        { error: "Upload a JPG, PNG, or WEBP image no larger than 10 MB." },
        { status: 400 }
      );
    }

    // Google Cloud Vision SafeSearch moderation runs BEFORE Cloudflare R2 upload
    const moderation = await moderateImageWithGoogleVision(buffer);

    if (!moderation.approved) {
      if (moderation.code === "EXPLICIT_CONTENT") {
        return NextResponse.json(
          {
            success: false,
            code: "EXPLICIT_CONTENT",
            error: moderation.error,
          },
          { status: 422 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          code: "MODERATION_UNAVAILABLE",
          error: moderation.error,
        },
        { status: 503 }
      );
    }

    // Image approved: upload to Cloudflare R2
    const { bucket } = getStorageConfig();
    const key = `uploads/${userId}/${crypto.randomUUID()}`;
    const client = createStorageClient();

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      })
    );

    const uploadToken = await createUploadIntent({
      userId,
      key,
      contentType,
      size: buffer.length,
    });

    return NextResponse.json({
      success: true,
      uploadToken,
    });
  } catch (error) {
    console.error("Upload preparation failed:", error);
    return NextResponse.json({ error: "Could not prepare the image upload." }, { status: 500 });
  }
}
