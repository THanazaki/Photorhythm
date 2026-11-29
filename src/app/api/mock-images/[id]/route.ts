// 開発用：メモリに保持したアップロード画像を返す
// DB / Storage 接続後は削除し、Supabase Storage の署名付き URL に置き換える

import { loadImage } from "@/lib/data/mock-image-store";

export async function GET(_request: Request, ctx: RouteContext<"/api/mock-images/[id]">) {
  const { id } = await ctx.params;
  const image = loadImage(id);
  if (!image) {
    return new Response("Not Found", { status: 404 });
  }
  return new Response(Buffer.from(image.bytes), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
