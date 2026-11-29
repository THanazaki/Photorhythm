// 投稿一覧（著者・写真をまとめて取得してカードを並べる）

import { PostCard } from "@/components/post-card";
import { getPhotosByIds, getProfilesByIds } from "@/lib/data";
import type { Post } from "@/types/models";

export async function Feed({ posts, emptyMessage }: { posts: Post[]; emptyMessage: string }) {
  if (posts.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 py-16 text-center text-sm text-stone-500">
        {emptyMessage}
      </p>
    );
  }

  const [authors, photos] = await Promise.all([
    getProfilesByIds(posts.map((p) => p.authorId)),
    getPhotosByIds(posts.flatMap((p) => p.photoIds)),
  ]);

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          author={authors.get(post.authorId)!}
          photos={photos.filter((ph) => post.photoIds.includes(ph.id))}
        />
      ))}
    </div>
  );
}
