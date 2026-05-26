/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow reading from the data directory
  serverRuntimeConfig: {
    dataDir: './data',
  },
  // Increase body size for file uploads
  api: {
    bodyParser: {
      sizeLimit: '50mb',
    },
  },
};

module.exports = nextConfig;
