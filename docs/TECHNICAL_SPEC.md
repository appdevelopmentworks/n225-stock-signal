# 技術仕様書 - n225-option-signal

**プロジェクト名**: n225-option-signal  
**バージョン**: 1.0.0  
**最終更新**: 2025-11-17

---

## 1. アーキテクチャ概要

### 1.1 システム構成図

```
┌─────────────────────────────────────────┐
│          クライアント（ブラウザ）          │
│  ┌───────────────────────────────────┐  │
│  │     Next.js 15 App Router        │  │
│  │  ┌────────────┬──────────────┐   │  │
│  │  │ React UI   │  State       │   │  │
│  │  │ Components │  Management  │   │  │
│  │  └────────────┴──────────────┘   │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
                   ↓ HTTP
┌─────────────────────────────────────────┐
│        Next.js API Routes (Server)      │
│  ┌───────────────────────────────────┐  │
│  │  /api/data/route.ts               │  │
│  │  - データ取得・キャッシング        │  │
│  │                                    │  │
│  │  /api/signals/route.ts            │  │
│  │  - テクニカル指標計算              │  │
│  │  - シグナル生成                    │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
                   ↓
┌─────────────────────────────────────────┐
│         外部API（Yahoo Finance）         │
│         - OHLCV データ取得              │
└─────────────────────────────────────────┘
```

### 1.2 レイヤー構成

```
┌─────────────────────────────────┐
│  Presentation Layer             │  ← React Components (UI)
├─────────────────────────────────┤
│  Application Layer              │  ← Business Logic (hooks, utils)
├─────────────────────────────────┤
│  Domain Layer                   │  ← Core Logic (indicators, signals)
├─────────────────────────────────┤
│  Infrastructure Layer           │  ← External APIs, Storage
└─────────────────────────────────┘
```

---

## 2. 技術スタック詳細

### 2.1 コア技術

| カテゴリ | 技術 | バージョン | 用途 |
|---------|------|----------|------|
| Framework | Next.js | 15.x | フルスタックフレームワーク |
| Runtime | Node.js | 18.x以上 | サーバーサイド実行環境 |
| Language | TypeScript | 5.x | 型安全な開発 |
| Package Manager | npm/yarn | 最新 | 依存関係管理 |

### 2.2 フロントエンド

| ライブラリ | バージョン | 用途 |
|-----------|----------|------|
| React | 18.x | UIライブラリ |
| Tailwind CSS | 3.x | スタイリング |
| Recharts | 2.x | チャート描画 |
| Zustand | 4.x | 状態管理 |
| date-fns | 3.x | 日付操作 |
| lucide-react | 最新 | アイコン |

### 2.3 データフェッチング

```typescript
// SWRを使用したデータフェッチング
import useSWR from 'swr'

const { data, error, isLoading } = useSWR(
  `/api/data?ticker=^N225&period=1y`,
  fetcher,
  {
    refreshInterval: 3600000, // 1時間
    revalidateOnFocus: false
  }
)
```

### 2.4 バックエンドAPI

**オプション1: Yahoo Finance API（直接）**
- ブラウザから直接アクセス
- CORS制限に注意

**オプション2: Next.js API Route経由**
- サーバーサイドでyfinanceを実行
- Pythonバックエンドへのプロキシ

**推奨: オプション2**

---

## 3. ディレクトリ構造

```
n225-option-signal/
├── src/
│   ├── app/                        # Next.js 15 App Router
│   │   ├── layout.tsx              # ルートレイアウト
│   │   ├── page.tsx                # ホームページ
│   │   ├── globals.css             # グローバルスタイル
│   │   └── api/                    # API Routes
│   │       ├── data/
│   │       │   └── route.ts        # データ取得API
│   │       └── signals/
│   │           └── route.ts        # シグナル生成API
│   │
│   ├── components/                 # Reactコンポーネント
│   │   ├── Chart/
│   │   │   ├── CandlestickChart.tsx
│   │   │   ├── RCIChart.tsx
│   │   │   ├── VolumeChart.tsx
│   │   │   └── index.ts
│   │   ├── Dashboard/
│   │   │   ├── MarketInfoCard.tsx
│   │   │   ├── SignalCard.tsx
│   │   │   ├── StatisticsPanel.tsx
│   │   │   └── index.ts
│   │   ├── ControlPanel/
│   │   │   ├── PresetSelector.tsx
│   │   │   ├── CustomSettings.tsx
│   │   │   └── index.ts
│   │   └── ui/                     # 再利用可能なUIコンポーネント
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Select.tsx
│   │       └── index.ts
│   │
│   ├── lib/                        # コアロジック
│   │   ├── indicators/
│   │   │   ├── rci.ts              # RCI計算
│   │   │   ├── bollinger.ts        # ボリンジャーバンド
│   │   │   ├── ma.ts               # 移動平均線
│   │   │   ├── rsi.ts              # RSI
│   │   │   ├── macd.ts             # MACD
│   │   │   └── index.ts
│   │   ├── signals/
│   │   │   ├── call.ts             # CALLシグナル生成
│   │   │   ├── put.ts              # PUTシグナル生成
│   │   │   └── index.ts
│   │   ├── data/
│   │   │   ├── fetcher.ts          # データ取得
│   │   │   └── cache.ts            # キャッシング
│   │   ├── presets.ts              # プリセット設定
│   │   └── utils.ts                # ユーティリティ関数
│   │
│   ├── hooks/                      # カスタムReact Hooks
│   │   ├── useMarketData.ts
│   │   ├── useSignals.ts
│   │   ├── useSettings.ts
│   │   └── index.ts
│   │
│   ├── store/                      # 状態管理（Zustand）
│   │   ├── settingsStore.ts
│   │   ├── dataStore.ts
│   │   └── index.ts
│   │
│   └── types/                      # TypeScript型定義
│       ├── market.ts               # 市場データ型
│       ├── signals.ts              # シグナル型
│       ├── settings.ts             # 設定型
│       └── index.ts
│
├── public/                         # 静的ファイル
│   ├── favicon.ico
│   └── images/
│
├── docs/                           # ドキュメント
│   ├── REQUIREMENTS.md
│   ├── TECHNICAL_SPEC.md (このファイル)
│   ├── API_SPEC.md
│   ├── COMPONENTS_SPEC.md
│   ├── LOGIC_SPEC.md
│   ├── DEVELOPMENT.md
│   └── DEPLOYMENT.md
│
├── .env.local                      # 環境変数（ローカル）
├── .env.example                    # 環境変数サンプル
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
└── README.md
```

