import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
allowedDevOrigins: ['47f9-2401-4900-82b7-ba6a-14c9-be34-7635-a719.ngrok-free.app', '10.180.155.127'],

  images: {
    remotePatterns: [
      // {
      //   protocol: "https",
      //   // hostname: "pub-62200b22b10f42a7b18a970a4b439f14.r2.dev",
      //   hostname: "cdn.photobid.space",
      //   pathname: "/**",
      // },
    ],
  },
};


export default nextConfig;
