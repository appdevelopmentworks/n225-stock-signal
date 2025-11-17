/**
 * 移動平均線（Moving Average）計算
 */

/**
 * 単純移動平均（SMA）の計算
 * @param prices - 価格の配列
 * @param period - 計算期間
 * @returns SMA値の配列
 */
export function calculateSMA(prices: number[], period: number): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);

  for (let i = period - 1; i < prices.length; i++) {
    const window = prices.slice(i - period + 1, i + 1);
    const sum = window.reduce((acc, val) => acc + val, 0);
    result[i] = sum / period;
  }

  return result;
}

/**
 * 複数期間の移動平均を計算
 * @param prices - 価格の配列
 * @param periods - 計算期間の配列
 * @returns 期間ごとのMA値のマップ
 */
export function calculateMultipleMA(
  prices: number[],
  periods: number[] = [5, 20, 60, 200]
): Record<string, number[]> {
  const result: Record<string, number[]> = {};

  for (const period of periods) {
    result[`ma${period}`] = calculateSMA(prices, period);
  }

  return result;
}

/**
 * MA5乖離率の計算
 * @param prices - 価格の配列
 * @param ma5 - MA5の配列
 * @returns MA5乖離率の配列（%）
 */
export function calculateMA5Ratio(prices: number[], ma5: number[]): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);

  for (let i = 0; i < prices.length; i++) {
    if (!isNaN(ma5[i]) && ma5[i] !== 0) {
      result[i] = ((prices[i] - ma5[i]) / ma5[i]) * 100;
    }
  }

  return result;
}

/**
 * 指数移動平均（EMA）の計算
 * @param prices - 価格の配列
 * @param period - 計算期間
 * @returns EMA値の配列
 */
export function calculateEMA(prices: number[], period: number): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);
  const multiplier = 2 / (period + 1);

  // 最初のEMAはSMAを使用
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  result[period - 1] = sum / period;

  // その後はEMA計算
  for (let i = period; i < prices.length; i++) {
    result[i] = (prices[i] - result[i - 1]) * multiplier + result[i - 1];
  }

  return result;
}
