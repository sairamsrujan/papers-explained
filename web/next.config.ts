import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Static export — the whole site is prerendered HTML/CSS/JS.
  // There is no server, no API route, and no LLM call anywhere in this project.
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
