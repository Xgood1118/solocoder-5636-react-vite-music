import { PlayerSettings, VisualizerType, RepeatMode } from '../../types/audio';
import { EQPresetName } from '../../types/equalizer';

const SETTINGS_KEY = 'music_player_settings';
const EQ_SETTINGS_KEY = 'music_player_eq_settings';
const CUSTOM_PRESETS_KEY = 'music_player_custom_presets';
const LAST_SONG_KEY = 'music_player_last_song';

const DEFAULT_SETTINGS: PlayerSettings & { visualizerType: VisualizerType; showLyrics: boolean; karaokeMode: boolean; desktopLyrics: boolean } = {
  volume: 0.7,
  playbackRate: 1,
  pitch: 0,
  isShuffle: false,
  repeatMode: 'all',
  crossfadeDuration: 0.5,
  gapless: true,
  visualizerType: 'bar',
  showLyrics: true,
  karaokeMode: false,
  desktopLyrics: false,
};

interface EQSavedData {
  gains: number[];
  currentPreset: EQPresetName;
}

interface CustomPreset {
  name: string;
  gains: number[];
}

export function loadSettings(): typeof DEFAULT_SETTINGS {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Partial<typeof DEFAULT_SETTINGS>): void {
  try {
    const current = loadSettings();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...settings }));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function loadEQSettings(): EQSavedData | null {
  try {
    const saved = localStorage.getItem(EQ_SETTINGS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load EQ settings:', e);
  }
  return null;
}

export function saveEQSettings(gains: number[], preset: EQPresetName): void {
  try {
    localStorage.setItem(EQ_SETTINGS_KEY, JSON.stringify({ gains, currentPreset: preset }));
  } catch (e) {
    console.error('Failed to save EQ settings:', e);
  }
}

export function loadCustomPresets(): CustomPreset[] {
  try {
    const saved = localStorage.getItem(CUSTOM_PRESETS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load custom presets:', e);
  }
  return [];
}

export function saveCustomPreset(preset: CustomPreset): void {
  try {
    const presets = loadCustomPresets();
    const existingIndex = presets.findIndex(p => p.name === preset.name);
    if (existingIndex >= 0) {
      presets[existingIndex] = preset;
    } else {
      presets.push(preset);
    }
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(presets));
  } catch (e) {
    console.error('Failed to save custom preset:', e);
  }
}

export function deleteCustomPreset(name: string): void {
  try {
    const presets = loadCustomPresets().filter(p => p.name !== name);
    localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(presets));
  } catch (e) {
    console.error('Failed to delete custom preset:', e);
  }
}

export function saveLastSong(songId: string, position: number): void {
  try {
    localStorage.setItem(LAST_SONG_KEY, JSON.stringify({ songId, position }));
  } catch (e) {
    console.error('Failed to save last song:', e);
  }
}

export function loadLastSong(): { songId: string; position: number } | null {
  try {
    const saved = localStorage.getItem(LAST_SONG_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load last song:', e);
  }
  return null;
}
