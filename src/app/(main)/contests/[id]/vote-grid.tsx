"use client";

// 投票期間中の作品一覧（匿名・得票数非表示）
// 現在は画面上の状態だけを切り替える。DB 接続後は Server Action で contest_votes を更新する
// （上限数・自分の作品への投票禁止は DB 側でも検証する）

import { useState } from "react";
import { PhotoImage } from "@/components/photo-image";
import type { ContestEntry } from "@/types/models";

type Props = {
  entries: ContestEntry[];
  maxVotes: number;
};

export function VoteGrid({ entries, maxVotes }: Props) {
  const [voted, setVoted] = useState<string[]>(entries.filter((e) => e.votedByMe).map((e) => e.id));
  const remaining = maxVotes - voted.length;

  function toggle(id: string) {
    setVoted(voted.includes(id) ? voted.filter((v) => v !== id) : [...voted, id]);
  }

  return (
    <div>
      <p className="mb-3 text-sm">
        残り投票数：<span className="font-bold tabular-nums text-sky-700">{remaining}</span> / {maxVotes}
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {entries.map((entry, i) => {
          const isVoted = voted.includes(entry.id);
          const disabled = entry.isMine || (!isVoted && remaining <= 0);
          return (
            <li key={entry.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
              <PhotoImage photo={entry.photo} className="aspect-square" />
              <div className="flex items-center justify-between gap-2 p-2">
                <span className="text-xs text-stone-500">作品 {i + 1}</span>
                {entry.isMine ? (
                  <span className="text-xs text-stone-500">あなたの作品</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggle(entry.id)}
                    disabled={disabled}
                    aria-pressed={isVoted}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors disabled:opacity-40 ${
                      isVoted ? "bg-sky-600 text-white" : "border border-sky-300 text-sky-700 hover:bg-sky-50"
                    }`}
                  >
                    {isVoted ? "投票済み" : "投票する"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
