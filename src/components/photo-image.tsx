// 写真表示コンポーネント
// 画像アップロード実装までは色相から作るグラデーションをプレースホルダーとして表示する

import type { Photo } from "@/types/models";

type Props = {
  /** 表示に必要な項目だけを受け取る（コンペの匿名作品でも使えるように） */
  photo: Pick<Photo, "caption" | "hue">;
  className?: string;
  /** キャプションを画像内に重ねて表示するか */
  showCaption?: boolean;
};

export function PhotoImage({ photo, className = "", showCaption = false }: Props) {
  const { hue } = photo;
  return (
    <div
      role="img"
      aria-label={photo.caption}
      className={`relative overflow-hidden bg-stone-200 ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, hsl(${hue} 70% 72%), hsl(${(hue + 40) % 360} 55% 45%))`,
      }}
    >
      {showCaption && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6 text-xs text-white">
          {photo.caption}
        </span>
      )}
    </div>
  );
}
