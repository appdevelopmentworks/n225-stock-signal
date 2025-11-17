# クイックスタートガイド

## 🚀 開発サーバーの起動

```bash
cd C:\Users\hartm\Desktop\n225-option-signal
npm run dev
```

ブラウザで開く:
- **URL**: http://localhost:3000
- （ポートが使用中の場合は自動的に3001, 3002等に変更されます）

## 📦 主なコマンド

```bash
# 開発サーバー起動
npm run dev

# プロダクションビルド
npm run build

# プロダクションサーバー起動
npm start

# 型チェック
npm run type-check

# リント
npm run lint
```

## 🎯 現在の機能

### ✅ 動作中
- RCI指標計算（5期間・9期間）
- ボリンジャーバンド計算
- 移動平均線（MA5, MA20, MA60, MA200）
- CALLシグナル検出（4段階）
- PUTシグナル検出（2条件）
- 市場データ表示
- シグナル統計表示

### ⚠️ モックデータ使用中
現在は開発用のランダムデータを使用しています。
実際の市場データを使用するには、Yahoo Finance APIの統合が必要です。

## 🔧 トラブルシューティング

### エラー: `Cannot find module './586.js'`

**解決方法**:
```bash
# .nextフォルダを削除
rm -rf .next

# サーバー再起動
npm run dev
```

### ポート3000が使用中

サーバーは自動的に利用可能なポート（3001, 3002等）を使用します。
起動時のメッセージでURLを確認してください。

### TypeScriptエラー

```bash
# 型チェックを実行
npm run type-check

# エラーがあれば修正後、再度実行
```

## 📊 設定

### プリセット設定

現在利用可能なプリセット:
1. **n225-swing** - 日経225スイングトレード（推奨）
2. **n225-day** - 日経225デイトレード
3. **conservative** - 保守的設定
4. **aggressive** - アグレッシブ設定

設定は `src/lib/presets.ts` で定義されています。

### カスタム閾値

設定を変更するには:
1. `src/store/settingsStore.ts` でデフォルト値を編集
2. または、UIでの設定変更機能を実装（将来実装予定）

## 📁 重要なファイル

```
src/
├── app/page.tsx              # メインページ
├── app/api/data/route.ts     # データ取得API
├── app/api/signals/route.ts  # シグナル生成API
├── lib/indicators/           # テクニカル指標
├── lib/signals/              # シグナル生成
└── store/settingsStore.ts    # 設定管理
```

## ⚠️ 免責事項

このツールは**教育および研究目的**で提供されています。
実際の投資判断には使用しないでください。
投資は自己責任で行ってください。

---

**作成日**: 2025-11-17
**バージョン**: 1.0.0
