export interface EQBand {
  frequency: number;
  type: BiquadFilterType;
  gain: number;
  label: string;
}

export interface EQPreset {
  name: string;
  gains: number[];
}

export type EQPresetName = 
  | 'flat'
  | 'pop'
  | 'rock'
  | 'classical'
  | 'jazz'
  | 'electronic'
  | 'vocal'
  | 'bassBoost'
  | 'trebleBoost'
  | 'custom';

export const EQ_FREQUENCIES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

export const EQ_TYPES: BiquadFilterType[] = [
  'lowshelf',
  'peaking',
  'peaking',
  'peaking',
  'peaking',
  'peaking',
  'peaking',
  'peaking',
  'peaking',
  'highshelf',
];

export const EQ_LABELS = ['32Hz', '64Hz', '125Hz', '250Hz', '500Hz', '1kHz', '2kHz', '4kHz', '8kHz', '16kHz'];

export const EQ_PRESETS: Record<EQPresetName, EQPreset> = {
  flat: {
    name: 'Flat',
    gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  pop: {
    name: '流行',
    gains: [3, 2, 1, -1, -2, -1, 1, 2, 3, 3],
  },
  rock: {
    name: '摇滚',
    gains: [5, 4, 3, 1, -1, -1, 1, 3, 4, 5],
  },
  classical: {
    name: '古典',
    gains: [2, 1, 0, 0, 0, 0, 0, 0, 1, 2],
  },
  jazz: {
    name: '爵士',
    gains: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3],
  },
  electronic: {
    name: '电子',
    gains: [4, 3, 2, 0, -2, 0, 2, 3, 4, 4],
  },
  vocal: {
    name: '人声',
    gains: [-2, -1, 0, 2, 4, 4, 3, 2, 1, 0],
  },
  bassBoost: {
    name: '低音增强',
    gains: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0],
  },
  trebleBoost: {
    name: '高音增强',
    gains: [0, 0, 0, 0, 0, 1, 2, 4, 5, 6],
  },
  custom: {
    name: '自定义',
    gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
};
