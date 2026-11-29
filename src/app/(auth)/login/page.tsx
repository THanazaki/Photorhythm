// ログイン画面（社内ドメインのアカウントのみ利用可能）
// TODO: 認証の実装時に、src/lib/ の認証モジュール経由で Google OAuth / マジックリンクを呼び出す

import type { Metadata } from "next";

export const metadata: Metadata = { title: "ログイン" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <p className="text-center text-2xl font-bold tracking-tight">
          Photo<span className="text-rose-600">rhythm</span>
        </p>
        <h1 className="mt-2 text-center text-sm text-stone-500">社内アカウントでログインしてください</h1>

        <button
          type="button"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-full border border-stone-300 py-2.5 text-sm font-medium hover:bg-stone-50"
        >
          <span aria-hidden className="font-bold text-sky-600">G</span>
          Google でログイン
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-stone-400">
          <span className="h-px flex-1 bg-stone-200" />
          または
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <form className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-stone-600">社内メールアドレス</span>
            <input
              type="email"
              name="email"
              required
              placeholder="name@example.co.jp"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700"
          >
            ログインリンクを送信
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-stone-500">社外のアカウントではログインできません</p>
      </div>
    </div>
  );
}
