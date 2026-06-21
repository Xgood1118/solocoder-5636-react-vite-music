import { create } from 'zustand';
import { VisualizerType } from '../types/audio';
import { loadSettings, saveSettings } from '../utils/storage/storage';

interface SettingsStore {
  visualizerType: VisualizerType;
  showLyrics: boolean;
  karaokeMode: boolean;
  desktopLyrics: boolean;
  showEqualizer: boolean;
  showPlaylist: boolean;
  showSettings: boolean;

  setVisualizerType: (type: VisualizerType) => void;
  setShowLyrics: (show: boolean) => void;
  setKaraokeMode: (enabled: boolean) => void;
  setDesktopLyrics: (enabled: boolean) => void;
  setShowEqualizer: (show: boolean) => void;
  setShowPlaylist: (show: boolean) => void;
  setShowSettings: (show: boolean) => void;
  toggleShowEqualizer: () => void;
  toggleShowPlaylist: () => void;
  toggleShowSettings: () => void;

  loadFromStorage: () => void;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  visualizerType: 'bar',
  showLyrics: true,
  karaokeMode: false,
  desktopLyrics: false,
  showEqualizer: false,
  showPlaylist: false,
  showSettings: false,

  setVisualizerType: (type) => {
    set({ visualizerType: type });
    saveSettings({ visualizerType: type });
  },

  setShowLyrics: (show) => {
    set({ showLyrics: show });
    saveSettings({ showLyrics: show });
  },

  setKaraokeMode: (enabled) => {
    set({ karaokeMode: enabled });
    saveSettings({ karaokeMode: enabled });
  },

  setDesktopLyrics: (enabled) => set({ desktopLyrics: enabled }),

  setShowEqualizer: (show) => set({ showEqualizer: show }),

  setShowPlaylist: (show) => set({ showPlaylist: show }),

  setShowSettings: (show) => set({ showSettings: show }),

  toggleShowEqualizer: () => set((state) => ({ showEqualizer: !state.showEqualizer })),

  toggleShowPlaylist: () => set((state) => ({ showPlaylist: !state.showPlaylist })),

  toggleShowSettings: () => set((state) => ({ showSettings: !state.showSettings })),

  loadFromStorage: () => {
    const settings = loadSettings();
    set({
      visualizerType: settings.visualizerType,
      showLyrics: settings.showLyrics,
      karaokeMode: settings.karaokeMode,
      desktopLyrics: settings.desktopLyrics,
    });
  },
}));
