// 存在しない、または閲覧権限のないページ

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-4xl">📷</p>
      <h1 className="mt-4 text-lg font-bold">ページが見つかりません</h1>
      <p className="mt-2 text-sm text-stone-500">削除されたか、閲覧権限がない可能性があります。</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-stone-900 px-5 py-2 text-sm text-white">
        タイムラインへ戻る
      </Link>
    </div>
  );
}
