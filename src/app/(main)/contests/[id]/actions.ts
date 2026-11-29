"use server";

// コンペ詳細画面の Server Actions（応募・取り下げ）

import { refresh } from "next/cache";
import { getContestStatus } from "@/lib/contest";
import { createEntryPhoto, getContest, submitContestEntry, withdrawContestEntry } from "@/lib/data";

/** 応募できる画像形式（spec.md「画像・ストレージ」） */
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/heic", "image/webp"];
/** 1枚あたりの上限サイズ（暫定。Server Action の送信上限に合わせている） */
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_CAPTION = 50;

export type EntryFormState = {
  error: string | null;
  /** 応募に成功した回数（成功時にフォームを閉じる合図に使う） */
  successCount: number;
};

/** 作品を応募する（新しくアップロード / 自分の写真から選ぶ） */
export async function submitEntryAction(
  contestId: string,
  prev: EntryFormState,
  formData: FormData,
): Promise<EntryFormState> {
  const now = Date.now();
  // 画像を保存する前に、応募受付中かを確認する
  const contest = await getContest(contestId, now);
  if (!contest || getContestStatus(contest, now) !== "entry") {
    return { ...prev, error: "このコンペは現在応募を受け付けていません" };
  }
  const mode = formData.get("mode");
  let photoId: string;

  if (mode === "upload") {
    const file = formData.get("file");
    const caption = String(formData.get("caption") ?? "").trim();
    if (!(file instanceof File) || file.size === 0) {
      return { ...prev, error: "写真を選んでください" };
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { ...prev, error: "JPEG / PNG / HEIC / WebP の画像を選んでください" };
    }
    if (file.size > MAX_BYTES) {
      return { ...prev, error: "画像は10MB以下にしてください" };
    }
    if (!caption) {
      return { ...prev, error: "作品名を入力してください" };
    }
    if (caption.length > MAX_CAPTION) {
      return { ...prev, error: `作品名は${MAX_CAPTION}文字以内で入力してください` };
    }
    // TODO: DB 接続後は EXIF から撮影日を取得し、GPS 情報を削除してから Storage に保存する
    photoId = await createEntryPhoto({
      caption,
      bytes: new Uint8Array(await file.arrayBuffer()),
      contentType: file.type,
    });
  } else if (mode === "existing") {
    photoId = String(formData.get("photoId") ?? "");
    if (!photoId) {
      return { ...prev, error: "応募する写真を選んでください" };
    }
  } else {
    return { ...prev, error: "不正なリクエストです" };
  }

  const result = await submitContestEntry(contestId, photoId, now);
  if (!result.ok) {
    return { ...prev, error: result.error };
  }
  refresh();
  return { error: null, successCount: prev.successCount + 1 };
}

/** 応募を取り下げる */
export async function withdrawEntryAction(entryId: string): Promise<void> {
  await withdrawContestEntry(entryId, Date.now());
  refresh();
}
