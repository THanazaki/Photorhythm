// 写真詳細（開いたときに閲覧数を記録する想定）

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getRequestTime } from "@/lib/time";
import { Avatar } from "@/components/avatar";
import { PhotoImage } from "@/components/photo-image";
import { getAlbums, getPhoto, getProfile } from "@/lib/data";
import { USAGE_LABEL, VISIBILITY_LABEL } from "@/lib/format";

export default function PhotoPage({ params }: PageProps<"/photos/[id]">) {
  return (
    <Suspense fallback={<div className="aspect-[4/3] animate-pulse rounded-2xl bg-stone-200/60" />}>
      <PhotoDetail params={params} />
    </Suspense>
  );
}

async function PhotoDetail({ params }: Pick<PageProps<"/photos/[id]">, "params">) {
  const now = await getRequestTime();
  const { id } = await params;
  const photo = await getPhoto(id, now);
  if (!photo) notFound();

  // TODO: DB 接続後、ここで photo_views に記録する（同一ユーザー・同一写真は JST で1日1回）
  const [owner, albums] = await Promise.all([getProfile(photo.ownerId), getAlbums()]);
  const photoAlbums = albums.filter((a) => photo.albumIds.includes(a.id));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <PhotoImage photo={photo} className="aspect-[4/3] w-full rounded-2xl" />

      <aside className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5">
        <div>
          <h1 className="text-lg font-bold">{photo.caption}</h1>
          <p className="mt-1 text-sm text-stone-500">👁 {photo.views} 回閲覧</p>
        </div>

        {owner && (
          <Link href={`/users/${owner.id}`} className="flex items-center gap-3 rounded-xl p-2 -m-2 hover:bg-stone-50">
            <Avatar profile={owner} />
            <div>
              <p className="font-medium">{owner.name}</p>
              <p className="text-xs text-stone-500">{owner.department.name}</p>
            </div>
          </Link>
        )}

        <dl className="grid grid-cols-[6rem_1fr] gap-y-2 text-sm">
          <dt className="text-stone-500">撮影日</dt>
          <dd>{photo.takenOn ?? "不明"}</dd>
          <dt className="text-stone-500">公開範囲</dt>
          <dd>{VISIBILITY_LABEL[photo.visibility]}</dd>
          <dt className="text-stone-500">利用区分</dt>
          <dd>{USAGE_LABEL[photo.usage]}</dd>
          <dt className="text-stone-500">アルバム</dt>
          <dd className="flex flex-wrap gap-1">
            {photoAlbums.length === 0
              ? "—"
              : photoAlbums.map((a) => (
                  <Link key={a.id} href={`/library?album=${a.id}`} className="text-rose-600 hover:underline">
                    {a.name}
                  </Link>
                ))}
          </dd>
        </dl>

        {photo.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {photo.tags.map((tag) => (
              <Link
                key={tag}
                href={`/library?tag=${encodeURIComponent(tag)}`}
                className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-200"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {photo.postId && (
          <Link
            href={`/posts/${photo.postId}`}
            className="block rounded-full border border-stone-300 py-2 text-center text-sm hover:bg-stone-50"
          >
            投稿を見る
          </Link>
        )}
      </aside>
    </div>
  );
}
