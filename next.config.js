const withMDX = require('@next/mdx')({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [],
    rehypePlugins: []
  }
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true
  },
  // async headers() {
  //   return [
  //     {
  //       // Reduced caching for favicon files during development/updates
  //       source: '/favicon.ico',
  //       headers: [
  //         {
  //           key: 'Cache-Control',
  //           value: 'public, max-age=300, no-cache'
  //         }
  //       ]
  //     },
  //     {
  //       // Cache other favicon variants
  //       source: '/(favicon-.*\\.png|apple-touch-icon\\.png)',
  //       headers: [
  //         {
  //           key: 'Cache-Control',
  //           value: 'public, max-age=300, no-cache'
  //         }
  //       ]
  //     },
  //     {
  //       // Cache polymarket analytics assets (temporarily reduced for logo update)
  //       source:
  //         '/(polymarketanalytics\\.svg|polymarket-icon\\.png|twitter\\.svg)',
  //       headers: [
  //         {
  //           key: 'Cache-Control',
  //           value: 'public, max-age=300, no-cache'
  //         }
  //       ]
  //     }
  //   ];
  // },
  pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx']
};

module.exports = withMDX(nextConfig);
