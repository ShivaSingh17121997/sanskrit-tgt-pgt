import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NEXT_DIST_DIR lets a production build/test run next to a live `next dev` without both writing into .next
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
