import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // @react-pdf/renderer runs in Node.js — must not be bundled for the client
  serverExternalPackages: ['@react-pdf/renderer'],

  experimental: {
    // typedRoutes: true, // enable when all routes are typed
  },
}

export default nextConfig
