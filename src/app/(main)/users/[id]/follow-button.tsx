"use client";

// フォロー / フォロー解除ボタン
// 現在は画面上の状態だけを切り替える。DB 接続後は Server Action で follows を更新する

import { useState } from "react";

export function FollowButton({ initialFollowing }: { initialFollowing: boolean }) {
  const [following, setFollowing] = useState(initialFollowing);
  return (
    <button
      type="button"
      onClick={() => setFollowing(!following)}
      aria-pressed={following}
      className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
        following
          ? "border border-stone-300 text-stone-700 hover:bg-stone-50"
          : "bg-rose-600 text-white hover:bg-rose-700"
      }`}
    >
      {following ? "フォロー中" : "フォローする"}
    </button>
  );
}
