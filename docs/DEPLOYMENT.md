# デプロイガイド - n225-option-signal

**プロジェクト名**: n225-option-signal  
**最終更新**: 2025-11-17

---

## 🚀 Vercelへのデプロイ

### 1. 前提条件

- GitHubアカウント
- Vercelアカウント（無料プランで可）
- プロジェクトがGitHubにプッシュ済み

### 2. Vercelへのデプロイ手順

#### Step 1: Vercelにログイン

```bash
# Vercel CLIのインストール
npm install -g vercel

# ログイン
vercel login
```

#### Step 2: プロジェクトの初期化

```bash
cd /path/to/n225-option-signal

# Vercelプロジェクトとして初期化
vercel
```

質問に以下のように回答:
- Set up and deploy? → **Y**
- Which scope? → 自分のアカウント選択
- Link to existing project? → **N**
- Project name? → **n225-option-signal**
- In which directory? → **./**
- Override settings? → **N**

#### Step 3: 本番デプロイ

```bash
# 本番環境へデプロイ
vercel --prod
```

### 3. GitHub連携による自動デプロイ

#### Step 1: GitHubリポジトリの作成

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/n225-option-signal.git
git push -u origin main
```

#### Step 2: Vercel Dashboardでの設定

1. [Vercel Dashboard](https://vercel.com/dashboard)にアクセス
2. 「Add New Project」をクリック
3. GitHubリポジトリを選択
4. プロジェクト設定:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

#### Step 3: 環境変数の設定

Vercel Dashboardで「Settings」→「Environment Variables」:

```
NEXT_PUBLIC_APP_NAME=N225 Option Signal
NODE_ENV=production
```

#### Step 4: デプロイ

「Deploy」ボタンをクリックして自動デプロイ開始

---

## 🌐 Netlifyへのデプロイ

### 1. Netlifyへのデプロイ手順

#### Step 1: next.config.jsの設定

```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // 静的エクスポート
  images: {
    unoptimized: true
  }
};

module.exports = nextConfig;
```

#### Step 2: ビルドとエクスポート

```bash
npm run build
```

#### Step 3: Netlify CLIでデプロイ

```bash
# Netlify CLIのインストール
npm install -g netlify-cli

# ログイン
netlify login

# デプロイ
netlify deploy --prod --dir=out
```

### 2. GitHub連携

#### Step 1: netlify.tomlの作成

```toml
[build]
  command = "npm run build"
  publish = "out"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Step 2: Netlify Dashboardでの設定

1. [Netlify Dashboard](https://app.netlify.com/)にアクセス
2. 「Add new site」→「Import an existing project」
3. GitHubリポジトリを選択
4. ビルド設定:
   - **Build command**: `npm run build`
   - **Publish directory**: `out`

---

## 🔧 環境変数の管理

### ローカル環境

```bash
# .env.local
NEXT_PUBLIC_APP_NAME=N225 Option Signal
NEXT_PUBLIC_API_ENDPOINT=http://localhost:3000/api
```

### 本番環境（Vercel）

Vercel Dashboard で設定:
- `NEXT_PUBLIC_APP_NAME`
- その他必要な環境変数

### 環境変数のサンプル

```bash
# .env.example
NEXT_PUBLIC_APP_NAME=N225 Option Signal
NEXT_PUBLIC_API_ENDPOINT=

# 本番環境でのみ必要
# DATABASE_URL=
# API_KEY=
```

---

## 📊 パフォーマンスチェック

### Lighthouse スコア確認

```bash
# Lighthouse CI のインストール
npm install -g @lhci/cli

# スコア測定
lhci autorun --config=lighthouserc.json
```

### lighthouserc.json

```json
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000"],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.9}],
        "categories:accessibility": ["error", {"minScore": 0.9}],
        "categories:best-practices": ["error", {"minScore": 0.9}],
        "categories:seo": ["error", {"minScore": 0.9}]
      }
    }
  }
}
```

---

## 🔍 デプロイ前チェックリスト

### 必須項目

- [ ] `npm run build` が成功する
- [ ] `npm run lint` でエラーなし
- [ ] 型チェック（`npm run type-check`）でエラーなし
- [ ] `.env.example` が最新
- [ ] README.md が更新済み
- [ ] 不要なコンソールログを削除

### 推奨項目

- [ ] テストが全て通過
- [ ] Lighthouse スコア 90以上
- [ ] モバイル対応確認
- [ ] エラーハンドリングの確認
- [ ] ローディング状態の実装

---

## 🚨 トラブルシューティング

### ビルドエラー

```bash
# キャッシュクリア
rm -rf .next node_modules
npm install
npm run build
```

### デプロイ後の404エラー

Next.js App Routerの場合、`next.config.js`を確認:

```javascript
module.exports = {
  // トレイリングスラッシュ
  trailingSlash: true,
  
  // リダイレクト設定
  async redirects() {
    return []
  }
};
```

### API Routesが動かない

Vercel の場合、Serverless Functions の制限を確認:
- タイムアウト: 10秒（Hobby plan）
- メモリ: 1024MB
- ペイロードサイズ: 4.5MB

---

## 📈 継続的デプロイ（CI/CD）

### GitHub Actions

`.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build
        
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 🌍 カスタムドメインの設定

### Vercelでの設定

1. Vercel Dashboard → Settings → Domains
2. 「Add Domain」をクリック
3. ドメイン名を入力（例: `n225-signals.com`）
4. DNSレコードを設定:
   ```
   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

### SSL証明書

Vercelは自動的にLet's Encrypt証明書を発行します。

---

## 📱 モバイル対応確認

### レスポンシブテスト

```bash
# Chrome DevTools のデバイスモード
# または実機でテスト
```

### 主要デバイス

- iPhone SE (375×667)
- iPhone 12 Pro (390×844)
- iPad (768×1024)
- Desktop (1920×1080)

---

## 🔐 セキュリティ

### HTTPSの強制

```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          }
        ]
      }
    ];
  }
};
```

### セキュリティヘッダー

```javascript
// next.config.js
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  }
];
```

---

## 📊 アナリティクス設定（オプション）

### Vercel Analytics

```bash
npm install @vercel/analytics
```

```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

---

## 🔄 ロールバック手順

### Vercelでのロールバック

1. Vercel Dashboard → Deployments
2. 前のデプロイを選択
3. 「Promote to Production」をクリック

### Git経由でのロールバック

```bash
# 前のコミットに戻す
git revert HEAD
git push origin main

# または特定のコミットに戻す
git reset --hard <commit-hash>
git push -f origin main
```

---

## 📝 変更履歴

| 日付 | バージョン | 変更内容 | 担当者 |
|------|----------|---------|--------|
| 2025-11-17 | 1.0.0 | 初版作成 | Claude |
