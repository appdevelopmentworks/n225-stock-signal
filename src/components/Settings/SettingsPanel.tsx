'use client';

import React, { useState, useEffect } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { getPresetList } from '@/lib/presets';
import { Settings, Moon, Sun } from 'lucide-react';

export default function SettingsPanel() {
  const settings = useSettingsStore();
  const presets = getPresetList();
  const [isOpen, setIsOpen] = useState(false);

  // ローカル状態で設定値を管理
  const [localSettings, setLocalSettings] = useState({
    preset: settings.preset,
    displayDays: settings.displayDays,
    rciThreshold: settings.rciThreshold,
    rciStrongThreshold: settings.rciStrongThreshold,
    rciExtremeThreshold: settings.rciExtremeThreshold,
    ma5RatioThreshold: settings.ma5RatioThreshold,
    zThreshold: settings.zThreshold,
    rsiPeriod1: settings.rsiPeriod1,
    rsiPeriod2: settings.rsiPeriod2,
    macdFast: settings.macdFast,
    macdSlow: settings.macdSlow,
    macdSignal: settings.macdSignal,
  });

  // グローバル設定が変更されたらローカル状態も同期
  useEffect(() => {
    setLocalSettings({
      preset: settings.preset,
      displayDays: settings.displayDays,
      rciThreshold: settings.rciThreshold,
      rciStrongThreshold: settings.rciStrongThreshold,
      rciExtremeThreshold: settings.rciExtremeThreshold,
      ma5RatioThreshold: settings.ma5RatioThreshold,
      zThreshold: settings.zThreshold,
      rsiPeriod1: settings.rsiPeriod1,
      rsiPeriod2: settings.rsiPeriod2,
      macdFast: settings.macdFast,
      macdSlow: settings.macdSlow,
      macdSignal: settings.macdSignal,
    });
  }, [settings.preset, settings.displayDays, settings.rciThreshold, settings.rciStrongThreshold, settings.rciExtremeThreshold, settings.ma5RatioThreshold, settings.zThreshold, settings.rsiPeriod1, settings.rsiPeriod2, settings.macdFast, settings.macdSlow, settings.macdSignal]);

  const handlePresetChange = (presetName: string) => {
    settings.loadPreset(presetName);
  };

  const handleLocalChange = (key: string, value: number) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    settings.updateSettings({
      displayDays: localSettings.displayDays,
      rciThreshold: localSettings.rciThreshold,
      rciStrongThreshold: localSettings.rciStrongThreshold,
      rciExtremeThreshold: localSettings.rciExtremeThreshold,
      ma5RatioThreshold: localSettings.ma5RatioThreshold,
      zThreshold: localSettings.zThreshold,
      rsiPeriod1: localSettings.rsiPeriod1,
      rsiPeriod2: localSettings.rsiPeriod2,
      macdFast: localSettings.macdFast,
      macdSlow: localSettings.macdSlow,
      macdSignal: localSettings.macdSignal,
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
      {/* ヘッダー */}
      <div className="flex items-center">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">設定</h3>
          </div>
          <span className="text-gray-500 dark:text-gray-400">
            {isOpen ? '▲' : '▼'}
          </span>
        </button>
        <button
          onClick={settings.toggleDarkMode}
          className="px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-l border-gray-200 dark:border-gray-700"
          title={settings.isDarkMode ? 'ライトモードに切り替え' : 'ダークモードに切り替え'}
        >
          {settings.isDarkMode ? (
            <Sun className="w-5 h-5 text-yellow-500" />
          ) : (
            <Moon className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>

      {/* 設定内容 */}
      {isOpen && (
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 space-y-6">
          {/* プリセット選択 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              プリセット設定
            </label>
            <select
              value={settings.preset}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
            >
              {presets.map((preset) => (
                <option key={preset.name} value={preset.name}>
                  {preset.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {presets.find((p) => p.name === settings.preset)?.description}
            </p>
          </div>

          {/* 表示期間 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              表示期間（日数）
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="30"
                max="365"
                step="1"
                value={localSettings.displayDays}
                onChange={(e) => handleLocalChange('displayDays', parseInt(e.target.value))}
                className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                style={{
                  WebkitAppearance: 'none',
                }}
              />
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                {localSettings.displayDays}日
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>30日</span>
              <span>365日</span>
            </div>
          </div>

          {/* CALLシグナル閾値 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">CALLシグナル閾値（RCI）</h4>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                基本閾値（通常シグナル）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="-100"
                  max="-70"
                  step="1"
                  value={localSettings.rciThreshold}
                  onChange={(e) => handleLocalChange('rciThreshold', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.rciThreshold}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                強力閾値（強力シグナル）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="-100"
                  max="-85"
                  step="1"
                  value={localSettings.rciStrongThreshold}
                  onChange={(e) => handleLocalChange('rciStrongThreshold', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.rciStrongThreshold}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                超強力閾値（超強力シグナル）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="-100"
                  max="-95"
                  step="1"
                  value={localSettings.rciExtremeThreshold}
                  onChange={(e) => handleLocalChange('rciExtremeThreshold', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.rciExtremeThreshold}
                </span>
              </div>
            </div>
          </div>

          {/* PUTシグナル閾値 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">PUTシグナル閾値</h4>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                MA5乖離率（%）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.05"
                  value={localSettings.ma5RatioThreshold}
                  onChange={(e) => handleLocalChange('ma5RatioThreshold', parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.ma5RatioThreshold.toFixed(2)}%
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                Z値閾値
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="2"
                  max="5"
                  step="0.5"
                  value={localSettings.zThreshold}
                  onChange={(e) => handleLocalChange('zThreshold', parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.zThreshold.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* RSI設定 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">RSI設定</h4>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                短期RSI期間
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="3"
                  max="14"
                  step="1"
                  value={localSettings.rsiPeriod1}
                  onChange={(e) => handleLocalChange('rsiPeriod1', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.rsiPeriod1}期間
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                長期RSI期間
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="9"
                  max="30"
                  step="1"
                  value={localSettings.rsiPeriod2}
                  onChange={(e) => handleLocalChange('rsiPeriod2', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.rsiPeriod2}期間
                </span>
              </div>
            </div>
          </div>

          {/* MACD設定 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-gray-100">MACD設定</h4>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                短期EMA期間
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="5"
                  max="20"
                  step="1"
                  value={localSettings.macdFast}
                  onChange={(e) => handleLocalChange('macdFast', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.macdFast}期間
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                長期EMA期間
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="20"
                  max="40"
                  step="1"
                  value={localSettings.macdSlow}
                  onChange={(e) => handleLocalChange('macdSlow', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.macdSlow}期間
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                シグナル線期間
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="5"
                  max="15"
                  step="1"
                  value={localSettings.macdSignal}
                  onChange={(e) => handleLocalChange('macdSignal', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100 w-16 text-right">
                  {localSettings.macdSignal}期間
                </span>
              </div>
            </div>
          </div>

          {/* 適用ボタン */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleApply}
              className="w-full px-4 py-3 text-base font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors mb-3"
            >
              設定を適用
            </button>
            <button
              onClick={() => settings.reset()}
              className="w-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              デフォルトに戻す
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
