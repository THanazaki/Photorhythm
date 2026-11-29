// ログイン後の画面共通レイアウト（ヘッダー＋スマホ用下部ナビ）

import { Suspense } from "react";
import { Header } from "@/components/header";
import { BottomNav } from "@/components/nav-links";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 md:pb-12">{children}</main>
      <Suspense>
        <BottomNav />
      </Suspense>
    </>
  );
}
