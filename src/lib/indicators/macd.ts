/**
 * MACD（Moving Average Convergence Divergence）計算
 */

import { calculateEMA } from './ma';

/**
 * MACD計算
 * @param prices - 価格の配列
 * @param fastPeriod - 短期EMAの期間（デフォルト: 12）
 * @param slowPeriod - 長期EMAの期間（デフォルト: 26）
 * @param signalPeriod - シグナル線の期間（デフォルト: 9）
 * @returns MACD、シグナル、ヒストグラムの配列
 */
export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): {
  macd: number[];
  signal: number[];
  histogram: number[];
} {
  const fastEMA = calculateEMA(prices, fastPeriod);
  const slowEMA = calculateEMA(prices, slowPeriod);

  // MACD線 = 短期EMA - 長期EMA
  const macd: number[] = new Array(prices.length).fill(NaN);
  for (let i = 0; i < prices.length; i++) {
    if (!isNaN(fastEMA[i]) && !isNaN(slowEMA[i])) {
      macd[i] = fastEMA[i] - slowEMA[i];
    }
  }

  // シグナル線 = MACDのEMA
  const signal = calculateEMA(
    macd.map((val) => (isNaN(val) ? 0 : val)),
    signalPeriod
  );

  // ヒストグラム = MACD - シグナル
  const histogram: number[] = new Array(prices.length).fill(NaN);
  for (let i = 0; i < prices.length; i++) {
    if (!isNaN(macd[i]) && !isNaN(signal[i])) {
      histogram[i] = macd[i] - signal[i];
    }
  }

  return { macd, signal, histogram };
}
