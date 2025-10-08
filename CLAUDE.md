# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

Google Search Console APIを使用したSEOランキング追跡ツール。URL×キーワードの検索順位を時系列で表示し、CSVエクスポート機能を提供します。

## 開発コマンド

```bash
# 開発サーバー起動（Turbopack使用）
npm run dev

# 本番ビルド（Turbopack使用）
npm run build

# 本番サーバー起動
npm start

# Lint実行
npm run lint
```

## 環境変数設定

`.env.local`ファイルに以下を設定：

```bash
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<openssl rand -base64 32で生成>
GOOGLE_CLIENT_ID=<Google Cloud Consoleから取得>
GOOGLE_CLIENT_SECRET=<Google Cloud Consoleから取得>
```

## アーキテクチャ

### 認証フロー

1. **NextAuth.js v5** (`auth.ts`) でGoogle OAuth認証を実装
2. Search Console APIアクセスに必要なスコープ: `https://www.googleapis.com/auth/webmasters.readonly`
3. アクセストークンはJWTコールバックで保存し、セッションに含める
4. 型定義は `types/next-auth.d.ts` で拡張

### データフロー

1. **認証後** → プロパティ選択画面 (`/properties`)
2. **プロパティ選択** → ローカルストレージに保存 → ダッシュボード (`/dashboard`)
3. **データ取得** → `/api/search-console/rankings` (POST) → Search Console API呼び出し
4. **結果表示** → `RankingMatrix`コンポーネントで日付×URL×キーワードのマトリックス表示

### Search Console API連携 (`lib/search-console.ts`)

- `getProperties()`: プロパティ一覧取得
- `getRankingData()`: ランキングデータ取得
  - dimensions: `["query", "page", "date"]`
  - rowLimit: 25,000（API上限）
  - 戻り値: `rows[]` 配列

### コンポーネント構成

- **Server Components**: ページレベル（認証チェック、リダイレクト処理）
- **Client Components**: インタラクティブな部分
  - `dashboard-content.tsx`: 期間選択・データ取得ロジック
  - `ranking-matrix.tsx`: マトリックス表示・CSVエクスポート
  - `property-list.tsx`: プロパティ選択UI

### データ変換ロジック

Search Console APIのレスポンスを以下の形式に変換（`ranking-matrix.tsx`）:

```typescript
{
  url: string,
  query: string,
  rankings: { [date: string]: number | null }
}
```

- `eachDayOfInterval`で日付範囲を生成
- データがない日は`null`として扱い、表示時は「-」

## Google Cloud Console設定

1. Search Console APIを有効化
2. OAuth 2.0クライアントID作成
3. 承認済みリダイレクトURI: `http://localhost:3000/api/auth/callback/google`

## API制限

- リクエスト制限: 10,000/日
- データ取得期間: 過去16ヶ月
- 1リクエスト最大行数: 25,000行
