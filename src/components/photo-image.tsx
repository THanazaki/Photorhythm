// 写真表示コンポーネント
// 画像（src）があれば表示し、無ければ色相から作るグラデーションをプレースホルダーとして表示する

import type { Photo } from "@/types/models";

type Props = {
  /** 表示に必要な項目だけを受け取る（コンペの匿名作品でも使えるように） */
  photo: Pick<Photo, "caption" | "hue" | "src">;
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
      {photo.src && (
        // 画像があれば、プレースホルダーの上に重ねて表示する
        // eslint-disable-next-line @next/next/no-img-element -- 署名付き URL など外部 URL を想定しているため
        <img src={photo.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      {showCaption && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2 pt-6 text-xs text-white">
          {photo.caption}
        </span>
      )}
    </div>
  );
}
