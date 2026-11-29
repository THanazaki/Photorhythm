// タイムラインの投稿カード

import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { PhotoImage } from "@/components/photo-image";
import { ReactionBar } from "@/components/reaction-bar";
import { RichText } from "@/components/rich-text";
import { formatDateTime } from "@/lib/format";
import type { Photo, Post, Profile } from "@/types/models";

type Props = {
  post: Post;
  author: Profile;
  photos: Photo[];
};

/** 枚数に応じた写真グリッドのレイアウト */
function gridClass(count: number) {
  if (count === 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-2";
  return "grid-cols-2 [&>*:first-child]:row-span-2";
}

export function PostCard({ post, author, photos }: Props) {
  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="flex items-center gap-3 p-4">
        <Link href={`/users/${author.id}`}>
          <Avatar profile={author} />
        </Link>
        <div className="min-w-0">
          <Link href={`/users/${author.id}`} className="font-medium text-stone-900 hover:underline">
            {author.name}
          </Link>
          <p className="text-xs text-stone-500">
            {author.department.name}・{formatDateTime(post.createdAt)}
          </p>
        </div>
      </div>

      <div className="px-4 pb-3">
        <RichText text={post.body} />
      </div>

      {photos.length > 0 && (
        <div className={`grid gap-0.5 ${gridClass(photos.length)}`}>
          {photos.slice(0, 3).map((photo) => (
            <Link key={photo.id} href={`/photos/${photo.id}`} className="block">
              <PhotoImage
                photo={photo}
                className={`h-full w-full ${photos.length === 1 ? "aspect-[4/3]" : "aspect-square"}`}
              />
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <ReactionBar initialCounts={post.reactions} initialMine={post.myReactions} />
        <Link href={`/posts/${post.id}`} className="text-sm text-stone-500 hover:text-stone-800">
          💬 コメント {post.commentCount}
        </Link>
      </div>
    </article>
  );
}
