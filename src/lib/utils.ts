/**
 * ユーティリティ関数
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Tailwind CSSクラスをマージ
 * @param inputs - クラス名
 * @returns マージされたクラス名
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 数値をフォーマット
 * @param value - 数値
 * @param decimals - 小数点以下の桁数
 * @returns フォーマットされた文字列
 */
export function formatNumber(value: number | null | undefined, decimals: number = 2): string {
  if (value == null || isNaN(value)) return 'N/A';
  return value.toFixed(decimals);
}

/**
 * パーセンテージをフォーマット
 * @param value - 数値（%）
 * @param decimals - 小数点以下の桁数
 * @returns フォーマットされた文字列
 */
export function formatPercent(value: number, decimals: number = 2): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

/**
 * 価格をフォーマット
 * @param value - 価格
 * @returns フォーマットされた文字列
 */
export function formatPrice(value: number | null | undefined): string {
  if (value == null || isNaN(value)) return 'N/A';
  return value.toLocaleString('ja-JP', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * 日付をフォーマット
 * @param date - 日付（Dateオブジェクトまたは文字列）
 * @returns フォーマットされた文字列
 */
export function formatDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

/**
 * 日時をフォーマット
 * @param date - 日付（Dateオブジェクトまたは文字列）
 * @returns フォーマットされた文字列
 */
export function formatDateTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * 配列の最後の要素を取得
 * @param array - 配列
 * @returns 最後の要素
 */
export function last<T>(array: T[]): T | undefined {
  return array[array.length - 1];
}

/**
 * 数値が範囲内かチェック
 * @param value - 数値
 * @param min - 最小値
 * @param max - 最大値
 * @returns 範囲内かどうか
 */
export function inRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

/**
 * 数値を範囲内にクランプ
 * @param value - 数値
 * @param min - 最小値
 * @param max - 最大値
 * @returns クランプされた数値
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * 遅延実行
 * @param ms - 遅延時間（ミリ秒）
 * @returns Promise
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * エラーメッセージを取得
 * @param error - エラー
 * @returns エラーメッセージ
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

/**
 * ダークモード用のチャートカラーを取得
 * @param isDarkMode - ダークモードかどうか
 * @returns チャートカラー設定
 */
export function getChartColors(isDarkMode: boolean) {
  return {
    axis: isDarkMode ? '#9ca3af' : '#4b5563',
    grid: isDarkMode ? '#374151' : '#e5e7eb',
    text: isDarkMode ? '#d1d5db' : '#1f2937',
  };
}
