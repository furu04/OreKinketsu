<p align="center">
  <img src="frontend/public/orekinketsu-logo.png" alt="俺金欠 ロゴ" width="420">
</p>

<h1 align="center">俺金欠 — Ore Kinketsu</h1>

<p align="center">
  <strong>家族・グループで在庫を共有し、ムダな二重買いをなくすWebアプリ</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Go-1.25-00ADD8?style=flat-square&logo=go&logoColor=white" alt="Go">
  <img src="https://img.shields.io/badge/Gin-Framework-00ADD8?style=flat-square" alt="Gin">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/MUI-7-007FFF?style=flat-square&logo=mui&logoColor=white" alt="MUI">
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/License-AGPL--3.0-blue?style=flat-square" alt="License">
</p>

---

## 📸 スクリーンショット

<!-- 
  以下のプレースホルダーにスクリーンショットを配置してください。
  画像を docs/screenshots/ フォルダに保存し、パスを書き換えてください。
-->

<details>
<summary>🖼️ スクリーンショットを表示</summary>

| ランディングページ | ダッシュボード |
|:---:|:---:|
| ![ランディングページ](docs/screenshots/landing.png) | ![ダッシュボード](docs/screenshots/dashboard.png) |

</details>

---

## 💡 俺金欠とは？

> 「また同じもの買ってきちゃった…」

家族や同居者と暮らしていると、誰もが一度は経験するこの問題。  
**俺金欠**は、グループ内で購入商品・在庫をリアルタイム共有することで、**二重購入をゼロにする**在庫管理 × 家計簿アプリです。

---

## ✨ 主な機能

### 🏠 グループ在庫管理
- **保管場所ごとの在庫管理** — 冷蔵庫、パントリー、洗面所…場所別に在庫を整理
- **リアルタイム共有** — グループメンバー全員が最新の在庫状況を確認可能
- **在庫アラート** — 残量が少ない商品を自動で通知し、買い忘れを防止
- **在庫移動** — 保管場所間で簡単に在庫を移動

### 🤖 AI アシスタント（Gemini 搭載）
- **自動タグ付け** — 商品画像・テキストからAIが検索用タグを自動生成
- **カテゴリ提案** — 商品登録時にAIが最適なカテゴリを提案
- **スマート検索** — AIタグを活用した高精度な在庫検索
- **ストリーミング応答** — AIレスポンスをリアルタイムで表示

### 💰 家計簿（ストック消費特化）
- **自動集計** — 購入記録から月次支出を自動計算
- **カテゴリ別分析** — 食料品・日用品などカテゴリ別の支出を可視化
- **メンバー別支出** — 誰がいくら使ったかを一目で確認
- **グラフ表示** — Recharts によるわかりやすいチャート

### 👥 グループ & メンバー管理
- **招待コード** — 簡単にメンバーを招待
- **承認制** — オーナーによる参加申請の承認/拒否
- **ロール管理** — オーナーとメンバーの権限分離

### 🔒 セキュリティ
- **JWT認証** — アクセストークン + リフレッシュトークン
- **Cloudflare Turnstile** — ボット対策
- **レート制限** — API呼び出しの制限
- **CORS設定** — オリジン制限

---

## 🏗️ 技術スタック

```
┌─────────────────────────────────────────────────┐
│                  Frontend                        │
│  React 19 + TypeScript 5.9 + Vite 6             │
│  MUI 7 · Tailwind CSS 4 · Recharts              │
│  React Router 7 · React Hook Form               │
├─────────────────────────────────────────────────┤
│                   Backend                        │
│  Go 1.25 + Gin Framework                        │
│  GORM (MySQL / SQLite) · JWT · Gemini AI        │
├─────────────────────────────────────────────────┤
│                Infrastructure                    │
│  Docker Compose · Nginx · MySQL 8.0             │
└─────────────────────────────────────────────────┘
```

| レイヤー | 技術 |
|:---------|:-----|
| **フロントエンド** | React 19, TypeScript 5.9, Vite 6, MUI 7, Tailwind CSS 4, Recharts, React Router 7 |
| **バックエンド** | Go 1.25, Gin, GORM, golang-jwt |
| **データベース** | MySQL 8.0 / SQLite（切替可能） |
| **AI** | Google Gemini API（タグ付け・カテゴリ提案） |
| **インフラ** | Docker, Docker Compose, Nginx |
| **セキュリティ** | JWT, Cloudflare Turnstile, bcrypt |
| **テスト** | Vitest, Testing Library, MSW |

---

## 🚀 セットアップ

### 前提条件

