import nextEnv from "@next/env";
import vision from "@google-cloud/vision";
import { formatPrivateKey } from "./test-key-clean.mjs";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(".");

const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID?.trim();
const clientEmail = process.env.GOOGLE_CLOUD_CLIENT_EMAIL?.trim();
const privateKey = formatPrivateKey(process.env.GOOGLE_CLOUD_PRIVATE_KEY);

console.log("ProjectId:", projectId);
console.log("ClientEmail:", clientEmail);
console.log("PrivateKey parsed:", Boolean(privateKey));

const client = new vision.ImageAnnotatorClient({
  projectId,
  credentials: {
    client_email: clientEmail,
    private_key: privateKey,
  },
});

// 1x1 transparent GIF or minimal JPEG
const dummyImage = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
  0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0xff, 0xd9
]);

try {
  console.log("Calling Google Cloud Vision SafeSearch detection...");
  const [result] = await client.safeSearchDetection({
    image: {
      content: dummyImage,
    },
  });
  console.log("SafeSearch Result:", result?.safeSearchAnnotation);
  console.log("GOOGLE CLOUD VISION API CALL SUCCEEDED! 🎉");
} catch (error) {
  console.error("Google Vision API error:", error);
}
