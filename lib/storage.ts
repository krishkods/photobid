import { S3Client } from "@aws-sdk/client-s3";

export function getStorageConfig() {
  const bucket = process.env.R2_BUCKET;
  const endpoint = process.env.R2_ENDPOINT;
  const publicBaseUrl = process.env.R2_PUBLIC_URL;
  if (!bucket || !endpoint || !publicBaseUrl) {
    throw new Error("R2_BUCKET, R2_ENDPOINT, and R2_PUBLIC_URL must be configured.");
  }
  const normalizedEndpoint = endpoint.replace(/\/$/, "");
  if (new URL(normalizedEndpoint).pathname !== "/") {
    throw new Error("R2_ENDPOINT must be the account endpoint without the bucket path.");
  }
  return { bucket, endpoint: normalizedEndpoint, publicBaseUrl: publicBaseUrl.replace(/\/$/, "") };
}

export function createStorageClient() {
  const { endpoint } = getStorageConfig();
  return new S3Client({
    region: "auto",
    endpoint,
    forcePathStyle: true,
    credentials: process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY
      ? { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY }
      : undefined,
  });
}
