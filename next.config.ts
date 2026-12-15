import type { NextConfig } from "next";

// Static export for GitHub Pages. The site is served from /<repo>,
// so CI sets PAGES_BASE_PATH (e.g. "/jastip"); locally it is empty.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  // cacheComponents and partialPrefetching are not supported with output: "export".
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
