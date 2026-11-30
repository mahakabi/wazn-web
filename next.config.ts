import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // This folder is the project root, even if a lockfile exists higher up (e.g. in the user folder).
  turbopack: { root: process.cwd() },
  experimental: {
    serverActions: {
      // Sharing a demo through a public tunnel: the browser's origin is the tunnel's host.
      allowedOrigins: (process.env.PUBLIC_HOSTS ?? '*.trycloudflare.com')
        .split(',')
        .map((host) => host.trim())
        .filter((host) => host.length > 0),
      // Admin AI intake accepts a screenshot (≤ 5 MB) through a server action.
      bodySizeLimit: '6mb',
    },
  },
  // Gym media (covers, logos, reels) is served by the API; the browser only ever talks to this
  // site, so a shared public link needs nothing but the web server exposed.
  async rewrites() {
    return [
      { source: '/media/:path*', destination: `${API_URL}/media/:path*` },
    ];
  },
};

export default nextConfig;
