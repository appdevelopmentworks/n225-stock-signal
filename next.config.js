/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 実験的な機能
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
  // 環境変数
  env: {
    NEXT_PUBLIC_APP_NAME: 'N225 Option Signal',
  },
}

module.exports = nextConfig
