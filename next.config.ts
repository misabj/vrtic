import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for cPanel (Phusion Passenger) hosting.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Uploaded images are pre-generated as WebP variants, so the built-in optimizer is not needed.
  images: { unoptimized: true },
  serverExternalPackages: ["sharp"],
  // Paths are resolved at runtime from DATA_DIR, so the tracer would otherwise copy local data and sources.
  outputFileTracingExcludes: {
    "**": ["./data/**/*", "./seed-images/**/*", "./scripts/**/*", "./src/**/*", "./tests/**/*", "./deploy/**/*", "./.playwright-mcp/**/*", "./README.md", "./AGENTS.md", "./tsconfig.tsbuildinfo"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
