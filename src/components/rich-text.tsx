// 本文中の #ハッシュタグ をタグ検索へのリンクに変換して表示する
// @メンション は強調表示のみ（DB 接続後はユーザー ID でプロフィールにリンクする）

import Link from "next/link";
import { Fragment } from "react";

// ハッシュタグ：# に続く文字・数字・アンダースコア・長音記号（日本語を含む）
// メンション：@ に続く「姓 名」形式（モック用の簡易パターン）
const TOKEN = /(#[\p{L}\p{N}_ー]+|@\S+ \S+)/u;

export function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <p className="whitespace-pre-wrap break-words leading-relaxed text-stone-800">
      {parts.map((part, i) => {
        if (part.startsWith("#")) {
          return (
            <Link
              key={i}
              href={`/library?tag=${encodeURIComponent(part.slice(1))}`}
              className="text-rose-600 hover:underline"
            >
              {part}
            </Link>
          );
        }
        if (part.startsWith("@")) {
          return (
            <span key={i} className="font-medium text-sky-700">
              {part}
            </span>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </p>
  );
}
