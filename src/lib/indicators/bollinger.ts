/**
 * ボリンジャーバンド（Bollinger Bands）計算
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
 * ボリンジャーバンドの計算
 * @param prices - 価格の配列
 * @param period - 計算期間（デフォルト: 20）
 * @param stdDevMultiplier - 標準偏差の乗数（デフォルト: 2）
 * @returns ボリンジャーバンド（上限、中央、下限）
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDevMultiplier: number = 2
): {
  upper: number[];
  middle: number[];
  lower: number[];
} {
  const middle = calculateSMA(prices, period);
  const upper: number[] = new Array(prices.length).fill(NaN);
  const lower: number[] = new Array(prices.length).fill(NaN);

  for (let i = period - 1; i < prices.length; i++) {
    const window = prices.slice(i - period + 1, i + 1);
    const stdDev = calculateStdDev(window, middle[i]);

    upper[i] = middle[i] + stdDevMultiplier * stdDev;
    lower[i] = middle[i] - stdDevMultiplier * stdDev;
  }

  return { upper, middle, lower };
}

/**
 * ボリンジャーバンド突破の検出
 * @param high - 高値の配列
 * @param upperBand - 上限バンドの配列
 * @returns 突破を示すブール値の配列
 */
export function detectBandBreakout(high: number[], upperBand: number[]): boolean[] {
  const breakouts: boolean[] = new Array(high.length).fill(false);

  for (let i = 1; i < high.length; i++) {
    // 前日は突破していないが、当日突破した場合
    const prevBreak = high[i - 1] >= upperBand[i - 1];
    const currBreak = high[i] >= upperBand[i];

    breakouts[i] = !prevBreak && currBreak;
  }

  return breakouts;
}

/**
 * バンド幅（%B）の計算
 * バンド内での価格の位置を0-1で表す（0=下限、1=上限）
 * @param prices - 価格の配列
 * @param upper - 上限バンドの配列
 * @param lower - 下限バンドの配列
 * @returns %Bの配列
 */
export function calculatePercentB(
  prices: number[],
  upper: number[],
  lower: number[]
): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);

  for (let i = 0; i < prices.length; i++) {
    if (!isNaN(upper[i]) && !isNaN(lower[i]) && upper[i] !== lower[i]) {
      result[i] = (prices[i] - lower[i]) / (upper[i] - lower[i]);
    }
  }

  return result;
}

/**
 * バンド幅（Band Width）の計算
 * バンドの広がり具合を表す
 * @param upper - 上限バンドの配列
 * @param lower - 下限バンドの配列
 * @param middle - 中央バンド（SMA）の配列
 * @returns Band Widthの配列
 */
export function calculateBandWidth(
  upper: number[],
  lower: number[],
  middle: number[]
): number[] {
  const result: number[] = new Array(upper.length).fill(NaN);

  for (let i = 0; i < upper.length; i++) {
    if (!isNaN(middle[i]) && middle[i] !== 0) {
      result[i] = ((upper[i] - lower[i]) / middle[i]) * 100;
    }
  }

  return result;
}
