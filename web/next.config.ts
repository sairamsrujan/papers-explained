import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Static export — the whole site is prerendered HTML/CSS/JS.
  // There is no server, no API route, and no LLM call anywhere in this project.
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
  // The production build is served from a project subpath
  // (https://sairamsrujan.github.io/papers-explained/), so every route and
  // asset is prefixed. Local dev runs under the same prefix.
  basePath: '/papers-explained',
};

export default nextConfig;
