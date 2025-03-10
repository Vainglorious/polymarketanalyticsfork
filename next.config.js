/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: '/trader/:id',
        destination: '/trader/:id'
      },
      {
        source: '/markets/:id',
        destination: '/markets/:id'
      }
    ];
  },

};

module.exports = nextConfig;
