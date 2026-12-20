import type { NextConfig } from 'next';

const NODE_ENV = process.env.NODE_ENV ?? 'development';
const BASE_PATH = '/open.tear.off.calendar';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },
  output: 'export',
  transpilePackages: ['@open-tear-off-calendar/calendar'],
  trailingSlash: true,
  basePath: NODE_ENV === 'production' ? BASE_PATH : '',
  assetPrefix: NODE_ENV === 'production' ? BASE_PATH : '',
  images: { unoptimized: true },
};

export default nextConfig;
