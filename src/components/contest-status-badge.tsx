// コンペのステータスバッジ

import { CONTEST_STATUS_LABEL } from "@/lib/contest";
import type { ContestStatus } from "@/types/models";

const TONE: Record<ContestStatus, string> = {
  upcoming: "bg-stone-100 text-stone-600",
  entry: "bg-emerald-50 text-emerald-700",
  voting: "bg-sky-50 text-sky-700",
  tallying: "bg-amber-50 text-amber-700",
  result: "bg-rose-50 text-rose-700",
};

export function ContestStatusBadge({ status }: { status: ContestStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[status]}`}>
      {CONTEST_STATUS_LABEL[status]}
    </span>
  );
}
