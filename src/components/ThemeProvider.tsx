'use client';

import { useEffect } from 'react';
import { useSettingsStore } from '@/store/settingsStore';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isDarkMode = useSettingsStore((state) => state.isDarkMode);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return <>{children}</>;
}
