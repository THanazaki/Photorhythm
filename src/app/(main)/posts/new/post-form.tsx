"use client";

// 新規投稿フォーム
// 現在は入力 UI のみ。DB 接続後は Server Action で Storage へのアップロードと posts / photos の登録を行う

import { useEffect, useMemo, useState } from "react";
import { USAGE_LABEL, VISIBILITY_LABEL } from "@/lib/format";

/** 1投稿あたりの写真の上限枚数（spec.md） */
const MAX_PHOTOS = 10;

export function PostForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  // 選択した写真のプレビュー URL を作成し、不要になったら解放する
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  function handleFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files, ...Array.from(list)].slice(0, MAX_PHOTOS);
    setFiles(next);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setMessage("投稿の保存はまだ実装されていません（DB 接続後に対応）");
      }}
      className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5"
    >
      <label className="block">
        <span className="mb-1 block text-sm font-medium">本文</span>
        <textarea
          name="body"
          rows={4}
          placeholder="#ハッシュタグ は自動でタグになります"
          className="w-full resize-y rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
        />
      </label>

      <div>
        <span className="mb-1 block text-sm font-medium">
          写真（{files.length}/{MAX_PHOTOS}）
        </span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map((url, i) => (
            <div key={url} className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
              {/* eslint-disable-next-line @next/next/no-img-element -- ローカルのプレビュー表示のため */}
              <img src={url} alt={`選択した写真 ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
                aria-label="この写真を外す"
                className="absolute right-1 top-1 size-6 rounded-full bg-black/60 text-xs text-white"
              >
                ✕
              </button>
            </div>
          ))}
          {files.length < MAX_PHOTOS && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 text-stone-500 hover:bg-stone-50">
              <span className="text-2xl">＋</span>
              <span className="text-xs">追加</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/heic,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
        <p className="mt-1 text-xs text-stone-500">位置情報（GPS）は保存時に自動で削除されます</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">公開範囲</span>
          <select name="visibility" defaultValue="public" className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm">
            {Object.entries(VISIBILITY_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">利用区分</span>
          <select name="usage" defaultValue="internal" className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm">
            {Object.entries(USAGE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" required className="mt-1" />
        <span>人物が写っている場合、被写体の同意を得ています</span>
      </label>

      {message && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{message}</p>}

      <button
        type="submit"
        disabled={files.length === 0}
        className="w-full rounded-full bg-rose-600 py-2.5 font-medium text-white hover:bg-rose-700 disabled:opacity-50"
      >
        投稿する
      </button>
    </form>
  );
}
