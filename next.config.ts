import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ビルド最適化
  output: 'standalone',

  // 画像最適化を無効化（外部URLのため）
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
