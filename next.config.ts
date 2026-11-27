
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      config.watchOptions = {
        ignored: ['**/node_modules/**', '**/.next/**', '/data/data/**', '/data/**', '/**'],
        followSymlinks: false,
        poll: 1000, // Fallback polling to keep tracking secure inside project root
      };
    }
    return config;
  },
};

export default nextConfig;

