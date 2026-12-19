import type { NextConfig } from "next";

/**
 * Ghiras is a fully static, local-first app.
 * - `output: "export"` produces a static site in `out/` (Cloudflare Pages compatible).
 * - Security headers are applied by the host (see `public/_headers`), because
 *   `headers()` is not supported for static exports.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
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