- [Docker](https://www.docker.com/) & Docker Compose
- [Go 1.25+](https://go.dev/)（ローカル開発時）
- [Node.js 22+](https://nodejs.org/)（ローカル開発時）

### Docker Compose で一発起動（推奨）

```bash
# リポジトリをクローン
git clone https://github.com/<your-username>/ore-kinketsu.git
cd ore-kinketsu

# 環境変数を設定
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 起動（MySQL + Backend + Frontend）
docker compose up -d
```

🎉 **http://localhost:5173** でアプリにアクセスできます！

### ローカル開発

<details>
<summary>📝 ローカル開発の手順</summary>

#### バックエンド

```bash
cd backend

# 環境変数を設定
cp .env.example .env
# .env を編集（DB_DRIVER=sqlite で簡単スタート）

# 起動
go run ./cmd/...
```

#### フロントエンド

```bash
cd frontend

# 依存関係のインストール
npm install

# 環境変数を設定
cp .env.example .env

# 開発サーバー起動
npm run dev
```

</details>

### 環境変数

<details>
<summary>⚙️ 主な環境変数</summary>

#### バックエンド (`backend/.env`)

| 変数 | 説明 | デフォルト |
|:-----|:-----|:----------|
| `PORT` | サーバーポート | `8081` |
| `DB_DRIVER` | データベースドライバ（`sqlite` / `mysql`） | `sqlite` |
| `DB_DSN` | データベース接続文字列 | `ore-kinketsu.db` |
| `JWT_SECRET` | JWT署名キー | — |
| `GEMINI_API_KEY` | Google Gemini API キー | — |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile シークレットキー | — |
| `CORS_ORIGIN` | 許可するオリジン | `http://localhost:5173` |

#### フロントエンド (`frontend/.env`)

| 変数 | 説明 | デフォルト |
|:-----|:-----|:----------|
| `VITE_API_BASE_URL` | API ベースURL | `/api/v1` |
| `VITE_BACKEND_BASE_URL` | バックエンドURL | `http://localhost:8081` |
| `VITE_TURNSTILE_SITE_KEY` | Turnstile サイトキー | — |

</details>

---

## 📁 プロジェクト構成

```
ore-kinketsu/
├── backend/                 # Go バックエンド
│   ├── cmd/                 #   エントリーポイント
│   ├── internal/
│   │   ├── config/          #   設定管理
│   │   ├── handler/         #   HTTPハンドラー
│   │   ├── middleware/      #   認証・CORS等ミドルウェア
│   │   ├── model/           #   データモデル（GORM）
│   │   ├── repository/      #   データアクセス層
│   │   ├── router/          #   ルーティング定義
│   │   ├── service/         #   ビジネスロジック
│   │   ├── external/        #   外部API連携（楽天・Gemini）
│   │   └── filestore/       #   ファイルアップロード管理
│   ├── Dockerfile
│   └── go.mod
│
├── frontend/                # React フロントエンド
│   ├── src/
│   │   ├── api/             #   APIクライアント
│   │   ├── components/      #   UIコンポーネント
│   │   ├── contexts/        #   React Context（認証等）
│   │   ├── hooks/           #   カスタムフック
│   │   ├── pages/           #   ページコンポーネント
│   │   ├── routes/          #   ルーティング定義
│   │   ├── types/           #   TypeScript型定義
│   │   └── utils/           #   ユーティリティ
│   ├── Dockerfile
│   └── package.json
│
├── docs/                    # 仕様書
│   ├── SPECIFICATION.md
│   ├── SPECIFICATION_BACKEND.md
│   └── SPECIFICATION_FRONTEND.md
│
├── docker-compose.yml       # Docker Compose 設定
└── LICENSE                  # AGPL-3.0
```

---

## 📖 API 概要

<details>
<summary>🔌 主要エンドポイント一覧</summary>

### 認証

| メソッド | エンドポイント | 説明 |
|:---------|:-------------|:-----|
| `POST` | `/api/v1/auth/register` | ユーザー登録 |
| `POST` | `/api/v1/auth/login` | ログイン（JWT発行） |
| `GET` | `/api/v1/users/me` | プロフィール取得 |

### グループ管理

| メソッド | エンドポイント | 説明 |
|:---------|:-------------|:-----|
| `POST` | `/api/v1/groups` | グループ作成 |
| `GET` | `/api/v1/groups` | 所属グループ一覧 |
| `POST` | `/api/v1/groups/join` | 招待コードで参加申請 |
| `POST` | `/api/v1/groups/:gid/invite` | 招待コード再生成 |

### 在庫管理

| メソッド | エンドポイント | 説明 |
|:---------|:-------------|:-----|
| `GET` | `/api/v1/groups/:gid/stocks` | 在庫一覧 |
| `POST` | `/api/v1/groups/:gid/locations/:lid/stocks` | 在庫追加 |
| `POST` | `.../stocks/:sid/purchase` | 購入記録 |
| `POST` | `.../stocks/:sid/consume` | 消費記録 |
| `POST` | `.../stocks/:sid/move` | 在庫移動 |

### 家計簿

| メソッド | エンドポイント | 説明 |
|:---------|:-------------|:-----|
| `GET` | `/api/v1/groups/:gid/expenses/monthly` | 月次支出サマリ |
| `GET` | `/api/v1/groups/:gid/expenses/by-category` | カテゴリ別支出 |
| `GET` | `/api/v1/groups/:gid/expenses/by-user` | ユーザー別支出 |

> 📄 詳細なAPI仕様は [`docs/SPECIFICATION.md`](docs/SPECIFICATION.md) を参照してください。

</details>

---

## 🧪 テスト

```bash
# フロントエンドテスト
cd frontend
npm test

# リント
npm run lint
```

---

## 🤝 チーム体制

| 担当 | 役割 |
|:-----|:-----|
| バックエンド・インフラ | API設計・DB設計・Docker運用 |
| フロントエンド ×2 | React + Vite (TypeScript) によるSPA開発 |

---

## 📄 ライセンス

このプロジェクトは [GNU Affero General Public License v3.0](LICENSE) の下で公開されています。

---

<p align="center">
  <sub>Made with ❤️ for smarter household management</sub>
</p>
