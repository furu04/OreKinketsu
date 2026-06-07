# 俺金欠 Frontend

React 19 + Vite 6 + TypeScript 5を使用した在庫管理・家計簿アプリのフロントエンド

## 技術スタック

- **フレームワーク**: React 19
- **ビルドツール**: Vite 6
- **言語**: TypeScript 5
- **ルーティング**: React Router v7
- **フォーム管理**: React Hook Form
- **バーコードスキャン**: html5-qrcode
- **テスト**: Vitest + React Testing Library
- **Linter/Formatter**: ESLint + Prettier

## セットアップ

### ローカル開発

```bash
# 依存関係のインストール
npm install

# 開発サーバー起動 (http://localhost:5173)
npm run dev

# ビルド
npm run build

# プレビュー
npm run preview

# テスト
npm run test

# Lint
npm run lint

# フォーマット
npm run format
```

### Docker開発環境

```bash
# 開発モードで起動
docker compose up frontend-dev

# 本番ビルドで起動
docker compose up frontend
```

### Dev Container

VS Codeで`.devcontainer`を使用した開発環境を利用できます。

1. VS Codeで`frontend`フォルダーを開く
2. コマンドパレットから「Dev Containers: Reopen in Container」を選択
3. コンテナ内で自動的に`npm install`が実行されます

## ディレクトリ構成

```
frontend/
├── .devcontainer/       # Dev Container設定
├── public/              # 静的アセット
├── src/
│   ├── api/            # API通信レイヤー
│   ├── assets/         # 画像・フォント等
│   ├── components/     # UIコンポーネント
│   │   ├── common/     # 汎用コンポーネント
│   │   ├── layout/     # レイアウト
│   │   └── features/   # 機能別コンポーネント
│   ├── contexts/       # React Context
│   ├── hooks/          # カスタムフック
│   ├── pages/          # ページコンポーネント
│   ├── routes/         # ルーティング定義
│   ├── types/          # 型定義
│   ├── utils/          # ユーティリティ関数
│   ├── App.tsx         # ルートコンポーネント
│   ├── main.tsx        # エントリーポイント
│   └── vite-env.d.ts   # Vite型定義
├── .env.example        # 環境変数テンプレート
├── index.html          # HTMLテンプレート
├── vite.config.ts      # Vite設定
├── tsconfig.json       # TypeScript設定
├── eslint.config.js    # ESLint設定
└── package.json
```

## 環境変数

`.env.example`をコピーして`.env`を作成してください。

```bash
cp .env.example .env
```

## API通信

バックエンドAPI（デフォルト: `http://localhost:8081`）へのプロキシ設定が`vite.config.ts`に含まれています。

## 参考資料

- [仕様書](../docs/SPECIFICATION_FRONTEND.md)
- [全体仕様](../docs/SPECIFICATION.md)
