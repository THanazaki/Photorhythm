// リクエスト時刻の取得
// Cache Components ではプリレンダー中に現在時刻を読めないため、connection() でリクエスト時の処理に回してから取得する

import { connection } from "next/server";

/** 現在時刻（ミリ秒）。必ず <Suspense> 内のコンポーネントから呼ぶこと */
export async function getRequestTime(): Promise<number> {
  await connection();
  return Date.now();
}
