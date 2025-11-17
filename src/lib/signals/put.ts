/**
 * PUTシグナル（売りオプション）生成ロジック
 *
 * 2つの条件のいずれかで売りシグナルを検出:
 * 1. ボリンジャーバンド突破 + MA5乖離率 > 0.15%
 * 2. Z値 > 3.0（極端な買われすぎ）
 */

import type { PUTSignal } from '@/types';

interface PUTSignalSettings {
  ma5RatioThreshold: number; // 0.15
  zThreshold: number; // 3.0
}

/**
 * PUTシグナルを生成
 * @param dates - 日付の配列
 * @param high - 高値の配列
 * @param upperBand - ボリンジャーバンド上限の配列
 * @param ma5Ratio - MA5乖離率の配列
 * @param zScore - Z値の配列
 * @param settings - 閾値設定
 * @returns PUTシグナルの配列
 */
export function generatePUTSignals(
  dates: Date[],
  high: number[],
  upperBand: number[],
  ma5Ratio: number[],
  zScore: number[],
  settings: PUTSignalSettings = {
    ma5RatioThreshold: 0.15,
    zThreshold: 3.0,
  }
): PUTSignal[] {
  const signals: PUTSignal[] = [];

  for (let i = 1; i < dates.length; i++) {
    // 条件1: ボリンジャーバンド突破 + MA5乖離率
    const upperBandBreak = detectBandBreakout(high, upperBand, i);
    const condition1 =
      upperBandBreak && ma5Ratio[i] > settings.ma5RatioThreshold;

    // 条件2: 極端なZ値
    const condition2 = zScore[i] > settings.zThreshold;

    if (condition1 || condition2) {
      signals.push({
        date: dates[i],
        price: high[i],
        zScore: zScore[i],
        ma5Ratio: ma5Ratio[i],
        condition: condition1 ? 'BB_MA5' : 'Z_SCORE',
      });
    }
  }

  return signals;
}

/**
 * ボリンジャーバンド突破を検出
 * urikai.pyのロジック: (overbandU != overbandUshift) & (overbandU==True)
 * overbandU = Uperband <= df["High"] （高値がBB上限以上）
 * overbandUshift = overbandU.shift(1) （前日の状態）
 * つまり、前日は高値がBB上限未満だったが、今日は上限以上になった場合
 *
 * @param high - 高値の配列
 * @param upperBand - 上限バンドの配列
 * @param index - 現在のインデックス
 * @returns 突破したかどうか
 */
function detectBandBreakout(
  high: number[],
  upperBand: number[],
  index: number
): boolean {
  if (index === 0) return false;

  // urikai.py: overbandU = Uperband <= df["High"]
  // 前日は高値がBB上限未満、今日は上限以上
  const prevOverBand = upperBand[index - 1] <= high[index - 1];
  const currOverBand = upperBand[index] <= high[index];

  // (overbandU != overbandUshift) & (overbandU==True)
  return !prevOverBand && currOverBand;
}

/**
 * 最新のPUTシグナルを取得
 * @param signals - PUTシグナルの配列
 * @returns 最新のシグナル（存在しない場合はnull）
 */
export function getLatestPUTSignal(signals: PUTSignal[]): PUTSignal | null {
  if (signals.length === 0) return null;
  return signals[signals.length - 1];
}

/**
 * 条件別のシグナル数を集計
 * @param signals - PUTシグナルの配列
 * @returns 条件別のカウント
 */
export function countSignalsByCondition(
  signals: PUTSignal[]
): Record<'BB_MA5' | 'Z_SCORE', number> {
  const counts = {
    BB_MA5: 0,
    Z_SCORE: 0,
  };

  for (const signal of signals) {
    counts[signal.condition]++;
  }

  return counts;
}

/**
 * PUTシグナルの条件ラベルを取得
 * @param condition - シグナル条件
 * @returns ラベル文字列
 */
export function getConditionLabel(condition: 'BB_MA5' | 'Z_SCORE'): string {
  const labelMap = {
    BB_MA5: 'ボリンジャーバンド突破 + MA5乖離率',
    Z_SCORE: 'Z値による極端な買われすぎ',
  };
  return labelMap[condition];
}

/**
 * PUTシグナルの背景色を取得（UI用）
 * @returns Tailwind CSSクラス名
 */
export function getPUTSignalBgColor(): string {
  return 'bg-signal-put';
}

/**
 * PUTシグナルの文字色を取得（UI用）
 * @returns Tailwind CSSクラス名
 */
export function getPUTSignalColor(): string {
  return 'text-signal-put';
}
