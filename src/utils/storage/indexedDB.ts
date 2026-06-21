import { Song, PlayHistory, Playlist } from '../../types/audio';

const DB_NAME = 'MusicPlayerDB';
const DB_VERSION = 1;

const STORES = {
  SONGS: 'songs',
  HISTORY: 'history',
  PLAYLISTS: 'playlists',
  FAVORITES: 'favorites',
};

class IndexedDBService {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains(STORES.SONGS)) {
          const songStore = db.createObjectStore(STORES.SONGS, { keyPath: 'id' });
          songStore.createIndex('title', 'title', { unique: false });
          songStore.createIndex('artist', 'artist', { unique: false });
          songStore.createIndex('dateAdded', 'dateAdded', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.HISTORY)) {
          const historyStore = db.createObjectStore(STORES.HISTORY, { keyPath: 'id', autoIncrement: true });
          historyStore.createIndex('songId', 'songId', { unique: false });
          historyStore.createIndex('playedAt', 'playedAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.PLAYLISTS)) {
          db.createObjectStore(STORES.PLAYLISTS, { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains(STORES.FAVORITES)) {
          db.createObjectStore(STORES.FAVORITES, { keyPath: 'songId' });
        }
      };
    });
  }

  private getStore(storeName: string, mode: IDBTransactionMode = 'readonly'): IDBObjectStore {
    if (!this.db) throw new Error('Database not initialized');
    return this.db.transaction(storeName, mode).objectStore(storeName);
  }

  async addSong(song: Song): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.SONGS, 'readwrite');
      const request = store.put(song);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async addSongs(songs: Song[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.SONGS, 'readwrite');
      let completed = 0;
      let hasError = false;

      for (const song of songs) {
        const request = store.put(song);
        request.onsuccess = () => {
          completed++;
          if (completed === songs.length && !hasError) resolve();
        };
        request.onerror = () => {
          hasError = true;
          reject(request.error);
        };
      }
    });
  }

  async getSong(id: string): Promise<Song | undefined> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.SONGS);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllSongs(): Promise<Song[]> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.SONGS);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteSong(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.SONGS, 'readwrite');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async addToHistory(songId: string, duration: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.HISTORY, 'readwrite');
      const request = store.add({
        songId,
        playedAt: Date.now(),
        duration,
      });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getHistory(limit: number = 100): Promise<PlayHistory[]> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.HISTORY);
      const index = store.index('playedAt');
      const request = index.openCursor(null, 'prev');
      const history: PlayHistory[] = [];
      let count = 0;

      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor && count < limit) {
          history.push(cursor.value);
          count++;
          cursor.continue();
        } else {
          resolve(history);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async addFavorite(songId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.FAVORITES, 'readwrite');
      const request = store.add({ songId, addedAt: Date.now() });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async removeFavorite(songId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.FAVORITES, 'readwrite');
      const request = store.delete(songId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async isFavorite(songId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.FAVORITES);
      const request = store.get(songId);
      request.onsuccess = () => resolve(!!request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllFavorites(): Promise<string[]> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.FAVORITES);
      const request = store.getAllKeys();
      request.onsuccess = () => resolve(request.result as string[]);
      request.onerror = () => reject(request.error);
    });
  }

  async savePlaylist(playlist: Playlist): Promise<void> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.PLAYLISTS, 'readwrite');
      const request = store.put(playlist);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.PLAYLISTS);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllPlaylists(): Promise<Playlist[]> {
    return new Promise((resolve, reject) => {
      const store = this.getStore(STORES.PLAYLISTS);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

export const indexedDBService = new IndexedDBService();
