// タイムライン（全社新着 / フォロー中 / 人気順）

import Link from "next/link";
import { Suspense } from "react";
import { Feed } from "@/components/feed";
import { getTimeline, type TimelineTab } from "@/lib/data";

const TABS: { key: TimelineTab; label: string }[] = [
  { key: "latest", label: "全社新着" },
  { key: "following", label: "フォロー中" },
  { key: "popular", label: "人気順" },
];

function parseTab(value: string | string[] | undefined): TimelineTab {
  return TABS.some((t) => t.key === value) ? (value as TimelineTab) : "latest";
}

export default function TimelinePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="sr-only">タイムライン</h1>
      <Suspense fallback={<TimelineSkeleton />}>
        <Timeline searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Timeline({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const tab = parseTab((await searchParams).tab);
  const posts = await getTimeline(tab);

  return (
    <>
      <div role="tablist" className="mb-4 flex gap-1 rounded-full bg-stone-200/70 p-1">
        {TABS.map((t) => (
          <Link
            key={t.key}
            role="tab"
            aria-selected={t.key === tab}
            href={t.key === "latest" ? "/" : `/?tab=${t.key}`}
            className={`flex-1 rounded-full py-2 text-center text-sm font-medium transition-colors ${
              t.key === tab ? "bg-white text-stone-900 shadow-sm" : "text-stone-600 hover:text-stone-900"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      <Feed
        posts={posts}
        emptyMessage={
          tab === "following" ? "フォロー中のユーザーの投稿はまだありません" : "投稿はまだありません"
        }
      />
    </>
  );
}

function TimelineSkeleton() {
  return (
    <div className="space-y-4" aria-busy>
      <div className="h-11 rounded-full bg-stone-200/70" />
      {[0, 1].map((i) => (
        <div key={i} className="h-96 animate-pulse rounded-2xl bg-stone-200/60" />
      ))}
    </div>
  );
}
