// TypeScript型定義 - n225-option-signal

/**
 * シグナルの強度
 */
export type SignalStrength = 'EXTREME' | 'VERY_STRONG' | 'STRONG' | 'MODERATE' | 'NONE';

/**
 * 市場データの型
 */
export interface MarketData {
  dates: Date[];
  open: number[];
  high: number[];
  low: number[];
  close: number[];
  volume: number[];

  // 銘柄情報
  longName?: string;
  shortName?: string;

  // テクニカル指標
  rci5: number[];
  rci9: number[];
  rsi5: number[];
  rsi9: number[];

  // 移動平均線
  ma5: number[];
  ma20: number[];
  ma60: number[];
  ma200: number[];

  // ボリンジャーバンド
  upperBand: number[];
  middleBand: number[];
  lowerBand: number[];

  // その他の指標
  macd: number[];
  macdSignal: number[];
  macdHistogram: number[];
  zScore: number[];
  ma5Ratio: number[];
}

/**
 * CALLシグナル（買いオプション）
 */
export interface CALLSignal {
  date: Date;
  price: number;
  rci5: number;
  strength: SignalStrength;
  confidence: number;
  expectedDays: string;
}

/**
 * PUTシグナル（売りオプション）
 */
export interface PUTSignal {
  date: Date;
  price: number;
  zScore: number;
  ma5Ratio: number;
  condition: 'BB_MA5' | 'Z_SCORE';
}

/**
 * シグナルコレクション
 */
export interface Signals {
  call: CALLSignal[];
  put: PUTSignal[];
}

/**
 * 設定の型
 */
export interface Settings {
  // RCI閾値
  rciThreshold: number;
  rciStrongThreshold: number;
  rciExtremeThreshold: number;

  // PUT閾値
  ma5RatioThreshold: number;
  zThreshold: number;

  // RSI設定
  rsiPeriod1: number; // 短期RSI期間（デフォルト: 5）
  rsiPeriod2: number; // 長期RSI期間（デフォルト: 14）

  // MACD設定
  macdFast: number;   // 短期EMA（デフォルト: 12）
  macdSlow: number;   // 長期EMA（デフォルト: 26）
  macdSignal: number; // シグナル線（デフォルト: 9）

  // ボリンジャーバンド設定
  bollingerPeriod: number;
  bollingerStdDev: number;

  // 表示設定
  displayDays: number;
  theme: 'light' | 'dark';

  // プリセット
  preset: string;
}

/**
 * プリセット設定の型
 */
export interface Preset {
  name: string;
  label: string;
  description: string;
  settings: Omit<Settings, 'preset'>;
}

/**
 * API レスポンスの型
 */
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * チャートデータポイント
 */
export interface ChartDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma5?: number;
  ma20?: number;
  ma60?: number;
  ma200?: number;
  upperBand?: number;
  middleBand?: number;
  lowerBand?: number;
  rci5?: number;
  rci9?: number;
  rsi5?: number;
  rsi9?: number;
}

/**
 * 統計情報
 */
export interface Statistics {
  totalCallSignals: number;
  totalPutSignals: number;
  callByStrength: Record<SignalStrength, number>;
  averageCallInterval: number;
  averagePutInterval: number;
  latestCallDate?: Date;
  latestPutDate?: Date;
}

/**
 * マーケット情報カード用の型
 */
export interface MarketInfo {
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  rci5: number;
  zScore: number;
  ma5Ratio: number;
  volume: number;
  lastUpdate: Date;
}
