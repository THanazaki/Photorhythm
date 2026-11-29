"use client";

// グローバルナビゲーション（現在のページをハイライトする）

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV_ITEMS = [
  { href: "/", label: "タイムライン", icon: "🏠" },
  { href: "/library", label: "ライブラリ", icon: "🖼️" },
  { href: "/contests", label: "コンペ", icon: "🏆" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") {
    // 投稿詳細はタイムライン配下として扱う（新規投稿画面は除く）
    return pathname === "/" || (pathname.startsWith("/posts/") && pathname !== "/posts/new");
  }
  return pathname.startsWith(href);
}

/** PC 用：ヘッダー内の横並びナビ */
export function HeaderNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            isActive(pathname, item.href)
              ? "bg-stone-900 text-white"
              : "text-stone-600 hover:bg-stone-100"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** スマホ用：画面下部の固定タブバー */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-4">
        {[...NAV_ITEMS, { href: "/posts/new", label: "投稿", icon: "＋" }].map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${
                pathname === item.href || (item.href !== "/posts/new" && isActive(pathname, item.href))
                  ? "font-bold text-rose-600"
                  : "text-stone-500"
              }`}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
