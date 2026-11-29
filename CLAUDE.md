# Photorhythm

社内向けの「写真共有SNS × 写真全体管理 × 写真コンペ」を統合した Web アプリ。
**機能要件・仕様は [docs/spec.md](docs/spec.md) を参照すること。** 仕様に関わる判断はそちらに従い、決定事項が変わったら spec.md も更新する。

## 技術スタック
- Frontend / Backend: Next.js (App Router), TypeScript, Tailwind CSS
- DB / Auth / Storage: Supabase（暫定）
- 通知: Slack Webhook（社内チャット）、Resend（個別メール）
- 定期実行: Vercel Cron Jobs（暫定）

> Supabase / Vercel は暫定の構成で、将来は社内のデプロイ先に移す（移行先の仕様は未定）。移行しやすさを優先した実装にすること（下の「移行しやすくするためのルール」を参照）。

## 移行しやすくするためのルール
- Supabase クライアントを呼ぶのは `src/lib/` の下のモジュールだけにする。コンポーネントや Server Actions から `supabase.from()` などを直接呼ばない
- Auth / Storage / Realtime / メール / チャット通知は、それぞれ用途ごとの関数（インターフェース）を通して使う。あとで実装だけを差し替えられるようにする
- 定期実行の処理は Route Handler（`/api/cron/*`）に書き、`CRON_SECRET` で認証する。Vercel 固有の設定は `vercel.json` のスケジュールだけにする
- SQL は素の PostgreSQL の機能で書く。`auth.uid()` などの Supabase 固有の要素は、RLS ポリシーとヘルパー関数の中だけで使う
- Vercel 固有の機能（Edge Config、KV、Blob など）は使わない

## 現在のフェーズ
- フェーズ1（基盤）着手前。フェーズの一覧は spec.md の「実装フェーズ」を参照
- フェーズが進んだらこの欄を更新する

## ディレクトリ構成（予定）
```
src/
  app/            # ルーティング（App Router）
  components/     # 共通 UI コンポーネント
  lib/
    supabase/     # Supabase クライアント（server / client / admin）
  types/          # 型定義（database.types.ts は自動生成）
supabase/
  migrations/     # SQL マイグレーション（テーブル・トリガー・RLS）
  seed.sql        # 開発用の初期データ
docs/
  spec.md         # 仕様書
```

## コマンド
<!-- プロジェクト作成後に実際のコマンドへ更新する -->
- パッケージマネージャー: npm
- 開発サーバー: `npm run dev`
- Lint / 型チェック: `npm run lint` / `npx tsc --noEmit`
- テスト: `npm test`
- Supabase ローカル起動: `npx supabase start`
- マイグレーション作成: `npx supabase migration new <名前>`
- DB リセット（マイグレーションと seed を再適用）: `npx supabase db reset`
- 型生成: `npx supabase gen types typescript --local > src/types/database.types.ts`

## コーディング規約
- コメントは日本語で書く
- TypeScript は strict。`any` は使わない
- DB の型は自動生成した `database.types.ts` を使う。手書きしない
- データ更新は原則 Server Actions で行う。外部から呼ばれるもの（Cron、Webhook）だけ Route Handlers にする

## DB・セキュリティのルール
- スキーマ変更は必ず `supabase/migrations/` のマイグレーションで行う。ダッシュボードで直接変更しない
- **全テーブルで RLS を有効にする**。ポリシーのないテーブルを作らない
- 件数上限・重複禁止などの整合性は、アプリ側だけでなく DB（制約 / トリガー）でも保証する
- `SUPABASE_SERVICE_ROLE_KEY` は Cron などサーバー専用の処理でだけ使う。クライアントのコードに含めない
- コンペの匿名性に関わるデータ（応募作品の投稿者）は、専用のビュー / RPC 経由でだけ返す
- 日付の判定は JST 基準で行う

## 環境変数
<!-- 値は .env.local に置き、コミットしない。.env.example にキー名だけ記載する -->
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ALLOWED_EMAIL_DOMAINS`（カンマ区切り）
- `RESEND_API_KEY` / `SLACK_WEBHOOK_URL`
- `CRON_SECRET`

## 作業ルール
- 変更前に必ず git commit し、作業前の状態を残すこと
- コミットは機能単位で行う。コミットメッセージは日本語
- 仕様の【要確認】事項にあたる実装では、勝手に決めずに確認する
