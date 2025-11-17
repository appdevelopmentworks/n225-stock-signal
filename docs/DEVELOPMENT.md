# 開発ガイド - n225-option-signal

**プロジェクト名**: n225-option-signal  
**最終更新**: 2025-11-17

---

## 🚀 クイックスタート

### 1. 前提条件

- Node.js 18.x以上
- npm または yarn
- Git

### 2. セットアップ

```bash
# 1. リポジトリのクローン（または作成）
cd C:\Users\hartm\Desktop\n225-option-signal

# 2. 依存パッケージのインストール
npm install

# 3. 開発サーバーの起動
npm run dev

# ブラウザで http://localhost:3000 を開く
```

---

## 📦 プロジェクト構造

```
n225-option-signal/
├── src/
│   ├── app/                    # Next.js 15 App Router
│   ├── components/             # Reactコンポーネント
│   ├── lib/                    # コアロジック
│   ├── hooks/                  # カスタムフック
│   ├── store/                  # 状態管理
│   └── types/                  # TypeScript型定義
├── public/                     # 静的ファイル
├── docs/                       # ドキュメント
└── package.json
```

---

## 🛠️ 開発コマンド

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

# テスト
npm test

# テスト（ウォッチモード）
npm run test:watch

# E2Eテスト
npm run test:e2e
```

---

## 💻 開発の流れ

### Step 1: 型定義の作成

新しい機能を追加する前に、まず型定義を作成します。

```typescript
// src/types/signals.ts

export type SignalStrength = 
  | 'EXTREME' 
  | 'VERY_STRONG' 
  | 'STRONG' 
  | 'MODERATE' 
  | 'NONE';

export interface CALLSignal {
  date: Date;
  price: number;
  rci5: number;
  strength: SignalStrength;
  confidence: number;
  expectedDays: string;
}
```

### Step 2: ロジックの実装

型定義に基づいてロジックを実装します。

```typescript
// src/lib/signals/call.ts

import { CALLSignal, SignalStrength } from '@/types';

export function generateCALLSignals(
  data: MarketData,
  settings: Settings
): CALLSignal[] {
  // 実装...
}
```

### Step 3: テストの作成

```typescript
// src/lib/signals/__tests__/call.test.ts

import { generateCALLSignals } from '../call';

describe('generateCALLSignals', () => {
  it('should generate EXTREME signal when RCI <= -100', () => {
    const data = createMockData({ rci5: [-100] });
    const signals = generateCALLSignals(data, defaultSettings);
    
    expect(signals[0].strength).toBe('EXTREME');
    expect(signals[0].confidence).toBe(95);
  });
});
```

### Step 4: コンポーネントの作成

```typescript
// src/components/SignalCard/SignalCard.tsx

'use client';

import { CALLSignal } from '@/types';

interface SignalCardProps {
  signal: CALLSignal;
}

export function SignalCard({ signal }: SignalCardProps) {
  return (
    <div className="p-4 bg-white rounded-lg shadow">
      {/* UI実装 */}
    </div>
  );
}
```

### Step 5: ストーリーブックの作成（オプション）

```typescript
// src/components/SignalCard/SignalCard.stories.tsx

import type { Meta, StoryObj } from '@storybook/react';
import { SignalCard } from './SignalCard';

const meta: Meta<typeof SignalCard> = {
  title: 'Components/SignalCard',
  component: SignalCard,
};

export default meta;
type Story = StoryObj<typeof SignalCard>;

export const Extreme: Story = {
  args: {
    signal: {
      date: new Date(),
      price: 39000,
      rci5: -100,
      strength: 'EXTREME',
      confidence: 95,
      expectedDays: '1-3日以内'
    }
  }
};
```

---

## 🎨 コーディング規約

### TypeScript

```typescript
// ✅ 良い例
export interface User {
  id: string;
  name: string;
  email: string;
}

export function createUser(data: Partial<User>): User {
  return {
    id: generateId(),
    name: data.name ?? '',
    email: data.email ?? ''
  };
}

// ❌ 悪い例
export function createUser(data: any) {
  return {
    id: generateId(),
    name: data.name || '',
    email: data.email || ''
  };
}
```

### React Components

```typescript
// ✅ 良い例 - 関数コンポーネント + TypeScript
interface Props {
  title: string;
  onClose: () => void;
}

export function Modal({ title, onClose }: Props) {
  return (
    <div>
      <h2>{title}</h2>
      <button onClick={onClose}>Close</button>
    </div>
  );
}

// ❌ 悪い例
export function Modal(props: any) {
  return (
    <div>
      <h2>{props.title}</h2>
      <button onClick={props.onClose}>Close</button>
    </div>
  );
}
```

### ファイル命名規則

```
- コンポーネント: PascalCase (SignalCard.tsx)
- ユーティリティ: camelCase (formatDate.ts)
- 型定義: camelCase (market.ts)
- 定数: UPPER_SNAKE_CASE (PRESETS.ts)
```

---

## 🧪 テスト戦略

### 単体テスト

```typescript
// src/lib/indicators/__tests__/rci.test.ts

