/** @type {import('next').NextConfig} **/
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['studio.apollographql.com'],
};

export default nextConfig;
