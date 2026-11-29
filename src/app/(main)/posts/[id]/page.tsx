// 投稿詳細（コメント一覧・コメント投稿フォーム）

import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { PostCard } from "@/components/post-card";
import { RichText } from "@/components/rich-text";
import { getComments, getCurrentUser, getPhotosByIds, getPost, getProfile, getProfilesByIds } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

export default function PostPage({ params }: PageProps<"/posts/[id]">) {
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-stone-200/60" />}>
        <PostDetail params={params} />
      </Suspense>
    </div>
  );
}

async function PostDetail({ params }: Pick<PageProps<"/posts/[id]">, "params">) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  const [author, photos, comments, me] = await Promise.all([
    getProfile(post.authorId),
    getPhotosByIds(post.photoIds),
    getComments(post.id),
    getCurrentUser(),
  ]);
  if (!author) notFound();
  const commenters = await getProfilesByIds(comments.map((c) => c.authorId));

  return (
    <div className="space-y-4">
      <PostCard post={post} author={author} photos={photos} />

      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="mb-3 font-bold">コメント（{comments.length}）</h2>
        <ul className="space-y-4">
          {comments.map((c) => {
            const commenter = commenters.get(c.authorId)!;
            return (
              <li key={c.id} className="flex gap-3">
                <Link href={`/users/${commenter.id}`}>
                  <Avatar profile={commenter} size="sm" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <Link href={`/users/${commenter.id}`} className="font-medium hover:underline">
                      {commenter.name}
                    </Link>
                    <span className="ml-2 text-xs text-stone-500">{formatDateTime(c.createdAt)}</span>
                  </p>
                  <div className="text-sm">
                    <RichText text={c.body} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* TODO: Server Action で post_comments に保存し、@メンション を通知する */}
        <form className="mt-4 flex items-start gap-3 border-t border-stone-100 pt-4">
          <Avatar profile={me} size="sm" />
          <textarea
            name="body"
            rows={2}
            placeholder="コメントを書く（@で社員をメンション）"
            className="min-w-0 flex-1 resize-none rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
          />
          <button type="submit" disabled className="rounded-full bg-rose-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
            送信
          </button>
        </form>
      </section>
    </div>
  );
}