import { calculateRCI } from '../rci';

describe('calculateRCI', () => {
  it('should return array of same length as input', () => {
    const prices = [100, 101, 102, 103, 104];
    const rci = calculateRCI(prices, 5);
    expect(rci).toHaveLength(5);
  });
  
  it('should return NaN for first length-1 values', () => {
    const prices = [100, 101, 102, 103, 104];
    const rci = calculateRCI(prices, 5);
    expect(rci.slice(0, 4).every(isNaN)).toBe(true);
  });
  
  it('should calculate RCI correctly for uptrend', () => {
    const prices = [100, 101, 102, 103, 104];
    const rci = calculateRCI(prices, 5);
    expect(rci[4]).toBeGreaterThan(90);
  });
});
```

### コンポーネントテスト

```typescript
// src/components/SignalCard/__tests__/SignalCard.test.tsx

import { render, screen } from '@testing-library/react';
import { SignalCard } from '../SignalCard';

describe('SignalCard', () => {
  it('should display EXTREME signal correctly', () => {
    const signal = {
      date: new Date(),
      price: 39000,
      rci5: -100,
      strength: 'EXTREME',
      confidence: 95,
      expectedDays: '1-3日以内'
    };
    
    render(<SignalCard signal={signal} />);
    
    expect(screen.getByText(/超強力/)).toBeInTheDocument();
    expect(screen.getByText(/95%/)).toBeInTheDocument();
  });
});
```

---

## 🐛 デバッグ

### Next.js DevTools

```typescript
// next.config.js
module.exports = {
  reactStrictMode: true,
  // 開発時のデバッグ情報を有効化
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};
```

### コンソールログ

```typescript
// 開発時のみログ出力
if (process.env.NODE_ENV === 'development') {
  console.log('Debug:', data);
}

// より詳細なログ
console.log({
  component: 'SignalCard',
  signal,
  timestamp: new Date().toISOString()
});
```

### React Developer Tools

ブラウザ拡張機能をインストール:
- Chrome: React Developer Tools
- Firefox: React Developer Tools

---

## 📚 よく使うパターン

### カスタムフック

```typescript
// src/hooks/useMarketData.ts

import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';

export function useMarketData(ticker: string, period: string) {
  const { data, error, isLoading } = useSWR(
    `/api/data?ticker=${ticker}&period=${period}`,
    fetcher,
    {
      refreshInterval: 3600000, // 1時間
      revalidateOnFocus: false
    }
  );
  
  return {
    data,
    isLoading,
    isError: error
  };
}
```

### Zustand Store

```typescript
// src/store/settingsStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme })
    }),
    {
      name: 'n225-settings'
    }
  )
);
```

---

## 🎯 パフォーマンス最適化

### メモ化

```typescript
import { useMemo, memo } from 'react';

// コンポーネントのメモ化
export const ExpensiveComponent = memo(function ExpensiveComponent({ data }) {
  return <div>{/* ... */}</div>;
});

// 計算のメモ化
export function Chart({ data }) {
  const processedData = useMemo(() => {
    return expensiveCalculation(data);
  }, [data]);
  
  return <div>{/* ... */}</div>;
}
```

### 動的インポート

```typescript
import dynamic from 'next/dynamic';

const Chart = dynamic(() => import('@/components/Chart'), {
  loading: () => <div>Loading...</div>,
  ssr: false // クライアントサイドのみで描画
});
```

---

## 🚨 トラブルシューティング

### よくあるエラー

#### 1. TypeScriptエラー

```bash
# 型チェック
npm run type-check

# 型定義の再生成
npm run generate-types
```

#### 2. ビルドエラー

```bash
# キャッシュクリア
rm -rf .next
npm run dev
```

#### 3. 依存関係エラー

```bash
# node_modules削除して再インストール
rm -rf node_modules package-lock.json
npm install
```

---

## 📖 参考リソース

### 公式ドキュメント
- [Next.js 15](https://nextjs.org/docs)
- [React 18](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)

### プロジェクトドキュメント
- [要求定義書](./REQUIREMENTS.md)
- [技術仕様書](./TECHNICAL_SPEC.md)
- [ロジック仕様書](./LOGIC_SPEC.md)
- [デプロイガイド](./DEPLOYMENT.md)

---

## 🤝 コントリビューション

1. 新しいブランチを作成
2. 変更を実装
3. テストを追加/更新
4. コミット
5. プルリクエスト作成

---

## 📝 変更履歴

| 日付 | バージョン | 変更内容 | 担当者 |
|------|----------|---------|--------|
| 2025-11-17 | 1.0.0 | 初版作成 | Claude |
