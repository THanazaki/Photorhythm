// コンペ詳細（ステータスに応じて 応募 / 投票 / 結果 を切り替えて表示）

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getRequestTime } from "@/lib/time";
import { Avatar } from "@/components/avatar";
import { ContestStatusBadge } from "@/components/contest-status-badge";
import { PhotoImage } from "@/components/photo-image";
import { getContestStatus } from "@/lib/contest";
import { getContest, getContestEntries } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import type { Contest, ContestEntry, ContestStatus } from "@/types/models";
import { VoteGrid } from "./vote-grid";

export default function ContestPage({ params }: PageProps<"/contests/[id]">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-stone-200/60" />}>
        <ContestDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ContestDetail({ params }: Pick<PageProps<"/contests/[id]">, "params">) {
  const now = await getRequestTime();
  const { id } = await params;
  const contest = await getContest(id, now);
  if (!contest) notFound();

  const status = getContestStatus(contest, now);
  const entries = await getContestEntries(contest, now);

  return (
    <div className="space-y-6">
      <Link href="/contests" className="inline-block text-sm text-stone-500 hover:text-stone-800">
        ← コンペ一覧
      </Link>

      <header className="rounded-2xl border border-stone-200 bg-white p-5">
        <ContestStatusBadge status={status} />
        <h1 className="mt-2 text-2xl font-bold">{contest.title}</h1>
        <p className="mt-1 text-sm text-stone-500">主催：{contest.organizer}</p>
        <p className="mt-3 whitespace-pre-wrap text-stone-700">{contest.description}</p>
        {contest.prize && (
          <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3">
            <p className="text-xs font-medium text-amber-800">🎁 受賞者の特典</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-amber-900">{contest.prize}</p>
          </div>
        )}
        <Schedule contest={contest} status={status} />
        <p className="mt-3 text-xs text-stone-500">
          応募上限 {contest.maxEntriesPerUser} 作品／人　・　投票上限 {contest.maxVotesPerUser} 票／人
        </p>
      </header>

      <section>
        {status === "upcoming" && <Notice>応募受付は {formatDateTime(contest.entryStartAt)} から始まります。</Notice>}
        {status === "entry" && <EntrySection contest={contest} entries={entries} />}
        {status === "voting" && (
          <>
            <h2 className="mb-1 font-bold">投票受付中</h2>
            <p className="mb-4 text-sm text-stone-500">結果発表まで投稿者と得票数は非公開です。</p>
            <VoteGrid entries={entries} maxVotes={contest.maxVotesPerUser} />
          </>
        )}
        {status === "tallying" && <Notice>投票は締め切られました。結果発表をお待ちください。</Notice>}
        {status === "result" && <ResultSection entries={entries} />}
      </section>
    </div>
  );
}

function Schedule({ contest, status }: { contest: Contest; status: ContestStatus }) {
  const rows = [
    { label: "応募期間", from: contest.entryStartAt, to: contest.entryEndAt, active: status === "entry" },
    { label: "投票期間", from: contest.votingStartAt, to: contest.votingEndAt, active: status === "voting" },
  ];
  return (
    <dl className="mt-4 grid gap-2 sm:grid-cols-2">
      {rows.map((r) => (
        <div
          key={r.label}
          className={`rounded-xl px-3 py-2 text-sm ${r.active ? "bg-rose-50 ring-1 ring-rose-200" : "bg-stone-50"}`}
        >
          <dt className="text-xs text-stone-500">{r.label}</dt>
          <dd>
            {formatDateTime(r.from)} 〜 {formatDateTime(r.to)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function EntrySection({ contest, entries }: { contest: Contest; entries: ContestEntry[] }) {
  const mine = entries.filter((e) => e.isMine);
  const remaining = contest.maxEntriesPerUser - mine.length;
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5">
      <h2 className="font-bold">応募受付中</h2>
      <p className="mt-1 text-sm text-stone-600">
        現在の応募数 <span className="font-bold">{entries.length}</span> 作品・締切 {formatDateTime(contest.entryEndAt)}
      </p>

      <h3 className="mt-5 text-sm font-medium">あなたの応募（{mine.length}/{contest.maxEntriesPerUser}）</h3>
      {mine.length > 0 ? (
        <ul className="mt-2 grid grid-cols-3 gap-2">
          {mine.map((e) => (
            <li key={e.id}>
              <PhotoImage photo={e.photo} className="aspect-square rounded-lg" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-stone-500">まだ応募していません</p>
      )}

      {/* TODO: 写真選択 / 新規アップロードのダイアログを開き、Server Action で contest_entries に登録する */}
      <button
        type="button"
        disabled={remaining <= 0}
        className="mt-5 w-full rounded-full bg-emerald-600 py-2.5 font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        {remaining > 0 ? "作品を応募する" : "応募上限に達しました"}
      </button>
    </div>
  );
}

function ResultSection({ entries }: { entries: ContestEntry[] }) {
  const MEDAL = ["🥇", "🥈", "🥉"];
  return (
    <>
      <h2 className="mb-4 font-bold">結果発表</h2>
      <ol className="space-y-3">
        {entries.map((e) => (
          <li key={e.id} className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-3">
            <span className="w-10 text-center text-2xl font-bold tabular-nums text-stone-700">
              {MEDAL[e.rank! - 1] ?? e.rank}
            </span>
            <PhotoImage photo={e.photo} className="size-20 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{e.photo.caption}</p>
              {e.author && (
                <Link href={`/users/${e.author.id}`} className="mt-1 flex items-center gap-2 text-sm text-stone-600 hover:underline">
                  <Avatar profile={e.author} size="sm" />
                  {e.author.name}（{e.author.department.name}）
                </Link>
              )}
            </div>
            <span className="shrink-0 text-sm">
              <span className="text-lg font-bold tabular-nums">{e.votes}</span> 票
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-stone-300 py-12 text-center text-sm text-stone-500">{children}</p>;
}
