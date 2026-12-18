import vision, { ImageAnnotatorClient } from "@google-cloud/vision";

/**
 * Clearly defined moderation thresholds for SafeSearch evaluation.
 * Reject if adult is LIKELY or VERY_LIKELY, or if racy is VERY_LIKELY.
 * Normal swimwear, fashion, or fitness images that do not meet these thresholds are allowed.
 */
export const MODERATION_THRESHOLDS = {
  rejectAdult: ["LIKELY", "VERY_LIKELY"] as const,
  rejectRacy: ["VERY_LIKELY"] as const,
};

export type SafeSearchLikelihood =
  | "UNKNOWN"
  | "VERY_UNLIKELY"
  | "UNLIKELY"
  | "POSSIBLE"
  | "LIKELY"
  | "VERY_LIKELY";

const LIKELIHOOD_NAMES: Record<number | string, SafeSearchLikelihood> = {
  0: "UNKNOWN",
  1: "VERY_UNLIKELY",
  2: "UNLIKELY",
  3: "POSSIBLE",
  4: "LIKELY",
  5: "VERY_LIKELY",
  UNKNOWN: "UNKNOWN",
  VERY_UNLIKELY: "VERY_UNLIKELY",
  UNLIKELY: "UNLIKELY",
  POSSIBLE: "POSSIBLE",
  LIKELY: "LIKELY",
  VERY_LIKELY: "VERY_LIKELY",
};

export function normalizeLikelihood(value: unknown): SafeSearchLikelihood {
  if (typeof value === "string") {
    const upper = value.toUpperCase();
    if (upper in LIKELIHOOD_NAMES) return LIKELIHOOD_NAMES[upper];
  }
  if (typeof value === "number" && value in LIKELIHOOD_NAMES) {
    return LIKELIHOOD_NAMES[value];
  }
  return "UNKNOWN";
}

/**
 * Sanitizes the GOOGLE_CLOUD_PRIVATE_KEY environment variable.
 *
 * Next.js .env parsing can preserve surrounding quotes ("...") and trailing
 * commas (,) when the value is pasted verbatim from a service-account JSON
 * file. This function strips those artefacts, then normalises any escaped
 * newlines (\n) so the PEM block is valid for Node's crypto module.
 */
export function sanitizePrivateKey(raw: string | undefined): string | undefined {
  if (!raw) return undefined;

  let key = raw.trim();

  // Strip trailing commas (artifact of copying from JSON: "...\n",)
  while (key.endsWith(",")) {
    key = key.slice(0, -1).trim();
  }

  // Strip surrounding double or single quotes
  while (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1).trim();
  }

  // Convert escaped newlines to real newlines (handles both \\n and \n variants)
  key = key.replace(/\\n/g, "\n");

  // Normalize Windows-style CRLF
  key = key.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  return key.trim() || undefined;
}

export type ModerationSuccess = {
  approved: true;
  adult: SafeSearchLikelihood;
  racy: SafeSearchLikelihood;
};

export type ModerationRejection = {
  approved: false;
  code: "EXPLICIT_CONTENT";
  error: "This image contains explicit content and cannot be uploaded.";
  adult: SafeSearchLikelihood;
  racy: SafeSearchLikelihood;
};

export type ModerationUnavailable = {
  approved: false;
  code: "MODERATION_UNAVAILABLE";
  error: "We couldn't verify this image right now. Please try again.";
};

export type ModerationResult =
  | ModerationSuccess
  | ModerationRejection
  | ModerationUnavailable;

/**
 * Lazily created Vision client — avoids module-load failures when env vars
 * are absent (e.g. during static generation at build time).
 */
let _client: ImageAnnotatorClient | null = null;

export function getVisionClient(): ImageAnnotatorClient {
  if (!_client) {
    _client = new vision.ImageAnnotatorClient({
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID?.trim(),
      credentials: {
        client_email: process.env.GOOGLE_CLOUD_CLIENT_EMAIL?.trim(),
        private_key: sanitizePrivateKey(process.env.GOOGLE_CLOUD_PRIVATE_KEY),
      },
    });
  }
  return _client;
}

// Exported reference — tests replace this with a mock client
export { _client as client };

/**
 * Checks an uploaded image buffer for adult / explicit content using Google Cloud Vision SafeSearch.
 * Fails closed: if the check cannot be completed for any reason, the image is NOT approved.
 */
export async function moderateImageWithGoogleVision(
  imageBuffer: Buffer,
  visionClient: { safeSearchDetection: (req: { image: { content: Buffer } }) => Promise<any> } = getVisionClient()
): Promise<ModerationResult> {
  console.log("[MODERATION] Checking uploaded image");

  // Fail closed if server-side Google Cloud Vision credentials are not configured
  if (
    !process.env.GOOGLE_CLOUD_PROJECT_ID ||
    !process.env.GOOGLE_CLOUD_CLIENT_EMAIL ||
    !process.env.GOOGLE_CLOUD_PRIVATE_KEY
  ) {
    console.error("[MODERATION] Missing server-side Google Cloud Vision credentials");
    return {
      approved: false,
      code: "MODERATION_UNAVAILABLE",
      error: "We couldn't verify this image right now. Please try again.",
    };
  }

  try {
    const [result] = await visionClient.safeSearchDetection({
      image: {
        content: imageBuffer,
      },
    });

    const annotation = result?.safeSearchAnnotation;
    if (!annotation) {
      console.error("[MODERATION] Missing SafeSearch annotation in Google Vision response");
      return {
        approved: false,
        code: "MODERATION_UNAVAILABLE",
        error: "We couldn't verify this image right now. Please try again.",
      };
    }

    const adult = normalizeLikelihood(annotation.adult);
    const racy = normalizeLikelihood(annotation.racy);

    console.log(`[MODERATION] SafeSearch adult=${adult} racy=${racy}`);

    const isAdultRejected = (MODERATION_THRESHOLDS.rejectAdult as readonly string[]).includes(adult);
    const isRacyRejected = (MODERATION_THRESHOLDS.rejectRacy as readonly string[]).includes(racy);

    if (isAdultRejected || isRacyRejected) {
      console.log("[MODERATION] Image rejected");
      return {
        approved: false,
        code: "EXPLICIT_CONTENT",
        error: "This image contains explicit content and cannot be uploaded.",
        adult,
        racy,
      };
    }

    console.log("[MODERATION] Image approved");
    return {
      approved: true,
      adult,
      racy,
    };
  } catch (error) {
    console.error(
      "[MODERATION] Google Vision error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return {
      approved: false,
      code: "MODERATION_UNAVAILABLE",
      error: "We couldn't verify this image right now. Please try again.",
    };
  }
}
