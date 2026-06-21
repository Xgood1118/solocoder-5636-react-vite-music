export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  coverUrl?: string;
  filePath?: string;
  fileSize: number;
  fileType: string;
  dateAdded: number;
  playCount: number;
  favorite: boolean;
  url?: string;
  lrc?: string;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

export interface PlayHistory {
  songId: string;
  playedAt: number;
  duration: number;
}

export type RepeatMode = 'none' | 'one' | 'all';

export type VisualizerType = 'bar' | 'wave' | 'ring' | 'particle';

export interface PlayerSettings {
  volume: number;
  playbackRate: number;
  pitch: number;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  crossfadeDuration: number;
  gapless: boolean;
  visualizerType: VisualizerType;
  showLyrics: boolean;
  karaokeMode: boolean;
  desktopLyrics: boolean;
}

export interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  pitch: number;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  currentSong: Song | null;
  playlist: Song[];
  currentIndex: number;
  crossfadeDuration: number;
  gapless: boolean;
  abLoop: {
    enabled: boolean;
    aTime: number | null;
    bTime: number | null;
  };
}

export interface PlayerActions {
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  setPitch: (pitch: number) => void;
  toggleShuffle: () => void;
  setRepeatMode: (mode: RepeatMode) => void;
  setSong: (song: Song) => void;
  setPlaylist: (songs: Song[]) => void;
  addToQueue: (song: Song) => void;
  setABLoop: (enabled: boolean, aTime?: number | null, bTime?: number | null) => void;
  setGapless: (gapless: boolean) => void;
  setCrossfadeDuration: (duration: number) => void;
}
