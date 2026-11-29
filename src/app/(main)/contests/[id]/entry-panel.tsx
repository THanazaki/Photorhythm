"use client";

// 応募受付中のコンペの応募パネル
// 自分の応募作品の一覧・取り下げと、新規応募（アップロード / 自分の写真から選ぶ）を行う

import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import { PhotoImage } from "@/components/photo-image";
import type { ContestPhoto } from "@/types/models";
import { submitEntryAction, withdrawEntryAction, type EntryFormState } from "./actions";

type Props = {
  contestId: string;
  /** 自分の応募作品 */
  myEntries: { id: string; photo: ContestPhoto }[];
  /** 応募に使える自分の写真 */
  candidates: ContestPhoto[];
};

type Mode = "upload" | "existing";

const initialState: EntryFormState = { error: null, successCount: 0 };

export function EntryPanel({ contestId, myEntries, candidates }: Props) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(submitEntryAction.bind(null, contestId), initialState);

  // 選択した画像のプレビュー URL（不要になったら解放する）
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  // 応募に成功したらフォームを閉じて入力をリセットする
  const [handledCount, setHandledCount] = useState(0);
  if (state.successCount !== handledCount) {
    setHandledCount(state.successCount);
    setOpen(false);
    setFile(null);
    setSelectedId(null);
  }

  return (
    <div>
      <h3 className="mt-5 text-sm font-medium">あなたの応募（{myEntries.length} 作品）</h3>
      {myEntries.length > 0 ? (
        <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {myEntries.map((e) => (
            <li key={e.id} className="overflow-hidden rounded-xl border border-stone-200">
              <PhotoImage photo={e.photo} className="aspect-square" />
              <div className="flex items-center justify-between gap-2 p-2">
                <span className="truncate text-xs text-stone-700">{e.photo.caption}</span>
                <form action={withdrawEntryAction.bind(null, e.id)}>
                  <WithdrawButton />
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-stone-500">まだ応募していません</p>
      )}

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-5 w-full rounded-full bg-emerald-600 py-2.5 font-medium text-white hover:bg-emerald-700"
        >
          作品を応募する
        </button>
      ) : (
        <form
          // action 属性だとエラー時にもフォームがリセットされ、選んだ画像が消えるため onSubmit で送信する
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            startTransition(() => formAction(formData));
          }}
          className="mt-5 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
          <input type="hidden" name="mode" value={mode} />

          <div role="tablist" className="flex gap-1 rounded-full bg-white p-1 ring-1 ring-stone-200">
            {(
              [
                ["upload", "新しくアップロード"],
                ["existing", `自分の写真から選ぶ（${candidates.length}）`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => setMode(key)}
                className={`flex-1 rounded-full py-1.5 text-sm ${
                  mode === key ? "bg-emerald-600 font-medium text-white" : "text-stone-600 hover:bg-stone-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "upload" ? (
            <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
              <label className="relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-stone-300 bg-white text-stone-500 hover:bg-stone-50">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element -- ローカルのプレビュー表示のため
                  <img src={preview} alt="選択した写真" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <>
                    <span className="text-2xl">＋</span>
                    <span className="text-xs">写真を選ぶ</span>
                  </>
                )}
                <input
                  type="file"
                  name="file"
                  accept="image/jpeg,image/png,image/heic,image/webp"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
              <div className="space-y-2">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">作品名</span>
                  <input
                    name="caption"
                    maxLength={50}
                    placeholder="例：雪の朝"
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </label>
                <p className="text-xs text-stone-500">
                  JPEG / PNG / HEIC / WebP、10MB まで。投票期間中は投稿者名を伏せて表示されます。
                </p>
              </div>
            </div>
          ) : candidates.length === 0 ? (
            <p className="rounded-lg bg-white py-8 text-center text-sm text-stone-500">
              応募に使える写真がありません
              <br />
              <span className="text-xs">（タイムラインに投稿済みの写真や、他のコンペに応募した写真は使えません）</span>
            </p>
          ) : (
            <div>
              <input type="hidden" name="photoId" value={selectedId ?? ""} />
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {candidates.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      aria-pressed={selectedId === p.id}
                      className={`block w-full overflow-hidden rounded-lg ring-offset-2 ${
                        selectedId === p.id ? "ring-2 ring-emerald-600" : "hover:opacity-80"
                      }`}
                    >
                      <PhotoImage photo={p} showCaption className="aspect-square" />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-stone-500">
                タイムラインに投稿済みの写真は、投稿者が分かってしまうため選べません。
              </p>
            </div>
          )}

          {state.error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {state.error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-stone-300 bg-white px-5 py-2 text-sm hover:bg-stone-50"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={pending || (mode === "upload" ? !file : !selectedId)}
              className="flex-1 rounded-full bg-emerald-600 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {pending ? "応募中…" : "この作品で応募する"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** 取り下げボタン（押し間違い防止のため2段階で確定する） */
function WithdrawButton() {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="shrink-0 text-xs text-stone-500 hover:text-rose-600">
        取り下げ
      </button>
    );
  }
  return (
    <span className="flex shrink-0 gap-1">
      <button type="submit" className="rounded bg-rose-600 px-2 py-0.5 text-xs text-white">
        取り下げる
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="text-xs text-stone-500">
        戻す
      </button>
    </span>
  );
}
