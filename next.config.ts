import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "sonner"],
  },
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  async rewrites() {
    return [
      { source: '/admin', destination: '/admin' },
      { source: '//admin', destination: '/admin' },
      { source: '/about', destination: '/' },
      { source: '/products', destination: '/' },
      { source: '/cart', destination: '/' },
      { source: '/checkout', destination: '/' },
      { source: '/product/:id', destination: '/' },
      { source: '/terms', destination: '/' },
      { source: '/privacy', destination: '/' },
    ]
  },
};

export default nextConfig;
