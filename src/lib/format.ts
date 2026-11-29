// 表示用フォーマット関数（日付はすべて JST で表示する）

import type { UsageType, Visibility } from "@/types/models";

const dateTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export const VISIBILITY_LABEL: Record<Visibility, string> = {
  public: "全体公開",
  department: "部署限定",
  private: "非公開",
};

export const USAGE_LABEL: Record<UsageType, string> = {
  internal: "社内利用可",
  pr: "広報利用可",
};
