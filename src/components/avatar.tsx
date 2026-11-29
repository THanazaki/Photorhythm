// ユーザーアイコン（画像未設定時は氏名の頭文字を表示）

import type { Profile } from "@/types/models";

const SIZE = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-20 text-2xl",
} as const;

type Props = {
  profile: Profile | null;
  size?: keyof typeof SIZE;
};

export function Avatar({ profile, size = "md" }: Props) {
  // 匿名表示（コンペ投票期間中など）は profile が null
  if (!profile) {
    return (
      <span
        aria-label="匿名"
        className={`${SIZE[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-stone-300 text-stone-600`}
      >
        ？
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className={`${SIZE[size]} inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white`}
      style={{ backgroundColor: `hsl(${profile.avatarHue} 55% 50%)` }}
    >
      {profile.name.charAt(0)}
    </span>
  );
}
