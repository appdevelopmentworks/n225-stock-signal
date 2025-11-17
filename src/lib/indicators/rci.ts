/**
 * RCI（Rank Correlation Index）計算
 *
 * スピアマンの順位相関係数を応用した指標
 * -100 ～ +100 の範囲で変動
 * -100に近いほど売られすぎ（買いシグナル）
 * +100に近いほど買われすぎ（売りシグナル）
 */

/**
 * RCI計算
 * @param prices - 価格の配列
 * @param length - 計算期間
 * @returns RCI値の配列（-100 ～ +100）
 */
export function calculateRCI(prices: number[], length: number = 9): number[] {
  const result: number[] = new Array(prices.length).fill(NaN);

  for (let i = length - 1; i < prices.length; i++) {
    const window = prices.slice(i - length + 1, i + 1);
    result[i] = rciForWindow(window);
  }

  return result;
}

/**
 * ウィンドウ内のRCI計算
 * @param window - 価格のウィンドウ
 * @returns RCI値
 */
function rciForWindow(window: number[]): number {
  const n = window.length;

  // 価格の順位付け（昇順：低い価格ほど低いランク、urikai.pyと同じ）
  const ranks = getRanks(window);

  // 日付順位（1, 2, 3, ...）古い日付から順に1, 2, 3...
  const dateRanks = Array.from({ length: n }, (_, i) => i + 1);

  // 順位差の二乗和を計算
  let sumSquaredDiff = 0;
  for (let i = 0; i < n; i++) {
    const diff = dateRanks[i] - ranks[i];
    sumSquaredDiff += diff * diff;
  }

  // スピアマンの順位相関係数の計算式
  const rci = (1 - (6 * sumSquaredDiff) / (n * (n * n - 1))) * 100;

  return rci;
}

/**
 * 価格配列の順位を取得
 * urikai.pyと同じ方法: rank(method="first")
 * Pandasのrank()は昇順（低い値ほど低いランク）
 * 同じ値の場合、最初に現れた順序で順位を付ける
 *
 * @param values - 価格の配列
 * @returns 順位の配列
 */
function getRanks(values: number[]): number[] {
  // インデックスと値をペアにして、値で昇順ソート（同値の場合は元のインデックス順）
  const indexed = values.map((value, index) => ({ value, index }));
  indexed.sort((a, b) => {
    if (a.value !== b.value) {
      return a.value - b.value;  // 昇順: 低い価格ほど低いランク
    }
    // 同値の場合は元のインデックス順（"first"メソッド）
    return a.index - b.index;
  });

  const ranks = new Array(values.length);

  // 順位を割り当てる（1-based）
  for (let i = 0; i < indexed.length; i++) {
    ranks[indexed[i].index] = i + 1;
  }

  return ranks;
}

/**
 * 複数期間のRCIを計算
 * @param prices - 価格の配列
 * @param periods - 計算期間の配列
 * @returns 期間ごとのRCI値のマップ
 */
export function calculateMultipleRCI(
  prices: number[],
  periods: number[] = [5, 9]
): Record<string, number[]> {
  const result: Record<string, number[]> = {};

  for (const period of periods) {
    result[`rci${period}`] = calculateRCI(prices, period);
  }

  return result;
}
