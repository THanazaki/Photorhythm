"use client";

// 絵文字リアクションのボタン列
// 現在は画面上の状態だけを切り替える。DB 接続後は Server Action で post_reactions を更新する

import { useState } from "react";
import { REACTION_EMOJIS, type ReactionEmoji } from "@/types/models";

type Props = {
  initialCounts: Partial<Record<ReactionEmoji, number>>;
  initialMine: ReactionEmoji[];
};

export function ReactionBar({ initialCounts, initialMine }: Props) {
  const [counts, setCounts] = useState(initialCounts);
  const [mine, setMine] = useState<ReactionEmoji[]>(initialMine);

  function toggle(emoji: ReactionEmoji) {
    const reacted = mine.includes(emoji);
    setMine(reacted ? mine.filter((e) => e !== emoji) : [...mine, emoji]);
    setCounts({ ...counts, [emoji]: (counts[emoji] ?? 0) + (reacted ? -1 : 1) });
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {REACTION_EMOJIS.map((emoji) => {
        const count = counts[emoji] ?? 0;
        const active = mine.includes(emoji);
        return (
          <button
            key={emoji}
            type="button"
            onClick={() => toggle(emoji)}
            aria-pressed={active}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm transition-colors ${
              active
                ? "border-rose-300 bg-rose-50 text-rose-700"
                : "border-stone-200 text-stone-600 hover:bg-stone-50"
            }`}
          >
            <span>{emoji}</span>
            {count > 0 && <span className="text-xs tabular-nums">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}
