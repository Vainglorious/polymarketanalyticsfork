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
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'polymarket-upload.s3.us-east-2.amazonaws.com',
        pathname: '/**'
      },
      {
        protocol: 'https',
        hostname: 'polymarket.com',
        pathname: '/**'
      },
      {
        protocol: 'https',
        hostname: '*.polymarket.com',
        pathname: '/**'
      }
    ]
  },
  // async headers() {
  //   return [
  //     {
  //       // Reduced caching for favicon files during development/updates
  //       source: '/favicon.ico',
  //       headers: [
  //         {
  //           key: 'Cache-Control',
  //           value: 'public, max-age=31536000, immutable'
  //         }
  //       ]
  //     },
  //     {
  //       // Cache other favicon variants
  //       source: '/(favicon-.*\\.png|apple-touch-icon\\.png)',
  //       headers: [
  //         {
  //           key: 'Cache-Control',
  //           value: 'public, max-age=31536000, immutable'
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
  //           value: 'public, max-age=31536000, immutable'
  //         }
  //       ]
  //     }
  //   ];
  // },
  pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@tanstack/react-query': require.resolve('@tanstack/react-query')
    };
    // Silence MetaMask SDK's optional React Native dependency warning
    config.resolve.fallback = {
      ...config.resolve.fallback,
      '@react-native-async-storage/async-storage': false
    };
    return config;
  }
};

module.exports = withMDX(nextConfig);
