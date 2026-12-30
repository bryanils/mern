import type { NextConfig } from 'next';
import ports from '../../ports.json';

// Shows the Toolshed app at /toolshed, so one address covers everything.
const config: NextConfig = {
  async rewrites() {
    return [
      { source: '/toolshed', destination: `http://localhost:${ports.shopPage}/toolshed/` },
      { source: '/toolshed/:path*', destination: `http://localhost:${ports.shopPage}/toolshed/:path*` },
      { source: '/api/:path*', destination: `http://127.0.0.1:${ports.shopApi}/api/:path*` },
    ];
  },
};

export default config;
