import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The ink engine binds each page once. Strict Mode's double mount restarts the strokes.
  reactStrictMode: false,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
