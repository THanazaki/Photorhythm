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
  experimental: {
    serverActions: {
      // コンペ応募の画像アップロード用（暫定）。
      // TODO: Storage 接続後はブラウザから Storage へ直接アップロードする方式にし、この設定は外す
      //       （Vercel などのサーバーレス環境はリクエストサイズに上限があるため）
      bodySizeLimit: "11mb",
    },
  },
  // 開発環境のプロジェクトは Windows ドライブ（9p マウント）上にあり、ファイル変更の通知が届かない。
  // そのため開発サーバーのファイル監視をポーリングにする（next dev のみに影響）
  watchOptions: {
    pollIntervalMs: 1000,
  },
};

export default nextConfig;
