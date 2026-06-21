import { create } from 'zustand';
import { EQ_PRESETS, EQPresetName, EQ_FREQUENCIES } from '../types/equalizer';
import { loadEQSettings, saveEQSettings, loadCustomPresets, saveCustomPreset, deleteCustomPreset } from '../utils/storage/storage';

interface CustomPreset {
  name: string;
  gains: number[];
}

interface EqualizerStore {
  gains: number[];
  currentPreset: EQPresetName;
  customPresets: CustomPreset[];
  enabled: boolean;

  setGain: (index: number, gain: number) => void;
  setAllGains: (gains: number[]) => void;
  applyPreset: (presetName: EQPresetName) => void;
  saveAsCustomPreset: (name: string) => void;
  deleteCustomPreset: (name: string) => void;
  setEnabled: (enabled: boolean) => void;
  resetToFlat: () => void;
  loadFromStorage: () => void;
}

const initialGains = new Array(EQ_FREQUENCIES.length).fill(0);

export const useEqualizerStore = create<EqualizerStore>((set, get) => ({
  gains: initialGains,
  currentPreset: 'flat',
  customPresets: [],
  enabled: true,

  setGain: (index: number, gain: number) => {
    set((state) => {
      const newGains = [...state.gains];
      newGains[index] = gain;
      saveEQSettings(newGains, 'custom');
      return { gains: newGains, currentPreset: 'custom' };
    });
  },

  setAllGains: (gains: number[]) => {
    saveEQSettings(gains, 'custom');
    set({ gains, currentPreset: 'custom' });
  },

  applyPreset: (presetName: EQPresetName) => {
    const preset = EQ_PRESETS[presetName];
    if (preset) {
      saveEQSettings(preset.gains, presetName);
      set({ gains: [...preset.gains], currentPreset: presetName });
    }
  },

  saveAsCustomPreset: (name: string) => {
    const { gains, customPresets } = get();
    const preset = { name, gains: [...gains] };
    saveCustomPreset(preset);
    set({
      customPresets: [...customPresets.filter(p => p.name !== name), preset],
    });
  },

  deleteCustomPreset: (name: string) => {
    deleteCustomPreset(name);
    set((state) => ({
      customPresets: state.customPresets.filter(p => p.name !== name),
    }));
  },

  setEnabled: (enabled: boolean) => set({ enabled }),

  resetToFlat: () => {
    const flatGains = new Array(EQ_FREQUENCIES.length).fill(0);
    saveEQSettings(flatGains, 'flat');
    set({ gains: flatGains, currentPreset: 'flat' });
  },

  loadFromStorage: () => {
    const saved = loadEQSettings();
    const customPresets = loadCustomPresets();
    if (saved) {
      set({
        gains: saved.gains,
        currentPreset: saved.currentPreset,
        customPresets,
      });
    } else {
      set({ customPresets });
    }
  },
}));
