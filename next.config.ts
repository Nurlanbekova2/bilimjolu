import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    instrumentationHook: true,
  },
  cacheComponents: true,
  // Dev-only "N" indicator: keep it away from the sidebar's logout button (bottom-left)
  devIndicators: {
    position: 'bottom-right',
  },
  partialPrefetching: true,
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
