/**
 * 設定用のZustand Store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings } from '@/types';
import { DEFAULT_SETTINGS, PRESETS } from '@/lib/presets';

interface SettingsState extends Settings {
  // アクション
  updateSettings: (settings: Partial<Settings>) => void;
  loadPreset: (presetName: string) => void;
  reset: () => void;
}

const defaultState: Settings = {
  ...DEFAULT_SETTINGS,
  preset: 'n225-swing',
};

/**
 * 設定ストア
 */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultState,

      /**
       * 設定を更新
       */
      updateSettings: (settings: Partial<Settings>) => {
        set((state) => ({
          ...state,
          ...settings,
        }));
      },

      /**
       * プリセットを読み込み
       */
      loadPreset: (presetName: string) => {
        const preset = PRESETS[presetName];
        if (preset) {
          set({
            ...preset.settings,
            preset: presetName,
          });
        }
      },

      /**
       * デフォルト設定にリセット
       */
      reset: () => {
        set(defaultState);
      },
    }),
    {
      name: 'n225-settings', // localStorage key
    }
  )
);
