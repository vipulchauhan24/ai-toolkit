import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the check's own dev server builds in its own folder, so it can run while `pnpm dev` is open
  distDir: process.env.LAB_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  // the lab imports ../shared/kit directly, so the repository is the project root, not lab/
  turbopack: { root: path.join(__dirname, "..") },
};

export default nextConfig;
