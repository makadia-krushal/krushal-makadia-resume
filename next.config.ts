import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root (a stray lockfile in the home folder confuses detection).
  turbopack: { root: process.cwd() },
  // Hide the floating "N" dev-tools badge in `next dev` (never shown in production).
  devIndicators: false,
  // Inline the (small) stylesheet into the HTML, so no CSS file blocks the first paint.
  experimental: { inlineCss: true },
  images: {
    // Temporary imagery is served from Unsplash. Remove this host once
    // every entry in content/assets.ts points at a local /public file.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    formats: ["image/avif", "image/webp"],
  },
  // Baseline security headers for every route (honoured by Netlify's Next.js runtime).
  // No Content-Security-Policy yet: the layout relies on a small inline script
  // that sets the motion mode before first paint.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
