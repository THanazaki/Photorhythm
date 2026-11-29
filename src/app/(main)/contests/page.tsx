// コンペ一覧

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getRequestTime } from "@/lib/time";
import { ContestStatusBadge } from "@/components/contest-status-badge";
import { getContestStatus } from "@/lib/contest";
import { getContests } from "@/lib/data";
import { formatDate } from "@/lib/format";
import type { ContestStatus } from "@/types/models";

export const metadata: Metadata = { title: "コンペ" };

/** 一覧の並び順（開催中のものを上に） */
const ORDER: ContestStatus[] = ["entry", "voting", "tallying", "upcoming", "result"];

export default function ContestsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-xl font-bold">写真コンペ</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200/60" />}>
        <ContestList />
      </Suspense>
    </div>
  );
}

async function ContestList() {
  const now = await getRequestTime();
  const contests = (await getContests(now))
    .map((c) => ({ ...c, status: getContestStatus(c, now) }))
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

  return (
    <ul className="space-y-3">
      {contests.map((c) => (
        <li key={c.id}>
          <Link
            href={`/contests/${c.id}`}
            className="block rounded-2xl border border-stone-200 bg-white p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex flex-wrap items-center gap-2">
              <ContestStatusBadge status={c.status} />
              <h2 className="font-bold">{c.title}</h2>
            </div>
            <p className="mt-2 text-sm text-stone-600">{c.description}</p>
            <p className="mt-3 text-xs text-stone-500">
              応募 {formatDate(c.entryStartAt)}〜{formatDate(c.entryEndAt)}　／　投票 {formatDate(c.votingStartAt)}〜
              {formatDate(c.votingEndAt)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
