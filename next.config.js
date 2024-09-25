/** @type {import('next').NextConfig} */
const nextConfig = {
  // ... other configurations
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
  }
};

module.exports = nextConfig;
