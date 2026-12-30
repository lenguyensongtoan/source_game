/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  distDir: process.env.VERCEL || process.env.NODE_ENV === 'development' ? '.next' : '.next-build',
  images: { unoptimized: true },
  async redirects() {
    return [{ source: '/hat-tiep', destination: '/noi-tiep', permanent: false }];
  },
};

module.exports = nextConfig;
