import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow an isolated production check while next dev keeps using .next.
  distDir: process.env.MENTOREYE_BUILD_DIR ?? ".next",
  // Image variants are generated once at build time, never per visitor on Vercel.
  images: { unoptimized: true },
  async headers() {
    return [{
      source: "/mentor-assets/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }];
  },
};

export default nextConfig;
