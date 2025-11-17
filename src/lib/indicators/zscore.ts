/**
 * Z値（Z-Score）計算
 * 価格が平均からどれだけ標準偏差分離れているかを示す指標
 */

import { calculateSMA } from './ma';

/**
 * 標準偏差の計算
 * @param values - 値の配列
 * @param mean - 平均値
 * @returns 標準偏差
 */
function calculateStdDev(values: number[], mean: number): number {
  const squaredDiffs = values.map((val) => Math.pow(val - mean, 2));
  const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
  return Math.sqrt(variance);
}

/**
 * Z値の計算
 * @param prices - 価格の配列
 * @param period - 計算期間（デフォルト: 20）
 * @returns Z値の配列
 */
export function calculateZScore(prices: number[], period: number = 20): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);
  const ma = calculateSMA(prices, period);

  for (let i = period - 1; i < prices.length; i++) {
    const window = prices.slice(i - period + 1, i + 1);
    const mean = ma[i];
    const stdDev = calculateStdDev(window, mean);

    if (stdDev !== 0) {
      result[i] = (prices[i] - mean) / stdDev;
    }
  }

  return result;
}

/**
 * 標準偏差の配列を計算
 * @param prices - 価格の配列
 * @param period - 計算期間
 * @returns 標準偏差の配列
 */
export function calculateStdDevArray(prices: number[], period: number = 20): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);
  const ma = calculateSMA(prices, period);

  for (let i = period - 1; i < prices.length; i++) {
    const window = prices.slice(i - period + 1, i + 1);
    result[i] = calculateStdDev(window, ma[i]);
  }

  return result;
}
