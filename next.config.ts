import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The ink engine binds each page once. Strict Mode's double mount restarts the strokes.
  reactStrictMode: false,
  agentRules: false,
  // Each build reads the content anew instead of from the cache of the build before it (lib/content.ts).
  env: { BUILT_AT: String(Date.now()) },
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
  },
};

export default nextConfig;
