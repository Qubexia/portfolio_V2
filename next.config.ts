import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The engine owns the page after it starts, and starts once. Strict Mode would mount it twice.
  reactStrictMode: false,
  agentRules: false,
  // Each build reads the content anew instead of from the cache of the build before it (lib/content.ts).
  env: { BUILT_AT: String(Date.now()) },
  // Pictures are served at the size they are shown (see src in lib/site/parts.ts), in the smallest format the browser reads.
  images: { deviceSizes: [750, 1080], imageSizes: [420], qualities: [75], formats: ["image/webp"], minimumCacheTTL: 2678400 },
  // Uploaded images are served through the site: the API is plain HTTP on an IP, which an HTTPS page may not load from.
  async rewrites() {
    const api = process.env.API_URL?.replace(/\/$/, "");
    return api ? [{ source: "/uploads/:path*", destination: api + "/uploads/:path*" }] : [];
  },
  // Only the dashboard may show the preview page inside itself.
  async headers() {
    const dashboard = process.env.DASHBOARD_URL;
    return dashboard ? [{ source: "/preview", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors " + new URL(dashboard).origin }] }] : [];
  },
  experimental: {
    agentUpgrade: false,
    // Two root layouts, one per language, leave the missing page without one (app/global-not-found.tsx).
    globalNotFound: true,
  },
};

export default nextConfig;
