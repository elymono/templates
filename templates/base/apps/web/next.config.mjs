/** @type {import('next').NextConfig} */
const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:3000'

const nextConfig = {
  output: 'standalone',
  transpilePackages: ['@stack/ui'],
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${API_INTERNAL_URL}/api/:path*` },
    ]
  },
}

export default nextConfig
