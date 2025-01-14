/** @type {import('next').NextConfig} */
const nextConfig = {
  // ... other configurations
  async redirects() {
    return [
      {
        source: '/',
        has: [
          {
            type: 'host',
            value: 'www.polymarketanalytics.com'
          }
        ],
        destination: 'https://polymarketanalytics.com',
        permanent: true
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.polymarketanalytics.com'
          }
        ],
        destination: 'https://polymarketanalytics.com/:path*',
        permanent: true
      }
    ];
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
  }
};

module.exports = nextConfig;
