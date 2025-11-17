/**
 * プリセット設定
 */

import type { Preset, Settings } from '@/types';

/**
 * デフォルト設定（日経225スイングトレード）
 */
export const DEFAULT_SETTINGS: Omit<Settings, 'preset'> = {
  rciThreshold: -89,
  rciStrongThreshold: -95,
  rciExtremeThreshold: -100,
  ma5RatioThreshold: 0.15,
  zThreshold: 3.0,
  rsiPeriod1: 5,
  rsiPeriod2: 14,
  macdFast: 12,
  macdSlow: 26,
  macdSignal: 9,
  bollingerPeriod: 20,
  bollingerStdDev: 2,
  displayDays: 60,
  theme: 'light',
};

/**
 * プリセット定義
 */
export const PRESETS: Record<string, Preset> = {
  'n225-swing': {
    name: 'n225-swing',
    label: '日経225スイングトレード（推奨）',
    description: 'urikai.pyのロジックをベースにした標準設定',
    settings: {
      rciThreshold: -89,
      rciStrongThreshold: -95,
      rciExtremeThreshold: -100,
      ma5RatioThreshold: 0.15,
      zThreshold: 3.0,
      rsiPeriod1: 5,
      rsiPeriod2: 14,
      macdFast: 12,
      macdSlow: 26,
      macdSignal: 9,
      bollingerPeriod: 20,
      bollingerStdDev: 2,
      displayDays: 60,
      theme: 'light',
    },
  },
  'n225-day': {
    name: 'n225-day',
    label: '日経225デイトレード',
    description: 'より短期の取引向けの設定',
    settings: {
      rciThreshold: -85,
      rciStrongThreshold: -92,
      rciExtremeThreshold: -98,
      ma5RatioThreshold: 0.12,
      zThreshold: 2.5,
      rsiPeriod1: 5,
      rsiPeriod2: 14,
      macdFast: 12,
      macdSlow: 26,
      macdSignal: 9,
      bollingerPeriod: 20,
      bollingerStdDev: 2,
      displayDays: 60,
      theme: 'light',
    },
  },
  conservative: {
    name: 'conservative',
    label: '保守的設定',
    description: 'より確実なシグナルのみを検出',
    settings: {
      rciThreshold: -95,
      rciStrongThreshold: -98,
      rciExtremeThreshold: -100,
      ma5RatioThreshold: 0.2,
      zThreshold: 3.5,
      rsiPeriod1: 5,
      rsiPeriod2: 14,
      macdFast: 12,
      macdSlow: 26,
      macdSignal: 9,
      bollingerPeriod: 20,
      bollingerStdDev: 2,
      displayDays: 180,
      theme: 'light',
    },
  },
  aggressive: {
    name: 'aggressive',
    label: 'アグレッシブ設定',
    description: 'より多くのシグナルを検出（リスク高）',
    settings: {
      rciThreshold: -80,
      rciStrongThreshold: -88,
      rciExtremeThreshold: -95,
      ma5RatioThreshold: 0.1,
      zThreshold: 2.5,
      rsiPeriod1: 5,
      rsiPeriod2: 14,
      macdFast: 12,
      macdSlow: 26,
      macdSignal: 9,
      bollingerPeriod: 20,
      bollingerStdDev: 2,
      displayDays: 180,
      theme: 'light',
    },
  },
};

/**
 * プリセット一覧を取得
 * @returns プリセットの配列
 */
export function getPresetList(): Preset[] {
  return Object.values(PRESETS);
}

/**
 * プリセットを名前で取得
 * @param name - プリセット名
 * @returns プリセット（存在しない場合はデフォルト）
 */
export function getPresetByName(name: string): Preset {
  return PRESETS[name] || PRESETS['n225-swing'];
}

/**
 * 設定がプリセットと一致するかチェック
 * @param settings - 設定
 * @param presetName - プリセット名
 * @returns 一致するかどうか
 */
export function isPresetSettings(
  settings: Omit<Settings, 'preset'>,
  presetName: string
): boolean {
  const preset = PRESETS[presetName];
  if (!preset) return false;

  return (
    settings.rciThreshold === preset.settings.rciThreshold &&
    settings.rciStrongThreshold === preset.settings.rciStrongThreshold &&
    settings.rciExtremeThreshold === preset.settings.rciExtremeThreshold &&
    settings.ma5RatioThreshold === preset.settings.ma5RatioThreshold &&
    settings.zThreshold === preset.settings.zThreshold
  );
}
