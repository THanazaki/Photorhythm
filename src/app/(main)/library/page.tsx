// 写真ライブラリ（全写真のグリッド一覧と絞り込み検索）

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getRequestTime } from "@/lib/time";
import { PhotoImage } from "@/components/photo-image";
import { getAlbums, getAllTags, searchPhotos, type PhotoFilters } from "@/lib/data";
import { USAGE_LABEL, VISIBILITY_LABEL } from "@/lib/format";
import type { UsageType, Visibility } from "@/types/models";

export const metadata: Metadata = { title: "ライブラリ" };

type SearchParams = PageProps<"/library">["searchParams"];

export default function LibraryPage({ searchParams }: PageProps<"/library">) {
  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">写真ライブラリ</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200/60" />}>
        <Library searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

/** クエリ文字列から検索条件を取り出す（不正な値は無視する） */
function parseFilters(sp: Record<string, string | string[] | undefined>): PhotoFilters {
  const str = (key: string) => (typeof sp[key] === "string" && sp[key] ? (sp[key] as string) : undefined);
  const visibility = str("visibility");
  const usage = str("usage");
  return {
    q: str("q"),
    visibility: visibility && visibility in VISIBILITY_LABEL ? (visibility as Visibility) : undefined,
    usage: usage && usage in USAGE_LABEL ? (usage as UsageType) : undefined,
    album: str("album"),
    tag: str("tag"),
    from: str("from"),
    to: str("to"),
  };
}

async function Library({ searchParams }: { searchParams: SearchParams }) {
  const now = await getRequestTime();
  const filters = parseFilters(await searchParams);
  const [photos, albums, tags] = await Promise.all([
    searchPhotos(filters, now),
    getAlbums(),
    getAllTags(),
  ]);
  const hasFilter = Object.values(filters).some(Boolean);

  return (
    <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
      {/* 絞り込みフォーム（GET 送信でクエリ文字列に反映） */}
      <form action="/library" className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 md:sticky md:top-20 md:self-start">
        <Field label="キーワード">
          <input name="q" defaultValue={filters.q} placeholder="キャプション・本文" className={inputClass} />
        </Field>
        <Field label="公開範囲">
          <select name="visibility" defaultValue={filters.visibility ?? ""} className={inputClass}>
            <option value="">すべて</option>
            {Object.entries(VISIBILITY_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </Field>
        <Field label="利用区分">
          <select name="usage" defaultValue={filters.usage ?? ""} className={inputClass}>
            <option value="">すべて</option>
            {Object.entries(USAGE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </Field>
        <Field label="アルバム">
          <select name="album" defaultValue={filters.album ?? ""} className={inputClass}>
            <option value="">すべて</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </Field>
        <Field label="ハッシュタグ">
          <select name="tag" defaultValue={filters.tag ?? ""} className={inputClass}>
            <option value="">すべて</option>
            {tags.map((t) => (
              <option key={t} value={t}>#{t}</option>
            ))}
          </select>
        </Field>
        <Field label="撮影日">
          <div className="flex items-center gap-1">
            <input type="date" name="from" defaultValue={filters.from} aria-label="撮影日（開始）" className={inputClass} />
            <span className="text-stone-400">〜</span>
            <input type="date" name="to" defaultValue={filters.to} aria-label="撮影日（終了）" className={inputClass} />
          </div>
        </Field>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-full bg-stone-900 py-2 text-sm font-medium text-white hover:bg-stone-700">
            検索
          </button>
          {hasFilter && (
            <Link href="/library" className="rounded-full border border-stone-300 px-4 py-2 text-sm text-stone-600 hover:bg-stone-50">
              クリア
            </Link>
          )}
        </div>
      </form>

      <section>
        <p className="mb-3 text-sm text-stone-500">{photos.length} 件</p>
        {photos.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 py-16 text-center text-sm text-stone-500">
            条件に一致する写真はありません
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <li key={photo.id}>
                <Link href={`/photos/${photo.id}`} className="group block overflow-hidden rounded-xl">
                  <PhotoImage photo={photo} showCaption className="aspect-square transition-transform group-hover:scale-105" />
                </Link>
                <div className="mt-1 flex gap-1 text-[11px]">
                  <Badge>{VISIBILITY_LABEL[photo.visibility]}</Badge>
                  {photo.usage === "pr" && <Badge tone="rose">{USAGE_LABEL.pr}</Badge>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

const inputClass =
  "w-full min-w-0 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-stone-600">{label}</span>
      {children}
    </label>
  );
}

function Badge({ children, tone = "stone" }: { children: React.ReactNode; tone?: "stone" | "rose" }) {
  const cls = tone === "rose" ? "bg-rose-50 text-rose-700" : "bg-stone-100 text-stone-600";
  return <span className={`rounded px-1.5 py-0.5 ${cls}`}>{children}</span>;
}
