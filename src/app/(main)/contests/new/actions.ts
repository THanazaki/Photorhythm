"use server";

// コンペ開催画面の Server Actions

import { redirect } from "next/navigation";
import { createContest } from "@/lib/data";
import { isOrganizer, lockOrganizer, unlockOrganizer } from "@/lib/contest-organizer";

export type UnlockState = { error: string | null };

/** 開催者パスワードの確認 */
export async function unlockAction(_prev: UnlockState, formData: FormData): Promise<UnlockState> {
  const password = String(formData.get("password") ?? "");
  if (!(await unlockOrganizer(password))) {
    return { error: "パスワードが違います" };
  }
  redirect("/contests/new");
}

/** 開催者モードを終了する */
export async function lockAction(): Promise<void> {
  await lockOrganizer();
  redirect("/contests");
}

/** 入力項目ごとのエラーメッセージ */
export type ContestFormErrors = Partial<
  Record<"organizer" | "title" | "description" | "entry" | "voting" | "limits" | "prize" | "form", string>
>;

export type CreateContestState = {
  errors: ContestFormErrors;
  /** エラー時に入力内容を復元するための値 */
  values: Record<string, string>;
};

const FIELDS = [
  "organizer",
  "title",
  "description",
  "entryStartAt",
  "entryEndAt",
  "votingStartAt",
  "votingEndAt",
  "maxEntriesPerUser",
  "maxVotesPerUser",
  "prize",
] as const;

/** datetime-local の値（タイムゾーンなし）を JST として解釈する */
function parseJst(value: string): number {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? Date.parse(`${value}:00+09:00`) : NaN;
}

/** コンペの作成 */
export async function createContestAction(
  _prev: CreateContestState,
  formData: FormData,
): Promise<CreateContestState> {
  // 画面を経由しない呼び出しも防ぐため、ここでも認証を確認する
  if (!(await isOrganizer())) {
    return { errors: { form: "開催者パスワードの確認が切れました。画面を再読み込みしてください" }, values: {} };
  }

  const values = Object.fromEntries(FIELDS.map((k) => [k, String(formData.get(k) ?? "").trim()])) as Record<
    (typeof FIELDS)[number],
    string
  >;
  const errors: ContestFormErrors = {};

  if (!values.organizer) errors.organizer = "主催者を入力してください";
  if (!values.title) errors.title = "タイトルを入力してください";
  else if (values.title.length > 100) errors.title = "タイトルは100文字以内で入力してください";
  if (!values.description) errors.description = "本文を入力してください";

  const entryStart = parseJst(values.entryStartAt);
  const entryEnd = parseJst(values.entryEndAt);
  const votingStart = parseJst(values.votingStartAt);
  const votingEnd = parseJst(values.votingEndAt);

  if (Number.isNaN(entryStart) || Number.isNaN(entryEnd)) {
    errors.entry = "応募期間の開始と終了を入力してください";
  } else if (entryStart >= entryEnd) {
    errors.entry = "応募期間の終了は開始より後にしてください";
  }
  if (Number.isNaN(votingStart) || Number.isNaN(votingEnd)) {
    errors.voting = "投票期間の開始と終了を入力してください";
  } else if (votingStart >= votingEnd) {
    errors.voting = "投票期間の終了は開始より後にしてください";
  } else if (!errors.entry && votingStart < entryEnd) {
    errors.voting = "投票期間は応募期間の終了後にしてください";
  }

  const maxEntries = Number(values.maxEntriesPerUser);
  const maxVotes = Number(values.maxVotesPerUser);
  if (!Number.isInteger(maxEntries) || maxEntries < 1 || !Number.isInteger(maxVotes) || maxVotes < 1) {
    errors.limits = "応募上限・投票上限は1以上の整数で入力してください";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, values };
  }

  const id = await createContest({
    organizer: values.organizer,
    title: values.title,
    description: values.description,
    prize: values.prize,
    entryStartAt: new Date(entryStart).toISOString(),
    entryEndAt: new Date(entryEnd).toISOString(),
    votingStartAt: new Date(votingStart).toISOString(),
    votingEndAt: new Date(votingEnd).toISOString(),
    maxEntriesPerUser: maxEntries,
    maxVotesPerUser: maxVotes,
  });
  redirect(`/contests/${id}`);
}
