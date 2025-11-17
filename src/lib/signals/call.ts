/**
 * CALLシグナル（買いオプション）生成ロジック
 *
 * RCI指標に基づいて4段階の買いシグナルを検出
 * urikai.pyのロジック: tmpbuysig = rci5 <= -89
 * - 超強力（EXTREME）: RCI ≤ -100（信頼度95%、1-3日以内上昇予想）
 * - 強力（VERY_STRONG）: RCI ≤ -95（信頼度85%、2-4日上昇予想）
 * - 通常（STRONG）: RCI ≤ -89（信頼度75%、3-5日上昇予想）
 * - 検討（MODERATE）: RCI ≤ -80（信頼度60%、注目レベル）
 */

import type { CALLSignal, SignalStrength } from '@/types';

interface CALLSignalThresholds {
  basic: number; // -89 (urikai.pyに合わせて変更)
  strong: number; // -95
  extreme: number; // -100
}

/**
 * CALLシグナルを生成
 * @param dates - 日付の配列
 * @param low - 安値の配列
 * @param rci5 - RCI5期間の配列
 * @param thresholds - 閾値設定
 * @returns CALLシグナルの配列
 */
export function generateCALLSignals(
  dates: Date[],
  low: number[],
  rci5: number[],
  thresholds: CALLSignalThresholds = {
    basic: -89,
    strong: -95,
    extreme: -100,
  }
): CALLSignal[] {
  const signals: CALLSignal[] = [];

  for (let i = 0; i < rci5.length; i++) {
    const rci = rci5[i];

    if (isNaN(rci)) continue;

    const strength = getSignalStrength(rci, thresholds);

    if (strength !== 'NONE') {
      signals.push({
        date: dates[i],
        price: low[i],
        rci5: rci,
        strength,
        confidence: getConfidence(strength),
        expectedDays: getExpectedDays(strength),
      });
    }
  }

  return signals;
}

/**
 * RCI値からシグナル強度を判定
 * @param rci - RCI値
 * @param thresholds - 閾値設定
 * @returns シグナル強度
 */
function getSignalStrength(
  rci: number,
  thresholds: CALLSignalThresholds
): SignalStrength {
  if (rci <= thresholds.extreme) return 'EXTREME';
  if (rci <= thresholds.strong) return 'VERY_STRONG';
  if (rci <= thresholds.basic) return 'STRONG';
  // MODERATEレベルはbasicより10緩い閾値を使用（例: basic=-90の場合、-80以下でMODERATE）
  const moderateThreshold = thresholds.basic + 10;
  if (rci <= moderateThreshold) return 'MODERATE';
  return 'NONE';
}

/**
 * シグナル強度から信頼度を取得
 * @param strength - シグナル強度
 * @returns 信頼度（%）
 */
function getConfidence(strength: SignalStrength): number {
  const confidenceMap: Record<SignalStrength, number> = {
    EXTREME: 95,
    VERY_STRONG: 85,
    STRONG: 75,
    MODERATE: 60,
    NONE: 0,
  };
  return confidenceMap[strength];
}

/**
 * シグナル強度から予想上昇期間を取得
 * @param strength - シグナル強度
 * @returns 予想期間
 */
function getExpectedDays(strength: SignalStrength): string {
  const daysMap: Record<SignalStrength, string> = {
    EXTREME: '1-3日以内',
    VERY_STRONG: '2-4日',
    STRONG: '3-5日',
    MODERATE: '5-7日',
    NONE: '',
  };
  return daysMap[strength];
}

/**
 * シグナル強度から色を取得（UI用）
 * @param strength - シグナル強度
 * @returns Tailwind CSSクラス名
 */
export function getSignalColor(strength: SignalStrength): string {
  const colorMap: Record<SignalStrength, string> = {
    EXTREME: 'text-signal-call-extreme',
    VERY_STRONG: 'text-signal-call-veryStrong',
    STRONG: 'text-signal-call-strong',
    MODERATE: 'text-signal-call-moderate',
    NONE: 'text-gray-400',
  };
  return colorMap[strength];
}

/**
 * シグナル強度から背景色を取得（UI用）
 * @param strength - シグナル強度
 * @returns Tailwind CSSクラス名
 */
export function getSignalBgColor(strength: SignalStrength): string {
  const bgColorMap: Record<SignalStrength, string> = {
    EXTREME: 'bg-signal-call-extreme',
    VERY_STRONG: 'bg-signal-call-veryStrong',
    STRONG: 'bg-signal-call-strong',
    MODERATE: 'bg-signal-call-moderate',
    NONE: 'bg-gray-200',
  };
  return bgColorMap[strength];
}

/**
 * シグナル強度からラベルを取得
 * @param strength - シグナル強度
 * @returns ラベル文字列
 */
export function getSignalLabel(strength: SignalStrength): string {
  const labelMap: Record<SignalStrength, string> = {
    EXTREME: '🔥 超強力',
    VERY_STRONG: '💪 強力',
    STRONG: '✅ 通常',
    MODERATE: '⚠️ 検討',
    NONE: '',
  };
  return labelMap[strength];
}

/**
 * 最新のCALLシグナルを取得
 * @param signals - CALLシグナルの配列
 * @returns 最新のシグナル（存在しない場合はnull）
 */
export function getLatestCALLSignal(signals: CALLSignal[]): CALLSignal | null {
  if (signals.length === 0) return null;
  return signals[signals.length - 1];
}

/**
 * 強度別のシグナル数を集計
 * @param signals - CALLシグナルの配列
 * @returns 強度別のカウント
 */
export function countSignalsByStrength(
  signals: CALLSignal[]
): Record<SignalStrength, number> {
  const counts: Record<SignalStrength, number> = {
    EXTREME: 0,
    VERY_STRONG: 0,
    STRONG: 0,
    MODERATE: 0,
    NONE: 0,
  };

  for (const signal of signals) {
    counts[signal.strength]++;
  }

  return counts;
}
