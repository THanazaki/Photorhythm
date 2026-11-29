"use client";

// 開催者パスワードの入力フォーム

import { useActionState } from "react";
import { unlockAction, type UnlockState } from "./actions";

const initialState: UnlockState = { error: null };

export function UnlockForm() {
  const [state, formAction, pending] = useActionState(unlockAction, initialState);
  return (
    <form action={formAction} className="mx-auto max-w-sm space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
      <div className="text-center">
        <p className="text-3xl">🔒</p>
        <h2 className="mt-2 font-bold">開催者パスワード</h2>
        <p className="mt-1 text-sm text-stone-500">コンペを開催するには、開催者用のパスワードを入力してください。</p>
      </div>
      <label className="block">
        <span className="sr-only">パスワード</span>
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="off"
          aria-invalid={!!state.error}
          aria-describedby={state.error ? "unlock-error" : undefined}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
        />
      </label>
      {state.error && (
        <p id="unlock-error" role="alert" className="text-sm text-rose-600">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
      >
        {pending ? "確認中…" : "確認する"}
      </button>
    </form>
  );
}
