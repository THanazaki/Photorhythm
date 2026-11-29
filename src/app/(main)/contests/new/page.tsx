// コンペ開催画面（開催者パスワードの確認後にフォームを表示）

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { isOrganizer } from "@/lib/contest-organizer";
import { getCurrentUser } from "@/lib/data";
import { ContestForm } from "./contest-form";
import { UnlockForm } from "./unlock-form";

export const metadata: Metadata = { title: "コンペを開催する" };

export default function NewContestPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/contests" className="inline-block text-sm text-stone-500 hover:text-stone-800">
        ← コンペ一覧
      </Link>
      <h1 className="mb-4 mt-4 text-xl font-bold">コンペを開催する</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-stone-200/60" />}>
        <Gate />
      </Suspense>
    </div>
  );
}

/** 開催者として認証済みならフォーム、未認証ならパスワード入力を表示する */
async function Gate() {
  if (!(await isOrganizer())) {
    return <UnlockForm />;
  }
  const me = await getCurrentUser();
  return <ContestForm defaultOrganizer={me.department.name} />;
}
