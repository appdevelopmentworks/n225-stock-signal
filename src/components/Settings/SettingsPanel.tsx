'use client';

import React, { useState } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { getPresetList } from '@/lib/presets';
import { Settings } from 'lucide-react';

export default function SettingsPanel() {
  const settings = useSettingsStore();
  const presets = getPresetList();
  const [isOpen, setIsOpen] = useState(false);

  const handlePresetChange = (presetName: string) => {
    settings.loadPreset(presetName);
  };

  const handleCustomChange = (key: string, value: number) => {
    settings.updateSettings({ [key]: value });
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* ヘッダー */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Settings className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-bold text-gray-900">設定</h3>
        </div>
        <span className="text-gray-500">
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {/* 設定内容 */}
      {isOpen && (
        <div className="px-6 py-4 border-t space-y-6">
          {/* プリセット選択 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              プリセット設定
            </label>
            <select
              value={settings.preset}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {presets.map((preset) => (
                <option key={preset.name} value={preset.name}>
                  {preset.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-sm text-gray-500">
              {presets.find((p) => p.name === settings.preset)?.description}
            </p>
          </div>

          {/* 表示期間 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              表示期間（日数）
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="30"
                max="365"
                step="1"
                value={settings.displayDays}
                onChange={(e) => handleCustomChange('displayDays', parseInt(e.target.value))}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                style={{
                  WebkitAppearance: 'none',
                }}
              />
              <span className="text-sm font-medium text-gray-900 w-16 text-right">
                {settings.displayDays}日
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>30日</span>
              <span>365日</span>
            </div>
          </div>

          {/* CALLシグナル閾値 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">CALLシグナル閾値（RCI）</h4>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                基本閾値（通常シグナル）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="-100"
                  max="-70"
                  step="1"
                  value={settings.rciThreshold}
                  onChange={(e) => handleCustomChange('rciThreshold', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 w-16 text-right">
                  {settings.rciThreshold}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                強力閾値（強力シグナル）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="-100"
                  max="-85"
                  step="1"
                  value={settings.rciStrongThreshold}
                  onChange={(e) => handleCustomChange('rciStrongThreshold', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 w-16 text-right">
                  {settings.rciStrongThreshold}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                超強力閾値（超強力シグナル）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="-100"
                  max="-95"
                  step="1"
                  value={settings.rciExtremeThreshold}
                  onChange={(e) => handleCustomChange('rciExtremeThreshold', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 w-16 text-right">
                  {settings.rciExtremeThreshold}
                </span>
              </div>
            </div>
          </div>

          {/* PUTシグナル閾値 */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">PUTシグナル閾値</h4>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                MA5乖離率（%）
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.05"
                  value={settings.ma5RatioThreshold}
                  onChange={(e) => handleCustomChange('ma5RatioThreshold', parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 w-16 text-right">
                  {settings.ma5RatioThreshold.toFixed(2)}%
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Z値閾値
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="2"
                  max="5"
                  step="0.5"
                  value={settings.zThreshold}
                  onChange={(e) => handleCustomChange('zThreshold', parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-900 w-16 text-right">
                  {settings.zThreshold.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          {/* リセットボタン */}
          <div className="pt-4 border-t">
            <button
              onClick={() => settings.reset()}
              className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              デフォルトに戻す
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
