import { create } from 'zustand';
import { Song, RepeatMode, PlayerState, PlayerActions } from '../types/audio';

interface PlayerStore extends PlayerState, PlayerActions {}

const initialState: PlayerState = {
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.7,
  muted: false,
  playbackRate: 1,
  pitch: 0,
  isShuffle: false,
  repeatMode: 'all',
  currentSong: null,
  playlist: [],
  currentIndex: -1,
  crossfadeDuration: 0.5,
  gapless: true,
  abLoop: {
    enabled: false,
    aTime: null,
    bTime: null,
  },
};

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  ...initialState,

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  next: () => {
    const { playlist, currentIndex, isShuffle, repeatMode } = get();
    if (playlist.length === 0) return;

    let nextIndex: number;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= playlist.length) {
        if (repeatMode === 'all') {
          nextIndex = 0;
        } else {
          return;
        }
      }
    }

    set({ currentIndex: nextIndex, currentSong: playlist[nextIndex], currentTime: 0 });
  },

  prev: () => {
    const { playlist, currentIndex, repeatMode, currentTime } = get();
    if (playlist.length === 0) return;

    if (currentTime > 3) {
      set({ currentTime: 0 });
      return;
    }

    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      if (repeatMode === 'all') {
        prevIndex = playlist.length - 1;
      } else {
        prevIndex = 0;
      }
    }

    set({ currentIndex: prevIndex, currentSong: playlist[prevIndex], currentTime: 0 });
  },

  seek: (time: number) => set({ currentTime: time }),

  setVolume: (volume: number) => set({ volume: Math.max(0, Math.min(1, volume)) }),

  toggleMute: () => set((state) => ({ muted: !state.muted })),

  setPlaybackRate: (rate: number) => set({ playbackRate: Math.max(0.5, Math.min(2, rate)) }),

  setPitch: (pitch: number) => set({ pitch }),

  toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),

  setRepeatMode: (mode: RepeatMode) => set({ repeatMode: mode }),

  setSong: (song: Song) => {
    const { playlist } = get();
    const index = playlist.findIndex(s => s.id === song.id);
    set({
      currentSong: song,
      currentIndex: index >= 0 ? index : -1,
      currentTime: 0,
      duration: song.duration,
    });
  },

  setPlaylist: (songs: Song[]) => set({ playlist: songs }),

  addToQueue: (song: Song) => set((state) => ({
    playlist: [...state.playlist, song],
  })),

  setABLoop: (enabled: boolean, aTime?: number | null, bTime?: number | null) => set((state) => ({
    abLoop: {
      enabled,
      aTime: aTime !== undefined ? aTime : state.abLoop.aTime,
      bTime: bTime !== undefined ? bTime : state.abLoop.bTime,
    },
  })),

  setGapless: (gapless: boolean) => set({ gapless }),

  setCrossfadeDuration: (duration: number) => set({ crossfadeDuration: duration }),
}));
