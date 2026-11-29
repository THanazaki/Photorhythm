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
- 基本 UI（モックデータ）作成済み。次はフェーズ1（基盤：Supabase 接続・認証）。フェーズの一覧は spec.md の「実装フェーズ」を参照
- 画面は `src/lib/data/mock.ts` のモックデータで動いている。DB 接続時は `src/lib/data/index.ts` の各関数の中身を差し替える（関数のシグネチャは維持する）
- フェーズが進んだらこの欄を更新する

## ディレクトリ構成
```
src/
  app/
    (main)/       # ログイン後の画面（ヘッダー＋下部ナビ付きレイアウト）
    (auth)/       # ログイン画面
  components/     # 共通 UI コンポーネント
  lib/
    data/         # データ取得の窓口（画面はここの関数だけを使う）。mock.ts は開発用モック
    supabase/     # （予定）Supabase クライアント（server / client / admin）
    contest.ts    # コンペのステータス判定
    time.ts       # リクエスト時刻の取得
  types/          # 型定義（models.ts は画面用モデル、database.types.ts は自動生成予定）
supabase/
  migrations/     # SQL マイグレーション（テーブル・トリガー・RLS）
  seed.sql        # 開発用の初期データ
docs/
  spec.md         # 仕様書
```

## コマンド
- パッケージマネージャー: npm
- 開発サーバー: `npm run dev`
- ビルド: `npm run build`
- Lint / 型チェック: `npm run lint` / `npx tsc --noEmit`（`PageProps` などのルート型が無いと言われたら先に `npx next typegen`）
- テスト: （未導入）
- Supabase ローカル起動: `npx supabase start`
- マイグレーション作成: `npx supabase migration new <名前>`
- DB リセット（マイグレーションと seed を再適用）: `npx supabase db reset`
- 型生成: `npx supabase gen types typescript --local > src/types/database.types.ts`

## コーディング規約
- コメントは日本語で書く
- TypeScript は strict。`any` は使わない
- DB の型は自動生成した `database.types.ts` を使う。手書きしない
- データ更新は原則 Server Actions で行う。外部から呼ばれるもの（Cron、Webhook）だけ Route Handlers にする

## Next.js（16 系）の注意
- 学習データと API が異なる可能性がある。実装前に `node_modules/next/dist/docs/` の該当ガイドを確認する（AGENTS.md 参照）
- `cacheComponents` が有効。`searchParams` / `params` / `cookies()` などリクエスト時の値を読むコンポーネントは `<Suspense>` の内側に置く
- 現在時刻は `Date.now()` を直接使わず、`src/lib/time.ts` の `getRequestTime()` を使う（プリレンダー中の時刻読み取りはビルドエラーになる）
- クライアントコンポーネントに渡す props はブラウザに送られる。コンペ作品など匿名にすべきデータは、サーバー側で投稿者が分かる項目を除いてから渡す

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
- `CONTEST_ORGANIZER_PASSWORD`（コンペ開催者パスワード。未設定時は暫定値 `appr2026`）

## 作業ルール
- 変更前に必ず git commit し、作業前の状態を残すこと
- **変更のたびに、確認を待たずに git commit すること**（作業のまとまりごと。コミット前に lint・型チェックが通ることを確認する）
- コミットは機能単位で行う。コミットメッセージは日本語
- 仕様の【要確認】事項にあたる実装では、勝手に決めずに確認する
