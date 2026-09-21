import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */


  images: {
    remotePatterns: [
      {
        protocol: "https",
        // hostname: "pub-62200b22b10f42a7b18a970a4b439f14.r2.dev",
        hostname: "cdn.photobid.space",
        pathname: "/**",
      },
    ],
  },
};


export default nextConfig;
