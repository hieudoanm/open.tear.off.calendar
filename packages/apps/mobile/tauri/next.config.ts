import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
  output: 'export',
  trailingSlash: true,
  transpilePackages: ['@open-tear-off-calendar/calendar'],
  images: { unoptimized: true },
};

export default nextConfig;
