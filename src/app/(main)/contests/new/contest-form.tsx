"use client";

// コンペ開催フォーム

import { useActionState } from "react";
import { createContestAction, lockAction, type CreateContestState } from "./actions";

type Props = {
  /** 主催者の初期値（ログインユーザーの部署名） */
  defaultOrganizer: string;
};

export function ContestForm({ defaultOrganizer }: Props) {
  const initialState: CreateContestState = { errors: {}, values: { organizer: defaultOrganizer } };
  const [state, formAction, pending] = useActionState(createContestAction, initialState);
  const { errors, values } = state;

  return (
    <div className="space-y-4">
      {/* key に入力値を使い、エラーで戻ってきたときに入力内容を復元する */}
      <form
        key={JSON.stringify(values)}
        action={formAction}
        noValidate
        className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6"
      >
        {errors.form && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {errors.form}
          </p>
        )}

        <Field label="主催者" error={errors.organizer} hint="部署名やチーム名など">
          <input name="organizer" defaultValue={values.organizer} className={inputClass(errors.organizer)} />
        </Field>

        <Field label="タイトル" error={errors.title} hint="「●●の写真を募集します」の形式がおすすめです">
          <input
            name="title"
            defaultValue={values.title}
            placeholder="例：冬の写真を募集します"
            maxLength={100}
            className={inputClass(errors.title)}
          />
        </Field>

        <Field label="本文" error={errors.description} hint="テーマや応募条件などを書いてください">
          <textarea
            name="description"
            rows={5}
            defaultValue={values.description}
            className={`${inputClass(errors.description)} resize-y`}
          />
        </Field>

        <Period
          label="応募期間"
          startName="entryStartAt"
          endName="entryEndAt"
          values={values}
          error={errors.entry}
        />
        <Period
          label="投票期間"
          startName="votingStartAt"
          endName="votingEndAt"
          values={values}
          error={errors.voting}
          hint="応募期間の終了後に設定してください"
        />

        <Field label="受賞者の特典など" error={errors.prize} hint="任意">
          <textarea
            name="prize"
            rows={3}
            defaultValue={values.prize}
            placeholder="例：最優秀賞 社内報の表紙に掲載＋カタログギフト"
            className={`${inputClass(errors.prize)} resize-y`}
          />
        </Field>

        <fieldset>
          <legend className="mb-1 text-sm font-medium">上限設定</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs text-stone-500">1人あたりの応募上限</span>
              <input
                type="number"
                name="maxEntriesPerUser"
                min={1}
                defaultValue={values.maxEntriesPerUser ?? "2"}
                className={inputClass(errors.limits)}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-stone-500">1人あたりの投票上限</span>
              <input
                type="number"
                name="maxVotesPerUser"
                min={1}
                defaultValue={values.maxVotesPerUser ?? "3"}
                className={inputClass(errors.limits)}
              />
            </label>
          </div>
          {errors.limits && <ErrorText>{errors.limits}</ErrorText>}
        </fieldset>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-full bg-rose-600 py-3 font-medium text-white hover:bg-rose-700 disabled:opacity-50"
        >
          {pending ? "作成中…" : "コンペを開催する"}
        </button>
      </form>

      <form action={lockAction} className="text-center">
        <button type="submit" className="text-sm text-stone-500 hover:text-stone-800">
          開催者モードを終了する
        </button>
      </form>
    </div>
  );
}

function Period({
  label,
  startName,
  endName,
  values,
  error,
  hint,
}: {
  label: string;
  startName: string;
  endName: string;
  values: Record<string, string>;
  error?: string;
  hint?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">
        {label}
        {hint && <span className="ml-2 text-xs font-normal text-stone-500">{hint}</span>}
      </legend>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="datetime-local"
          name={startName}
          defaultValue={values[startName]}
          aria-label={`${label}（開始）`}
          className={inputClass(error)}
        />
        <span className="hidden text-stone-400 sm:inline">〜</span>
        <input
          type="datetime-local"
          name={endName}
          defaultValue={values[endName]}
          aria-label={`${label}（終了）`}
          className={inputClass(error)}
        />
      </div>
      {error && <ErrorText>{error}</ErrorText>}
    </fieldset>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">
        {label}
        {hint && <span className="ml-2 text-xs font-normal text-stone-500">{hint}</span>}
      </span>
      {children}
      {error && <ErrorText>{error}</ErrorText>}
    </label>
  );
}

function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <span role="alert" className="mt-1 block text-sm text-rose-600">
      {children}
    </span>
  );
}

function inputClass(error?: string) {
  return `w-full min-w-0 rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
    error
      ? "border-rose-400 focus:ring-rose-100"
      : "border-stone-300 focus:border-rose-400 focus:ring-rose-100"
  }`;
}
