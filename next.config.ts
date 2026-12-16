import type { NextConfig } from "next";

// Static export: the whole site is prerendered to /out and can be hosted anywhere.
// cacheComponents / partialPrefetching are not supported with `output: "export"`.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
