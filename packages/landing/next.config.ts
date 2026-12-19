import type { NextConfig } from 'next';

const NODE_ENV = process.env.NODE_ENV ?? 'development';
const BASE_PATH = '/open.tear.off.calendar';
const IS_TAURI_BUILD = process.env.TAURI_BUILD === '1';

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
  basePath: NODE_ENV === 'production' && !IS_TAURI_BUILD ? BASE_PATH : '',
  assetPrefix: NODE_ENV === 'production' && !IS_TAURI_BUILD ? BASE_PATH : '',
  images: { unoptimized: true },
};

export default nextConfig;
