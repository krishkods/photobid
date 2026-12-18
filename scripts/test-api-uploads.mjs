import assert from "node:assert/strict";

// Set environment variables BEFORE any modules are imported
process.env.AUTH_SECRET = "super-secret-auth-key-at-least-32-chars-long";
process.env.MONGODB_URI = "mongodb://localhost:27017/test";
process.env.R2_BUCKET = "test-bucket";
process.env.R2_ENDPOINT = "https://test-account-id.r2.cloudflarestorage.com";
process.env.R2_PUBLIC_URL = "https://images.example.com";
process.env.GOOGLE_CLOUD_PROJECT_ID = "test-project-id";
process.env.GOOGLE_CLOUD_CLIENT_EMAIL = "test@project.iam.gserviceaccount.com";
process.env.GOOGLE_CLOUD_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\\nMIIE\\n-----END PRIVATE KEY-----\\n";

const { NextRequest } = await import("next/server");
const mongoose = (await import("mongoose")).default;
const { S3Client } = await import("@aws-sdk/client-s3");
const User = (await import("../models/User.ts")).default;
const RateLimit = (await import("../models/RateLimit.ts")).default;
const googleVisionMod = await import("../lib/moderation/googleVision.ts");
const { POST } = await import("../app/api/uploads/route.ts");
const { createSession, getUploadIntent } = await import("../lib/session.ts");

const validJpegBytes = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
  0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0xff, 0xd9
]);

