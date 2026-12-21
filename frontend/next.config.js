/** @type {import('next').NextConfig} **/

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {
    
  },
  compiler: {
    removeConsole: false,
  },
  reactStrictMode: true,
};

module.exports = nextConfig;