// 通知一覧（未読を強調表示）

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getNotifications } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import type { NotificationType } from "@/types/models";

export const metadata: Metadata = { title: "通知" };

const ICON: Record<NotificationType, string> = {
  reaction: "❤️",
  comment: "💬",
  mention: "＠",
  follow: "👤",
  contest: "🏆",
};

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">通知</h1>
        {/* TODO: Server Action で notifications の既読フラグを一括更新する */}
        <button type="button" className="text-sm text-stone-500 hover:text-stone-800">
          すべて既読にする
        </button>
      </div>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200/60" />}>
        <NotificationList />
      </Suspense>
    </div>
  );
}

async function NotificationList() {
  const notifications = await getNotifications();
  if (notifications.length === 0) {
    return <p className="py-16 text-center text-sm text-stone-500">通知はありません</p>;
  }
  return (
    <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {notifications.map((n) => (
        <li key={n.id}>
          <Link
            href={n.href}
            className={`flex items-start gap-3 px-4 py-3 hover:bg-stone-50 ${n.read ? "" : "bg-rose-50/50"}`}
          >
            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-stone-100">
              {ICON[n.type]}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm ${n.read ? "text-stone-600" : "font-medium text-stone-900"}`}>{n.message}</p>
              <p className="mt-0.5 text-xs text-stone-500">{formatDateTime(n.createdAt)}</p>
            </div>
            {!n.read && <span aria-label="未読" className="mt-2 size-2 shrink-0 rounded-full bg-rose-600" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
