/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  distDir: process.env.VERCEL || process.env.NODE_ENV === 'development' ? '.next' : '.next-build',
  images: { unoptimized: true },
};

module.exports = nextConfig;
