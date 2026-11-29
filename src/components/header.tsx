// アプリ共通ヘッダー（ロゴ・ナビ・投稿ボタン・通知ベル・アカウント）

import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { HeaderNav } from "@/components/nav-links";
import { getCurrentUser, getUnreadNotificationCount } from "@/lib/data";

export function Header() {
  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-stone-900">
          Photo<span className="text-rose-600">rhythm</span>
        </Link>

        <Suspense fallback={<div className="hidden md:block" />}>
          <HeaderNav />
        </Suspense>

        <div className="flex items-center gap-2">
          <Link
            href="/posts/new"
            className="hidden rounded-full bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 md:inline-block"
          >
            投稿する
          </Link>
          <Suspense fallback={<BellIcon count={0} />}>
            <NotificationBell />
          </Suspense>
          <Suspense fallback={<span className="size-8 rounded-full bg-stone-200" />}>
            <AccountLink />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function NotificationBell() {
  const count = await getUnreadNotificationCount();
  return <BellIcon count={count} />;
}

function BellIcon({ count }: { count: number }) {
  return (
    <Link
      href="/notifications"
      aria-label={count > 0 ? `通知（未読 ${count} 件）` : "通知"}
      className="relative inline-flex size-10 items-center justify-center rounded-full text-xl hover:bg-stone-100"
    >
      🔔
      {count > 0 && (
        <span className="absolute right-1 top-1 inline-flex min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-4 text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

async function AccountLink() {
  const me = await getCurrentUser();
  return (
    <Link href={`/users/${me.id}`} aria-label="マイページ">
      <Avatar profile={me} size="sm" />
    </Link>
  );
}
