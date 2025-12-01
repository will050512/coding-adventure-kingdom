import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameSettings, EditorMode } from '@/types';

// 教學進度狀態
interface TutorialProgress {
  completedTutorials: Record<string, boolean>;
  lastCompletedAt?: string;
}

interface SettingsState {
  settings: GameSettings;
  tutorialProgress: TutorialProgress;
  
  // Actions
  updateSettings: (settings: Partial<GameSettings>) => void;
  setLanguage: (language: GameSettings['language']) => void;
  setEditorMode: (mode: EditorMode) => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  setVolume: (volume: number) => void;
  togglePython: () => void;
  resetSettings: () => void;
  
  // Tutorial Actions
  markTutorialComplete: (tutorialId: string) => void;
  isTutorialCompleted: (tutorialId: string) => boolean;
  resetTutorials: () => void;
}

const defaultSettings: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  volume: 0.7,
  language: 'zh-TW',
  editorMode: 'blockly',
  pythonEnabled: true,
};

const defaultTutorialProgress: TutorialProgress = {
  completedTutorials: {},
  lastCompletedAt: undefined,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,
      tutorialProgress: defaultTutorialProgress,

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      setLanguage: (language) =>
        set((state) => ({
          settings: { ...state.settings, language },
        })),

      setEditorMode: (editorMode) =>
        set((state) => ({
          settings: { ...state.settings, editorMode },
        })),

      toggleSound: () =>
        set((state) => ({
          settings: { ...state.settings, soundEnabled: !state.settings.soundEnabled },
        })),

      toggleMusic: () =>
        set((state) => ({
          settings: { ...state.settings, musicEnabled: !state.settings.musicEnabled },
        })),

      setVolume: (volume) =>
        set((state) => ({
          settings: { ...state.settings, volume: Math.max(0, Math.min(1, volume)) },
        })),

      togglePython: () =>
        set((state) => ({
          settings: { ...state.settings, pythonEnabled: !state.settings.pythonEnabled },
        })),

      resetSettings: () =>
        set({ settings: defaultSettings }),

      // Tutorial Actions
      markTutorialComplete: (tutorialId: string) =>
        set((state) => ({
          tutorialProgress: {
            ...state.tutorialProgress,
            completedTutorials: {
              ...state.tutorialProgress.completedTutorials,
              [tutorialId]: true,
            },
            lastCompletedAt: new Date().toISOString(),
          },
        })),

      isTutorialCompleted: (tutorialId: string) => {
        return get().tutorialProgress.completedTutorials[tutorialId] === true;
      },

      resetTutorials: () =>
        set({ tutorialProgress: defaultTutorialProgress }),
    }),
    {
      name: 'settings-storage',
    }
  )
);