async function runApiTests() {
  console.log("=================================================");
  console.log("   /api/uploads Route End-to-End Tests           ");
  console.log("=================================================\n");

  // Mock DB connection & User query & RateLimit
  global.mongooseConnection = Promise.resolve(mongoose);
  User.findById = (id) => ({
    select: () => ({
      lean: async () => ({ _id: id, tokenVersion: 0, accountStatus: "active" }),
    }),
  });
  RateLimit.findOneAndUpdate = () => ({
    lean: async () => ({ count: 1 }),
  });

  const sessionToken = await createSession("66f000000000000000000001");

  let r2Uploaded = false;
  let r2KeyUploaded = "";
  // Stub S3Client.prototype.send
  S3Client.prototype.send = async function (command) {
    r2Uploaded = true;
    r2KeyUploaded = command.input?.Key || "";
    return {};
  };

  console.log("--- TEST 1: Direct API Request with Explicit Image -> 422 EXPLICIT_CONTENT ---");
  {
    r2Uploaded = false;
    const origSafeSearch = googleVisionMod.client.safeSearchDetection;
    googleVisionMod.client.safeSearchDetection = async () => [
      {
        safeSearchAnnotation: {
          adult: "VERY_LIKELY",
          racy: "VERY_LIKELY",
        },
      },
    ];

    const formData = new FormData();
    const blob = new Blob([validJpegBytes], { type: "image/jpeg" });
    formData.append("file", blob, "photo.jpg");

    const req = new NextRequest("http://localhost:3000/api/uploads", {
      method: "POST",
      headers: {
        cookie: `handle_session=${sessionToken}`,
      },
      body: formData,
    });

    const res = await POST(req);
    const data = await res.json();

    assert.equal(res.status, 422, "Should return HTTP 422 on explicit content");
    assert.equal(data.success, false);
    assert.equal(data.code, "EXPLICIT_CONTENT");
    assert.equal(data.error, "This image contains explicit content and cannot be uploaded.");
    assert.equal(data.uploadToken, undefined, "No uploadToken must be returned");
    assert.equal(r2Uploaded, false, "Image must NEVER be uploaded to R2 if rejected");
    console.log("✓ Test 1 Passed: Explicit image rejected with 422 EXPLICIT_CONTENT. No R2 upload, no token.\n");

    googleVisionMod.client.safeSearchDetection = origSafeSearch;
  }

  console.log("--- TEST 2: Direct API Request with Vision Failure -> 503 MODERATION_UNAVAILABLE ---");
  {
    r2Uploaded = false;
    const origSafeSearch = googleVisionMod.client.safeSearchDetection;
    googleVisionMod.client.safeSearchDetection = async () => {
      throw new Error("Simulated Vision API failure");
    };

    const formData = new FormData();
    const blob = new Blob([validJpegBytes], { type: "image/jpeg" });
    formData.append("file", blob, "photo.jpg");

    const req = new NextRequest("http://localhost:3000/api/uploads", {
      method: "POST",
      headers: {
        cookie: `handle_session=${sessionToken}`,
      },
      body: formData,
    });

    const res = await POST(req);
    const data = await res.json();

    assert.equal(res.status, 503, "Should return HTTP 503 on moderation unavailable");
    assert.equal(data.success, false);
    assert.equal(data.code, "MODERATION_UNAVAILABLE");
    assert.equal(data.error, "We couldn't verify this image right now. Please try again.");
    assert.equal(data.uploadToken, undefined, "No uploadToken on moderation failure");
    assert.equal(r2Uploaded, false, "Image must NEVER be uploaded to R2 if moderation fails");
    console.log("✓ Test 2 Passed: Vision failure fails closed with 503 MODERATION_UNAVAILABLE. No R2 upload.\n");

    googleVisionMod.client.safeSearchDetection = origSafeSearch;
  }

  console.log("--- TEST 3: Direct API Request with Raw Binary Image (Test 5) -> SafeSearch executed ---");
  {
    r2Uploaded = false;
    const origSafeSearch = googleVisionMod.client.safeSearchDetection;
    let safeSearchCalled = false;
    googleVisionMod.client.safeSearchDetection = async () => {
      safeSearchCalled = true;
      return [
        {
          safeSearchAnnotation: {
            adult: "LIKELY",
            racy: "UNLIKELY",
          },
        },
      ];
    };

    const req = new NextRequest("http://localhost:3000/api/uploads", {
      method: "POST",
      headers: {
        "content-type": "image/jpeg",
        cookie: `handle_session=${sessionToken}`,
      },
      body: validJpegBytes,
    });

    const res = await POST(req);
    const data = await res.json();

    assert.equal(safeSearchCalled, true, "SafeSearch must execute even on raw binary direct API calls");
    assert.equal(res.status, 422);
    assert.equal(data.code, "EXPLICIT_CONTENT");
    assert.equal(r2Uploaded, false, "Image must NEVER be uploaded to R2 on direct API reject");
    console.log("✓ Test 3 Passed: Direct binary API request executed SafeSearch and rejected.\n");

    googleVisionMod.client.safeSearchDetection = origSafeSearch;
  }

  console.log("--- TEST 4: Attempt to bypass with skipModeration=true or JSON -> 400 Bad Request ---");
  {
    const req = new NextRequest("http://localhost:3000/api/uploads?skipModeration=true", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `handle_session=${sessionToken}`,
      },
      body: JSON.stringify({ contentType: "image/jpeg", size: 1000, skipModeration: true }),
    });

    const res = await POST(req);
    assert.equal(res.status, 400, "Cannot bypass moderation without actual image bytes");
    console.log("✓ Test 4 Passed: Bypass attempt rejected with 400 Bad Request.\n");
  }

  console.log("--- TEST 5: Safe Image Upload -> SafeSearch PASS -> R2 upload -> uploadToken generated ---");
  {
    r2Uploaded = false;
    const origSafeSearch = googleVisionMod.client.safeSearchDetection;
    googleVisionMod.client.safeSearchDetection = async () => [
      {
        safeSearchAnnotation: {
          adult: "VERY_UNLIKELY",
          racy: "VERY_UNLIKELY",
        },
      },
    ];

    const formData = new FormData();
    const blob = new Blob([validJpegBytes], { type: "image/jpeg" });
    formData.append("file", blob, "photo.jpg");

    const req = new NextRequest("http://localhost:3000/api/uploads", {
      method: "POST",
      headers: {
        cookie: `handle_session=${sessionToken}`,
      },
      body: formData,
    });

    const res = await POST(req);
    const data = await res.json();

    assert.equal(res.status, 200, "Should return HTTP 200 on approved image");
    assert.equal(data.success, true);
    assert.ok(data.uploadToken, "Must return uploadToken");
    assert.equal(r2Uploaded, true, "R2 upload must occur on approved image");
    assert.ok(r2KeyUploaded.startsWith("uploads/66f000000000000000000001/"), "R2 key must match user id path");

    // Verify upload intent token contents
    const payload = await getUploadIntent(data.uploadToken);
    assert.ok(payload, "Upload intent token must be valid");
    assert.equal(payload.userId, "66f000000000000000000001");
    assert.equal(payload.contentType, "image/jpeg");
    assert.equal(payload.size, validJpegBytes.length);

    console.log("✓ Test 5 Passed: Safe image approved, uploaded to R2, uploadToken generated for checkout.\n");

    googleVisionMod.client.safeSearchDetection = origSafeSearch;
  }

  console.log("--- TEST 6: Retry flow (Rejected image -> Safe image retry) ---");
  {
    // Step 1: User uploads explicit image -> REJECT
    r2Uploaded = false;
    const origSafeSearch = googleVisionMod.client.safeSearchDetection;
    googleVisionMod.client.safeSearchDetection = async () => [
      {
        safeSearchAnnotation: { adult: "LIKELY", racy: "POSSIBLE" },
      },
    ];

    const formData1 = new FormData();
    formData1.append("file", new Blob([validJpegBytes], { type: "image/jpeg" }), "explicit.jpg");
    const res1 = await POST(new NextRequest("http://localhost:3000/api/uploads", {
      method: "POST",
      headers: { cookie: `handle_session=${sessionToken}` },
      body: formData1,
    }));
    assert.equal(res1.status, 422);
    assert.equal(r2Uploaded, false);

    // Step 2: User retries with safe image -> PASS -> R2 -> uploadToken
    googleVisionMod.client.safeSearchDetection = async () => [
      {
        safeSearchAnnotation: { adult: "VERY_UNLIKELY", racy: "UNLIKELY" },
      },
    ];

    const formData2 = new FormData();
    formData2.append("file", new Blob([validJpegBytes], { type: "image/jpeg" }), "safe.jpg");
    const res2 = await POST(new NextRequest("http://localhost:3000/api/uploads", {
      method: "POST",
      headers: { cookie: `handle_session=${sessionToken}` },
      body: formData2,
    }));
    const data2 = await res2.json();
    assert.equal(res2.status, 200);
    assert.equal(r2Uploaded, true);
    assert.ok(data2.uploadToken);

    console.log("✓ Test 6 Passed: Retry flow after rejection succeeds with safe image.\n");

    googleVisionMod.client.safeSearchDetection = origSafeSearch;
  }

  console.log("=================================================");
  console.log(" All /api/uploads integration tests PASS!        ");
  console.log("=================================================");
}

runApiTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
