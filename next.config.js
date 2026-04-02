/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // output: 'standalone',
  experimental: {
    workerThreads: true
  }
};

module.exports = nextConfig;
