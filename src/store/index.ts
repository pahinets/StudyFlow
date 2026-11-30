import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode } from '../shared/lib/theme';

export interface SettingsState {
  theme: ThemeMode;
}

export interface AppState {
  settings: SettingsState;
  setTheme: (theme: ThemeMode) => void;
}

export const STORAGE_KEY = 'studyflow-storage';

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      settings: {
        theme: 'system',
      },
      setTheme: (theme) =>
        set((state) => ({
          settings: {
            ...state.settings,
            theme,
          },
        })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: (state) => ({
        settings: state.settings,
      }),
    },
  ),
);
