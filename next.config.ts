import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 開発環境のプロジェクトは Windows ドライブ（9p マウント）上にあり、ファイル変更の通知が届かない。
  // そのため開発サーバーのファイル監視をポーリングにする（next dev のみに影響）
  watchOptions: {
    pollIntervalMs: 1000,
  },
};

export default nextConfig;
