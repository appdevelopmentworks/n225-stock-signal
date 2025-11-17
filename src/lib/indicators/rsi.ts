/**
 * RSI（Relative Strength Index）計算
 */

/**
 * RSI計算
 * @param prices - 価格の配列
 * @param period - 計算期間（デフォルト: 14）
 * @returns RSI値の配列（0-100）
 */
export function calculateRSI(prices: number[], period: number = 14): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);

  if (prices.length < period + 1) {
    return result;
  }

  // 価格変化を計算
  const changes: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  // 最初のRSを計算（単純平均）
  let avgGain = 0;
  let avgLoss = 0;

  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) {
      avgGain += changes[i];
    } else {
      avgLoss += Math.abs(changes[i]);
    }
  }

  avgGain /= period;
  avgLoss /= period;

  // 最初のRSI
  if (avgLoss === 0) {
    result[period] = 100;
  } else {
    const rs = avgGain / avgLoss;
    result[period] = 100 - 100 / (1 + rs);
  }

  // その後のRSI（指数移動平均を使用）
  for (let i = period + 1; i < prices.length; i++) {
    const change = changes[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    if (avgLoss === 0) {
      result[i] = 100;
    } else {
      const rs = avgGain / avgLoss;
      result[i] = 100 - 100 / (1 + rs);
    }
  }

  return result;
}

/**
 * 複数期間のRSIを計算
 * @param prices - 価格の配列
 * @param periods - 計算期間の配列
 * @returns 期間ごとのRSI値のマップ
 */
export function calculateMultipleRSI(
  prices: number[],
  periods: number[] = [5, 9, 14]
): Record<string, number[]> {
  const result: Record<string, number[]> = {};

  for (const period of periods) {
    result[`rsi${period}`] = calculateRSI(prices, period);
  }

  return result;
}
