import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

// §14: 301s from old canmerge.net URLs.
const legacy: [string, string][] = [
  ["/home", "/"],
  ["/permanent-visa", "/pr"],
  ["/temporary-visa", "/work"],
  ["/family-visa", "/family"],
  ["/student-visa", "/study"],
  ["/bussiness-visa", "/employers"],
  ["/applicationform", "/check"],
];

const nextConfig: NextConfig = {
  // Placeholder stock photos (lib/data/fixtures/stockImages.ts) until CanMerge supplies real ones.
  images: {
    unoptimized: process.env.NODE_ENV === "development",
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async redirects() {
    return legacy.map(([source, destination]) => ({ source, destination, statusCode: 301 }));
  },
};

// Keep `turbopack.rules` (Tailwind) and `redirects` when editing: both were lost once before.
export default withPayload(nextConfig);
