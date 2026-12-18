import assert from "node:assert/strict";
import { moderateImageWithGoogleVision, MODERATION_THRESHOLDS } from "../lib/moderation/googleVision.ts";

console.log("=================================================");
console.log("   Google Cloud Vision SafeSearch Test Suite     ");
console.log("=================================================\n");

// Ensure environment variables are set for testing
process.env.GOOGLE_CLOUD_PROJECT_ID = "test-project-id";
process.env.GOOGLE_CLOUD_CLIENT_EMAIL = "test-service-account@test-project-id.iam.gserviceaccount.com";
process.env.GOOGLE_CLOUD_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC5\\n-----END PRIVATE KEY-----\\n";

const dummyImage = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

async function runTests() {
  console.log("--- TEST 1: Safe image -> PASS ---");
  {
    const mockClient = {
      safeSearchDetection: async () => [
        {
          safeSearchAnnotation: {
            adult: "VERY_UNLIKELY",
            spoof: "VERY_UNLIKELY",
            medical: "VERY_UNLIKELY",
            violence: "VERY_UNLIKELY",
            racy: "UNLIKELY",
          },
        },
      ],
    };

    const res = await moderateImageWithGoogleVision(dummyImage, mockClient);
    assert.equal(res.approved, true, "Safe image should be approved");
    assert.equal(res.adult, "VERY_UNLIKELY");
    assert.equal(res.racy, "UNLIKELY");
    console.log("✓ Test 1 Passed: Safe image approved correctly.\n");
  }

  console.log("--- TEST 2A: Explicit image (adult: LIKELY) -> REJECT ---");
  {
    const mockClient = {
      safeSearchDetection: async () => [
        {
          safeSearchAnnotation: {
            adult: "LIKELY",
            spoof: "UNLIKELY",
            medical: "UNLIKELY",
            violence: "UNLIKELY",
            racy: "POSSIBLE",
          },
        },
      ],
    };

    const res = await moderateImageWithGoogleVision(dummyImage, mockClient);
    assert.equal(res.approved, false, "Image with adult=LIKELY should be rejected");
    assert.equal(res.code, "EXPLICIT_CONTENT");
    assert.equal(res.error, "This image contains explicit content and cannot be uploaded.");
    console.log("✓ Test 2A Passed: adult=LIKELY rejected with EXPLICIT_CONTENT.\n");
  }

  console.log("--- TEST 2B: Explicit image (adult: VERY_LIKELY) -> REJECT ---");
  {
    const mockClient = {
      safeSearchDetection: async () => [
        {
          safeSearchAnnotation: {
            adult: "VERY_LIKELY",
            spoof: "UNLIKELY",
            medical: "UNLIKELY",
            violence: "UNLIKELY",
            racy: "VERY_LIKELY",
          },
        },
      ],
    };

    const res = await moderateImageWithGoogleVision(dummyImage, mockClient);
    assert.equal(res.approved, false, "Image with adult=VERY_LIKELY should be rejected");
    assert.equal(res.code, "EXPLICIT_CONTENT");
    assert.equal(res.error, "This image contains explicit content and cannot be uploaded.");
    console.log("✓ Test 2B Passed: adult=VERY_LIKELY rejected with EXPLICIT_CONTENT.\n");
  }

  console.log("--- TEST 2C: Explicit image (racy: VERY_LIKELY) -> REJECT ---");
  {
    const mockClient = {
      safeSearchDetection: async () => [
        {
          safeSearchAnnotation: {
            adult: "POSSIBLE",
            spoof: "UNLIKELY",
            medical: "UNLIKELY",
            violence: "UNLIKELY",
            racy: "VERY_LIKELY",
          },
        },
      ],
    };

    const res = await moderateImageWithGoogleVision(dummyImage, mockClient);
    assert.equal(res.approved, false, "Image with racy=VERY_LIKELY should be rejected");
    assert.equal(res.code, "EXPLICIT_CONTENT");
    assert.equal(res.error, "This image contains explicit content and cannot be uploaded.");
    console.log("✓ Test 2C Passed: racy=VERY_LIKELY rejected with EXPLICIT_CONTENT.\n");
  }

  console.log("--- TEST 2D: Allowed non-explicit image (beach / fashion / swimwear: adult=POSSIBLE, racy=LIKELY) -> PASS ---");
  {
    const mockClient = {
      safeSearchDetection: async () => [
        {
          safeSearchAnnotation: {
            adult: "POSSIBLE",
            spoof: "UNLIKELY",
            medical: "UNLIKELY",
            violence: "UNLIKELY",
            racy: "LIKELY",
          },
        },
      ],
    };

    const res = await moderateImageWithGoogleVision(dummyImage, mockClient);
    assert.equal(res.approved, true, "Swimwear/fashion images below thresholds should be allowed");
    assert.equal(res.adult, "POSSIBLE");
    assert.equal(res.racy, "LIKELY");
    console.log("✓ Test 2D Passed: Non-explicit image allowed.\n");
  }

  console.log("--- TEST 3A: Google Vision failure (network / API error) -> Fail closed MODERATION_UNAVAILABLE ---");
  {
    const mockClient = {
      safeSearchDetection: async () => {
        throw new Error("Google Vision API connection timeout");
      },
    };

    const res = await moderateImageWithGoogleVision(dummyImage, mockClient);
    assert.equal(res.approved, false, "API error must fail closed");
    assert.equal(res.code, "MODERATION_UNAVAILABLE");
    assert.equal(res.error, "We couldn't verify this image right now. Please try again.");
    console.log("✓ Test 3A Passed: Failed closed on API error.\n");
  }

  console.log("--- TEST 3B: Google Vision failure (missing annotation) -> Fail closed MODERATION_UNAVAILABLE ---");
  {
    const mockClient = {
      safeSearchDetection: async () => [{}],
    };

    const res = await moderateImageWithGoogleVision(dummyImage, mockClient);
    assert.equal(res.approved, false, "Missing annotation must fail closed");
    assert.equal(res.code, "MODERATION_UNAVAILABLE");
    assert.equal(res.error, "We couldn't verify this image right now. Please try again.");
    console.log("✓ Test 3B Passed: Failed closed on missing annotation.\n");
  }

  console.log("--- TEST 3C: Google Vision failure (missing credentials) -> Fail closed MODERATION_UNAVAILABLE ---");
  {
    const origKey = process.env.GOOGLE_CLOUD_PRIVATE_KEY;
    delete process.env.GOOGLE_CLOUD_PRIVATE_KEY;

    const res = await moderateImageWithGoogleVision(dummyImage);
    assert.equal(res.approved, false, "Missing credentials must fail closed");
    assert.equal(res.code, "MODERATION_UNAVAILABLE");
    assert.equal(res.error, "We couldn't verify this image right now. Please try again.");
    process.env.GOOGLE_CLOUD_PRIVATE_KEY = origKey;
    console.log("✓ Test 3C Passed: Failed closed on missing credentials.\n");
  }

  console.log("=================================================");
  console.log(" All SafeSearch unit and integration tests PASS! ");
  console.log("=================================================");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
