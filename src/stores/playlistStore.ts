import { create } from 'zustand';
import { Song, Playlist } from '../types/audio';

type PlaylistTab = 'queue' | 'history' | 'favorites' | 'recommendations' | 'radio';

interface PlaylistStore {
  queue: Song[];
  history: Song[];
  favorites: Song[];
  recommendations: Song[];
  radioSongs: Song[];
  currentTab: PlaylistTab;
  isRadioMode: boolean;

  setCurrentTab: (tab: PlaylistTab) => void;
  addToQueue: (song: Song) => void;
  addToQueueNext: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;

  addToHistory: (song: Song) => void;
  clearHistory: () => void;

  toggleFavorite: (song: Song) => void;
  isFavorite: (songId: string) => boolean;

  setRecommendations: (songs: Song[]) => void;
  setRadioSongs: (songs: Song[]) => void;
  toggleRadioMode: () => void;
}

export const usePlaylistStore = create<PlaylistStore>((set, get) => ({
  queue: [],
  history: [],
  favorites: [],
  recommendations: [],
  radioSongs: [],
  currentTab: 'queue',
  isRadioMode: false,

  setCurrentTab: (tab) => set({ currentTab: tab }),

  addToQueue: (song) => set((state) => ({
    queue: [...state.queue, song],
  })),

  addToQueueNext: (song) => set((state) => {
    const playerState = (window as any).__playerState || { currentIndex: -1 };
    const insertIndex = Math.max(0, playerState.currentIndex + 1);
    const newQueue = [...state.queue];
    newQueue.splice(insertIndex, 0, song);
    return { queue: newQueue };
  }),

  removeFromQueue: (index) => set((state) => ({
    queue: state.queue.filter((_, i) => i !== index),
  })),

  clearQueue: () => set({ queue: [] }),

  reorderQueue: (fromIndex, toIndex) => set((state) => {
    const newQueue = [...state.queue];
    const [removed] = newQueue.splice(fromIndex, 1);
    newQueue.splice(toIndex, 0, removed);
    return { queue: newQueue };
  }),

  addToHistory: (song) => set((state) => {
    const filtered = state.history.filter(s => s.id !== song.id);
    return { history: [song, ...filtered].slice(0, 100) };
  }),

  clearHistory: () => set({ history: [] }),

  toggleFavorite: (song) => set((state) => {
    const exists = state.favorites.some(s => s.id === song.id);
    if (exists) {
      return { favorites: state.favorites.filter(s => s.id !== song.id) };
    }
    return { favorites: [song, ...state.favorites] };
  }),

  isFavorite: (songId) => {
    return get().favorites.some(s => s.id === songId);
  },

  setRecommendations: (songs) => set({ recommendations: songs }),

  setRadioSongs: (songs) => set({ radioSongs: songs }),

  toggleRadioMode: () => set((state) => ({ isRadioMode: !state.isRadioMode })),
}));
