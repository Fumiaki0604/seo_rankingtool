# SEO Ranking Tool

Google Search Console APIを使用して、URL×キーワードの検索順位を時系列で表示するランキング追跡ツールです。

## 機能

- **Google OAuth認証**: Search Consoleへ安全にアクセス
- **プロパティ選択**: Search Consoleに登録されているプロパティから選択
- **期間指定**: From/To日付で任意の期間のデータを取得
- **マトリックス表示**: URL×キーワード×日付の掲載順位を表形式で表示
- **CSVエクスポート**: データをCSVファイルとしてダウンロード可能

## セットアップ

### 1. Google Cloud Consoleでの設定

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 新しいプロジェクトを作成
3. 「APIとサービス」→「ライブラリ」から「Google Search Console API」を有効化
4. 「認証情報」→「認証情報を作成」→「OAuthクライアントID」を選択
5. アプリケーションの種類: Webアプリケーション
6. 承認済みのリダイレクトURIに以下を追加:
   - `http://localhost:3000/api/auth/callback/google`
   - 本番環境のURL（例: `https://yourdomain.com/api/auth/callback/google`）
7. クライアントIDとクライアントシークレットをコピー

### 2. 環境変数の設定

`.env.local`ファイルを編集して、以下の値を設定してください:

```bash
# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-this-in-production

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

`NEXTAUTH_SECRET`は以下のコマンドで生成できます:
```bash
openssl rand -base64 32
```

### 3. 依存パッケージのインストール

```bash
npm install
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開いてアクセスしてください。

## 使い方

1. **ログイン**: Googleアカウントでログイン
2. **プロパティ選択**: Search Consoleに登録されているプロパティから選択
3. **期間設定**: 開始日と終了日を選択
4. **データ取得**: 「データ取得」ボタンをクリック
5. **結果確認**: マトリックス形式でランキングデータを確認
6. **エクスポート**: 必要に応じてCSVファイルとしてダウンロード

## 技術スタック

- **フロントエンド**: Next.js 15 (App Router) + TypeScript
- **スタイリング**: Tailwind CSS
- **認証**: NextAuth.js v5
- **API**: Google Search Console API
- **日付処理**: date-fns

## API制限

- Search Console APIのリクエスト制限: **10,000リクエスト/日**
- データ取得可能期間: **過去16ヶ月**
- 1リクエストあたりの最大行数: **25,000行**

## ディレクトリ構成

```
seo_rankingtool/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   # NextAuth.js認証エンドポイント
│   │   └── search-console/       # Search Console API
│   ├── dashboard/                # ダッシュボード画面
│   ├── properties/               # プロパティ選択画面
│   └── page.tsx                  # ログイン画面
├── components/
│   ├── dashboard-content.tsx     # ダッシュボードコンポーネント
│   ├── login-button.tsx          # ログインボタン
│   ├── property-list.tsx         # プロパティリスト
│   └── ranking-matrix.tsx        # ランキングマトリックステーブル
├── lib/
│   └── search-console.ts         # Search Console APIヘルパー
├── types/
│   └── next-auth.d.ts            # NextAuth型定義
└── auth.ts                       # NextAuth設定
```

## ライセンス

MIT
