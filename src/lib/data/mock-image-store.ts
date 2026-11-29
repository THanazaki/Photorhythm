// 開発用：アップロードされた画像をメモリに保持するストア
// サーバー再起動で消える。DB / Storage 接続後は Supabase Storage（private バケット＋署名付き URL）に置き換える。
// Route Handler と Server Action は別々にバンドルされることがあるため、globalThis で共有する

type StoredImage = { bytes: Uint8Array; contentType: string };

const g = globalThis as typeof globalThis & { __photorhythmImages?: Map<string, StoredImage> };
const store = (g.__photorhythmImages ??= new Map<string, StoredImage>());

export function saveImage(id: string, image: StoredImage): void {
  store.set(id, image);
}

export function loadImage(id: string): StoredImage | undefined {
  return store.get(id);
}
