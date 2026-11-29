// プロフィール（投稿一覧・獲得リアクション数・フォロー）

import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { Feed } from "@/components/feed";
import { getCurrentUser, getPostsByUser, getProfile, getUserStats } from "@/lib/data";
import { FollowButton } from "./follow-button";

export default function UserPage({ params }: PageProps<"/users/[id]">) {
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200/60" />}>
        <UserProfile params={params} />
      </Suspense>
    </div>
  );
}

async function UserProfile({ params }: Pick<PageProps<"/users/[id]">, "params">) {
  const { id } = await params;
  const [profile, me] = await Promise.all([getProfile(id), getCurrentUser()]);
  if (!profile) notFound();
  const [stats, posts] = await Promise.all([getUserStats(id), getPostsByUser(id)]);
  const isMe = profile.id === me.id;

  const statItems = [
    { label: "投稿", value: stats.postCount },
    { label: "獲得リアクション", value: stats.reactionTotal },
    { label: "フォロー", value: stats.followingCount },
    { label: "フォロワー", value: stats.followerCount },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar profile={profile} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold">{profile.name}</h1>
            <p className="text-sm text-stone-500">
              {profile.department.name}
              {profile.role === "admin" && (
                <span className="ml-2 rounded bg-stone-900 px-1.5 py-0.5 text-[10px] text-white">管理者</span>
              )}
            </p>
          </div>
          {isMe ? (
            // TODO: プロフィール編集画面を作成する
            <button type="button" className="rounded-full border border-stone-300 px-5 py-2 text-sm hover:bg-stone-50">
              プロフィールを編集
            </button>
          ) : (
            <FollowButton initialFollowing={stats.isFollowedByMe} />
          )}
        </div>
        {profile.bio && <p className="mt-4 text-sm leading-relaxed text-stone-700">{profile.bio}</p>}
        <dl className="mt-4 grid grid-cols-4 gap-2 text-center">
          {statItems.map((s) => (
            <div key={s.label} className="flex flex-col-reverse rounded-xl bg-stone-50 py-2">
              <dt className="text-[11px] text-stone-500">{s.label}</dt>
              <dd className="text-lg font-bold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="mb-3 font-bold">投稿</h2>
        <Feed posts={posts} emptyMessage="まだ投稿がありません" />
      </section>
    </div>
  );
}
