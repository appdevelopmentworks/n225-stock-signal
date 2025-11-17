# 日経225先物オプションシグナル分析ツール

> urikai.pyのロジックをベースにした、Next.js 15製のモダンなWebアプリケーション

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📊 プロジェクト概要

日経225先物オプション取引に特化したテクニカル分析ツールです。RCI指標を中心としたCALL/PUTシグナルの検出と、ボリンジャーバンド・MA5乖離率・Z値による売りシグナルの検出を行います。

### ✨ 主な機能

- **🔥 4段階のCALLシグナル検出**
  - 超強力（RCI ≤ -100）: 信頼度95%、1-3日以内上昇予想
  - 強力（RCI ≤ -95）: 信頼度85%、2-4日上昇予想
  - 通常（RCI ≤ -90）: 信頼度75%、3-5日上昇予想
  - 検討（RCI ≤ -80）: 信頼度60%、注目レベル

- **📉 PUTシグナル検出**
  - ボリンジャーバンド突破 + MA5乖離率
  - Z値による極端な買われすぎ検出

- **📈 テクニカル指標**
  - RCI（5期間、9期間）
  - ボリンジャーバンド（20期間、±2σ）
  - 移動平均線（MA5, MA20, MA60, MA200）
  - RSI、MACD、Z値、MA5乖離率

- **🎨 モダンUI**
  - レスポンシブデザイン（デスクトップ/タブレット/スマホ対応）
  - ダーク/ライトモード
  - インタラクティブなチャート

---

## 🚀 クイックスタート

### 前提条件

- Node.js 18.x以上
- npm または yarn

### インストール

```bash
# リポジトリのクローン
git clone https://github.com/YOUR_USERNAME/n225-option-signal.git
cd n225-option-signal

# 依存パッケージのインストール
npm install

# 開発サーバーの起動
npm run dev
```

ブラウザで `http://localhost:3000` を開く

---

## 📁 プロジェクト構造

```
n225-option-signal/
├── src/
│   ├── app/                    # Next.js 15 App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── api/                # API Routes
│   ├── components/             # Reactコンポーネント
│   │   ├── Chart/              # チャート関連
│   │   ├── Dashboard/          # ダッシュボード
│   │   └── ui/                 # 再利用可能なUI
│   ├── lib/                    # コアロジック
│   │   ├── indicators/         # テクニカル指標計算
│   │   ├── signals/            # シグナル生成
│   │   └── data/               # データ取得・キャッシング
│   ├── hooks/                  # カスタムReact Hooks
│   ├── store/                  # 状態管理（Zustand）
│   └── types/                  # TypeScript型定義
├── public/                     # 静的ファイル
├── docs/                       # ドキュメント
│   ├── REQUIREMENTS.md         # 要求定義書
│   ├── TECHNICAL_SPEC.md       # 技術仕様書
│   ├── LOGIC_SPEC.md           # ロジック仕様書
│   ├── DEVELOPMENT.md          # 開発ガイド
│   └── DEPLOYMENT.md           # デプロイガイド
└── README.md                   # このファイル
```

---

## 🛠️ 技術スタック

### コア技術

| 技術 | 説明 |
|------|------|
| Next.js 15 | React フレームワーク（App Router） |
| React 18 | UIライブラリ |
| TypeScript 5 | 型安全な開発 |
| Tailwind CSS 3 | ユーティリティファーストCSS |

### 主要ライブラリ

| ライブラリ | 用途 |
|-----------|------|
| Recharts | インタラクティブなチャート描画 |
| Zustand | シンプルな状態管理 |
| SWR | データフェッチング・キャッシング |
| date-fns | 日付操作 |
| lucide-react | アイコン |

---

## 📖 ドキュメント

詳細なドキュメントは `/docs` フォルダ内にあります:

- **[要求定義書](./docs/REQUIREMENTS.md)** - 機能要件・非機能要件
- **[技術仕様書](./docs/TECHNICAL_SPEC.md)** - アーキテクチャ・実装詳細
- **[ロジック仕様書](./docs/LOGIC_SPEC.md)** - アルゴリズム・計算ロジック
- **[開発ガイド](./docs/DEVELOPMENT.md)** - セットアップ・開発フロー
- **[デプロイガイド](./docs/DEPLOYMENT.md)** - Vercel/Netlifyへのデプロイ

---

## 🧪 テスト

```bash
# 単体テスト
npm test

# テスト（ウォッチモード）
npm run test:watch

# カバレッジ
npm run test:coverage

# E2Eテスト
npm run test:e2e
```

---

## 🎯 開発コマンド

```bash
# 開発サーバー起動
npm run dev

# 本番ビルド
npm run build

# 本番サーバー起動（ローカル確認用）
npm start

# リント
npm run lint

# フォーマット
npm run format

# 型チェック
npm run type-check
```

---

## 🚢 デプロイ

### Vercel（推奨）

```bash
# Vercel CLIでデプロイ
npm install -g vercel
vercel --prod
```

または、GitHubと連携して自動デプロイ:

1. GitHubにプッシュ
2. Vercelダッシュボードでリポジトリを選択
3. 自動デプロイ開始

詳細は [デプロイガイド](./docs/DEPLOYMENT.md) を参照

---

## 🔧 環境変数

```bash
# .env.local
NEXT_PUBLIC_APP_NAME=N225 Option Signal
NEXT_PUBLIC_API_ENDPOINT=http://localhost:3000/api
```

---

## 🎨 主要機能のスクリーンショット

### ダッシュボード
（Coming soon）

### チャート表示
（Coming soon）

### シグナル検出
（Coming soon）

---

## 📊 ロジック概要

### CALLシグナル（買い）

RCI（Rank Correlation Index）指標を使用:

```typescript
// RCI ≤ -89 で買いシグナル
if (rci5 <= threshold) {
  // シグナル強度を判定
  // EXTREME (-100以下)
  // VERY_STRONG (-95以下)
  // STRONG (-90以下)
  // MODERATE (-80以下)
}
```

### PUTシグナル（売り）

2つの条件のいずれかで売りシグナル:

```typescript
// 条件1: ボリンジャーバンド突破 + MA5乖離率
if (高値 >= 上限バンド && MA5乖離率 > 0.15%) {
  // PUTシグナル
}

// 条件2: 極端なZ値
if (Z値 > 3.0) {
  // PUTシグナル
}
```

詳細は [ロジック仕様書](./docs/LOGIC_SPEC.md) を参照

---

## 🤝 コントリビューション

1. このリポジトリをフォーク
2. 新しいブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add some amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

---

## 📄 ライセンス

このプロジェクトはMITライセンスの下で公開されています。詳細は [LICENSE](LICENSE) ファイルを参照してください。

---

## ⚠️ 免責事項

このツールは教育および研究目的で提供されています。投資助言を目的としたものではありません。実際の取引における損失について、開発者は一切の責任を負いません。投資は自己責任で行ってください。

---

## 📮 お問い合わせ

質問やフィードバックがあれば、[Issues](https://github.com/YOUR_USERNAME/n225-option-signal/issues) でお知らせください。

---

## 🙏 謝辞

- **urikai.py** - ベースロジックの提供
- **Streamlit版アプリ** - UI/UX のリファレンス
- Next.js, React, TypeScript コミュニティ

---

**Made with ❤️ for 日経225オプショントレーダー**
