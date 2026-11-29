// コンペのステータス判定と表示用ラベル（DB 非依存の純粋関数）

import type { Contest, ContestStatus } from "@/types/models";

/** 日時からコンペのステータスを判定する（spec.md「4. 写真コンペ」の判定表に対応） */
export function getContestStatus(contest: Contest, now: number): ContestStatus {
  if (contest.resultsPublishedAt && Date.parse(contest.resultsPublishedAt) <= now) {
    return "result";
  }
  if (now < Date.parse(contest.entryStartAt)) return "upcoming";
  if (now < Date.parse(contest.entryEndAt)) return "entry";
  if (now < Date.parse(contest.votingEndAt)) return "voting";
  return "tallying";
}

export const CONTEST_STATUS_LABEL: Record<ContestStatus, string> = {
  upcoming: "応募受付前",
  entry: "応募受付中",
  voting: "投票受付中",
  tallying: "集計中",
  result: "結果発表",
};