---

## 4. コアロジック実装

### 4.1 RCI計算（TypeScript版）

```typescript
// src/lib/indicators/rci.ts

/**
 * Rank Correlation Index (RCI) の計算
 * 
 * @param prices - 価格の配列
 * @param length - 計算期間
 * @returns RCI値（-100 ～ +100）
 */
export function calculateRCI(prices: number[], length: number = 9): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);
  
  for (let i = length - 1; i < prices.length; i++) {
    const window = prices.slice(i - length + 1, i + 1);
    result[i] = rciForWindow(window);
  }
  
  return result;
}

function rciForWindow(window: number[]): number {
  const n = window.length;
  
  // 価格の順位付け
  const ranks = getRanks(window);
  
  // 日付順位（1, 2, 3, ...）
  const dateRanks = Array.from({ length: n }, (_, i) => i + 1);
  
  // 順位差の二乗和を計算
  let sumSquaredDiff = 0;
  for (let i = 0; i < n; i++) {
    const diff = dateRanks[i] - ranks[i];
    sumSquaredDiff += diff * diff;
  }
  
  // RCI計算式
  return (1 - (6 * sumSquaredDiff) / (n * (n * n - 1))) * 100;
}

function getRanks(values: number[]): number[] {
  const indexed = values.map((value, index) => ({ value, index }));
  indexed.sort((a, b) => a.value - b.value);
  
  const ranks = new Array(values.length);
  for (let i = 0; i < indexed.length; i++) {
    ranks[indexed[i].index] = i + 1;
  }
  
  return ranks;
}
```

### 4.2 CALLシグナル生成

```typescript
// src/lib/signals/call.ts

import { MarketData, CALLSignal, SignalStrength } from '@/types';

export function generateCALLSignals(
  data: MarketData,
  thresholds: {
    basic: number;      // -90
    strong: number;     // -95
    extreme: number;    // -100
  }
): CALLSignal[] {
  const signals: CALLSignal[] = [];
  
  for (let i = 0; i < data.rci5.length; i++) {
    const rci = data.rci5[i];
    
    if (isNaN(rci)) continue;
    
    const strength = getSignalStrength(rci, thresholds);
    
    if (strength !== 'NONE') {
      signals.push({
        date: data.dates[i],
        price: data.low[i],
        rci5: rci,
        strength,
        confidence: getConfidence(strength),
        expectedDays: getExpectedDays(strength)
      });
    }
  }
  
  return signals;
}

function getSignalStrength(
  rci: number,
  thresholds: { basic: number; strong: number; extreme: number }
): SignalStrength {
  if (rci <= thresholds.extreme) return 'EXTREME';
  if (rci <= thresholds.strong) return 'VERY_STRONG';
  if (rci <= thresholds.basic) return 'STRONG';
  if (rci <= -80) return 'MODERATE';
  return 'NONE';
}

function getConfidence(strength: SignalStrength): number {
  const confidenceMap = {
    EXTREME: 95,
    VERY_STRONG: 85,
    STRONG: 75,
    MODERATE: 60,
    NONE: 0
  };
  return confidenceMap[strength];
}

function getExpectedDays(strength: SignalStrength): string {
  const daysMap = {
    EXTREME: '1-3日以内',
    VERY_STRONG: '2-4日',
    STRONG: '3-5日',
    MODERATE: '不明',
    NONE: ''
  };
  return daysMap[strength];
}
```

### 4.3 PUTシグナル生成

