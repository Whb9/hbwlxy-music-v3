/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverRuntimeConfig: {
    dataDir: './data',
  },
};

module.exports = nextConfig;
