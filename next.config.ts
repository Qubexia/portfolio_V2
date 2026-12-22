import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The ink engine binds each page once. Strict Mode's double mount restarts the strokes.
  reactStrictMode: false,
  agentRules: false,
  // Uploaded images are served through the site: the API is plain HTTP on an IP, which an HTTPS page may not load from.
  async rewrites() {
    const api = process.env.API_URL?.replace(/\/$/, "");
    return api ? [{ source: "/uploads/:path*", destination: api + "/uploads/:path*" }] : [];
  },
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