```typescript
// src/lib/signals/put.ts

import { MarketData, PUTSignal } from '@/types';

export function generatePUTSignals(
  data: MarketData,
  settings: {
    ma5RatioThreshold: number;  // 0.15
    zThreshold: number;          // 3.0
  }
): PUTSignal[] {
  const signals: PUTSignal[] = [];
  
  for (let i = 1; i < data.close.length; i++) {
    // 条件1: ボリンジャーバンド突破 + MA5乖離率
    const upperBandBreak = 
      data.high[i] >= data.upperBand[i] &&
      data.high[i - 1] < data.upperBand[i - 1];
    
    const condition1 = 
      upperBandBreak && 
      data.ma5Ratio[i] > settings.ma5RatioThreshold;
    
    // 条件2: 極端なZ値
    const condition2 = data.zScore[i] > settings.zThreshold;
    
    if (condition1 || condition2) {
      signals.push({
        date: data.dates[i],
        price: data.high[i],
        zScore: data.zScore[i],
        ma5Ratio: data.ma5Ratio[i],
        condition: condition1 ? 'BB_MA5' : 'Z_SCORE'
      });
    }
  }
  
  return signals;
}
```

---

## 5. 状態管理

### 5.1 Zustand Store

```typescript
// src/store/settingsStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  // RCI閾値
  rciThreshold: number;
  rciStrongThreshold: number;
  rciExtremeThreshold: number;
  
  // PUT閾値
  ma5RatioThreshold: number;
  zThreshold: number;
  
  // 表示設定
  displayDays: number;
  theme: 'light' | 'dark';
  
  // プリセット
  preset: string;
  
  // アクション
  updateSettings: (settings: Partial<SettingsState>) => void;
  loadPreset: (presetName: string) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      // デフォルト値（日経225スイングトレード）
      rciThreshold: -90,
      rciStrongThreshold: -95,
      rciExtremeThreshold: -100,
      ma5RatioThreshold: 0.15,
      zThreshold: 3.0,
      displayDays: 180,
      theme: 'light',
      preset: 'n225-swing',
      
      updateSettings: (settings) => set((state) => ({ ...state, ...settings })),
      
      loadPreset: (presetName) => {
        const preset = PRESETS[presetName];
        if (preset) {
          set({ ...preset, preset: presetName });
        }
      },
      
      reset: () => set(defaultSettings)
    }),
    {
      name: 'n225-settings' // localStorage key
    }
  )
);
```

---

## 6. API設計

### 6.1 データ取得API

```typescript
// src/app/api/data/route.ts

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const ticker = searchParams.get('ticker') || '^N225';
  const period = searchParams.get('period') || '1y';
  
  try {
    // Yahoo Finance APIからデータ取得
    const data = await fetchMarketData(ticker, period);
    
    return NextResponse.json({
      success: true,
      data
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
```

### 6.2 シグナル生成API

```typescript
// src/app/api/signals/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { generateCALLSignals, generatePUTSignals } from '@/lib/signals';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { data, settings } = body;
  
  try {
    const callSignals = generateCALLSignals(data, settings);
    const putSignals = generatePUTSignals(data, settings);
    
    return NextResponse.json({
      success: true,
      signals: {
        call: callSignals,
        put: putSignals
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
```

---

## 7. スタイリング

### 7.1 Tailwind CSS設定

```typescript
// tailwind.config.ts

import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          // ... 省略
          900: '#0c4a6e'
        },
        signal: {
          call: {
            moderate: '#fbbf24',
            strong: '#84cc16',
            veryStrong: '#22c55e',
            extreme: '#15803d'
          },
          put: '#ef4444'
        }
      }
    }
  },
  plugins: []
};

export default config;
```

---

## 8. パフォーマンス最適化

### 8.1 コード分割

```typescript
// 動的インポート
const Chart = dynamic(() => import('@/components/Chart'), {
  loading: () => <ChartSkeleton />,
  ssr: false
});
```

### 8.2 画像最適化

```typescript
import Image from 'next/image';

<Image
  src="/logo.png"
  alt="N225 Option Signal"
  width={200}
  height={50}
  priority
/>
```

### 8.3 メモ化

```typescript
import { memo, useMemo } from 'react';

const ExpensiveComponent = memo(({ data }) => {
  const processedData = useMemo(() => {
    return heavyCalculation(data);
  }, [data]);
  
  return <div>{/* ... */}</div>;
});
```

---

## 9. テスト戦略

### 9.1 単体テスト

```bash
# Jest + React Testing Library
npm run test
```

### 9.2 E2Eテスト

```bash
# Playwright
npm run test:e2e
```

### 9.3 カバレッジ目標

- コアロジック: 80%以上
- コンポーネント: 60%以上
- API Routes: 70%以上

---

## 10. デプロイ設定

### 10.1 Vercel設定

```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["hnd1"]
}
```

### 10.2 環境変数

```bash
# .env.example
NEXT_PUBLIC_APP_NAME=N225 Option Signal
NEXT_PUBLIC_API_ENDPOINT=https://api.example.com
```

---

## 11. 変更履歴

| 日付 | バージョン | 変更内容 | 担当者 |
|------|----------|---------|--------|
| 2025-11-17 | 1.0.0 | 初版作成 | Claude |
