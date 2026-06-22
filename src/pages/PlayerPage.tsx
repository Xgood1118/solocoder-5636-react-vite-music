import { useEffect, useRef, useState, useCallback } from 'react';
import { AlbumCover } from '../components/player/AlbumCover';
import { PlayerControls } from '../components/player/PlayerControls';
import { Visualizer } from '../components/visualizer/Visualizer';
import { LyricsDisplay } from '../components/lyrics/LyricsDisplay';
import { EqualizerPanel } from '../components/equalizer/EqualizerPanel';
import { PlaylistPanel } from '../components/playlist/PlaylistPanel';
import { usePlayerStore } from '../stores/playerStore';
import { useEqualizerStore } from '../stores/equalizerStore';
import { useSettingsStore } from '../stores/settingsStore';
import { usePlaylistStore } from '../stores/playlistStore';
import { useAudioEngine } from '../hooks/useAudioEngine';
import { useMediaSession } from '../hooks/useMediaSession';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { mockSongs } from '../mock/songs';
import { generateDemoSongAudio } from '../utils/audio/generateAudio';
import { BarChart2, Music2, Circle, Sparkles, Upload, Music, Monitor } from 'lucide-react';
import { Song } from '../types/audio';
import { parseLRC, findCurrentLyricIndex } from '../utils/lrc/lrcParser';

let desktopLyricsWindow: Window | null = null;

export function PlayerPage() {
  const { currentSong, setSong, setPlaylist, playlist, addToQueue: playerAddToQueue } = usePlayerStore();
  const { visualizerType, setVisualizerType, showLyrics, setShowLyrics, desktopLyrics, setDesktopLyrics } = useSettingsStore();
  const { addToQueue: playlistAddToQueue } = usePlaylistStore();
  const loadEQ = useEqualizerStore((state) => state.loadFromStorage);
  const loadSettings = useSettingsStore((state) => state.loadFromStorage);
  const { loadAudioFile, isReady } = useAudioEngine();

  const audioInitialized = useRef(false);
  const [desktopLyricsActive, setDesktopLyricsActive] = useState(false);
  const desktopLyricsTimer = useRef<number | null>(null);

  useMediaSession();
  useKeyboardShortcuts();

  const initializeMockSongs = useCallback(() => {
    try {
      const songsWithAudio: Song[] = mockSongs.map((song, index) => {
        const { url, duration } = generateDemoSongAudio(index, song.duration || 120);
        return {
          ...song,
          url,
          duration,
        };
      });

      setPlaylist(songsWithAudio);
      setSong(songsWithAudio[0]);
    } catch (e) {
      console.error('Failed to generate demo audio:', e);
      setPlaylist(mockSongs);
      if (mockSongs.length > 0) {
        setSong(mockSongs[0]);
      }
    }
  }, [setPlaylist, setSong]);

  useEffect(() => {
    loadEQ();
    loadSettings();

    if (playlist.length === 0 && !audioInitialized.current) {
      audioInitialized.current = true;
      initializeMockSongs();
    }
  }, []);

  const updateDesktopLyrics = useCallback(() => {
    if (!desktopLyricsWindow || desktopLyricsWindow.closed) {
      setDesktopLyricsActive(false);
      if (desktopLyricsTimer.current) {
        clearInterval(desktopLyricsTimer.current);
        desktopLyricsTimer.current = null;
      }
      return;
    }

    try {
      const state = usePlayerStore.getState();
      const time = state.currentTime;
      const song = state.currentSong;

      if (song?.lrc) {
        const lyricsData = parseLRC(song.lrc);
        const lines = lyricsData.lines;
        const idx = findCurrentLyricIndex(lines, time);
        const line = lines[idx]?.text || '';
        const prevLine = idx > 0 ? lines[idx - 1]?.text : '';
        const nextLine = idx < lines.length - 1 ? lines[idx + 1]?.text : '';

        if (desktopLyricsWindow.document) {
          const prevEl = desktopLyricsWindow.document.getElementById('prev-line');
          const curEl = desktopLyricsWindow.document.getElementById('cur-line');
          const nextEl = desktopLyricsWindow.document.getElementById('next-line');
          if (prevEl) prevEl.textContent = prevLine || '\u00A0';
          if (curEl) curEl.textContent = line || (song.title + ' - ' + song.artist);
          if (nextEl) nextEl.textContent = nextLine || '\u00A0';
        }
      } else if (desktopLyricsWindow.document) {
        const curEl = desktopLyricsWindow.document.getElementById('cur-line');
        if (curEl) curEl.textContent = song ? `${song.title} - ${song.artist}` : 'Sonic Player';
      }
    } catch (e) {
    }
  }, []);

  const openDesktopLyrics = useCallback(() => {
    if (desktopLyricsWindow && !desktopLyricsWindow.closed) {
      desktopLyricsWindow.focus();
      return;
    }

    const width = 600;
    const height = 180;
    const left = (screen.width - width) / 2;
    const top = screen.height - height - 80;

    desktopLyricsWindow = window.open(
      '',
      'DesktopLyrics',
      `width=${width},height=${height},left=${left},top=${top},alwaysRaised=yes,depended=yes,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=no`
    );

    if (!desktopLyricsWindow) {
      alert('无法打开桌面歌词窗口，请检查浏览器是否阻止了弹窗。');
      setDesktopLyrics(false);
      setDesktopLyricsActive(false);
      return;
    }

    desktopLyricsWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>桌面歌词 - Sonic Player</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            html, body {
              width: 100%;
              height: 100%;
              overflow: hidden;
              background: transparent;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
              user-select: none;
            }
            body {
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              padding: 16px;
              background: rgba(0,0,0,0.4);
              backdrop-filter: blur(12px);
            }
            .line {
              text-align: center;
              text-shadow: 0 0 8px rgba(0,0,0,0.8), 0 2px 4px rgba(0,0,0,0.6);
              transition: all 0.3s ease;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              max-width: 560px;
            }
            #prev-line {
              color: rgba(255,255,255,0.4);
              font-size: 14px;
              margin-bottom: 6px;
              height: 20px;
            }
            #cur-line {
              color: #fff;
              font-size: 28px;
              font-weight: 700;
              background: linear-gradient(90deg, #a78bfa, #f472b6);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              background-clip: text;
              margin-bottom: 6px;
              height: 40px;
            }
            #next-line {
              color: rgba(255,255,255,0.4);
              font-size: 14px;
              height: 20px;
            }
            .hint {
              position: fixed;
              top: 8px;
              right: 12px;
              color: rgba(255,255,255,0.3);
              font-size: 11px;
            }
          </style>
        </head>
        <body>
          <div class="hint">桌面歌词 - 可拖动窗口</div>
          <div id="prev-line" class="line">&nbsp;</div>
          <div id="cur-line" class="line">Sonic Player</div>
          <div id="next-line" class="line">&nbsp;</div>
        </body>
      </html>
    `);

    desktopLyricsWindow.document.close();

    desktopLyricsWindow.addEventListener('beforeunload', () => {
      setDesktopLyrics(false);
      setDesktopLyricsActive(false);
    });

    setDesktopLyrics(true);
    setDesktopLyricsActive(true);

    if (desktopLyricsTimer.current) {
      clearInterval(desktopLyricsTimer.current);
    }
    desktopLyricsTimer.current = window.setInterval(updateDesktopLyrics, 200);

    setTimeout(updateDesktopLyrics, 100);
  }, [setDesktopLyrics, updateDesktopLyrics]);

  const closeDesktopLyrics = useCallback(() => {
    if (desktopLyricsTimer.current) {
      clearInterval(desktopLyricsTimer.current);
      desktopLyricsTimer.current = null;
    }
    if (desktopLyricsWindow && !desktopLyricsWindow.closed) {
      desktopLyricsWindow.close();
    }
    desktopLyricsWindow = null;
    setDesktopLyrics(false);
    setDesktopLyricsActive(false);
  }, [setDesktopLyrics]);

  useEffect(() => {
    if (desktopLyrics && !desktopLyricsActive) {
      openDesktopLyrics();
    } else if (!desktopLyrics && desktopLyricsActive) {
      closeDesktopLyrics();
    }
  }, [desktopLyrics, desktopLyricsActive, openDesktopLyrics, closeDesktopLyrics]);

  useEffect(() => {
    return () => {
      if (desktopLyricsTimer.current) {
        clearInterval(desktopLyricsTimer.current);
      }
      if (desktopLyricsWindow && !desktopLyricsWindow.closed) {
        desktopLyricsWindow.close();
      }
    };
  }, []);

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const state = usePlayerStore.getState();
      const currentPlaylist = [...state.playlist];
      let firstNewSong: Song | null = null;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const blobUrl = URL.createObjectURL(file);

        const song: Song = {
          id: `local-${Date.now()}-${i}`,
          title: file.name.replace(/\.[^/.]+$/, ''),
          artist: '本地音乐',
          album: '本地文件',
          duration: 0,
          coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20note%20dark%20purple%20abstract&image_size=square',
          fileSize: file.size,
          fileType: file.type,
          dateAdded: Date.now(),
          playCount: 0,
          favorite: false,
          url: blobUrl,
        };

        playlistAddToQueue(song);
        currentPlaylist.push(song);

        if (!firstNewSong) {
          firstNewSong = song;
        }
      }

      usePlayerStore.setState({ playlist: currentPlaylist });

      if (firstNewSong) {
        try {
          const firstIndex = currentPlaylist.length - files.length;
          usePlayerStore.setState({ currentIndex: firstIndex });

          if (files.length > 0) {
            const duration = await loadAudioFile(files[0], firstNewSong.id);
            setSong(firstNewSong);

            const updatedPlaylist = usePlayerStore.getState().playlist.map(s =>
              s.id === firstNewSong!.id ? { ...s, duration } : s
            );
            usePlayerStore.setState({ playlist: updatedPlaylist });

            const first = updatedPlaylist.find(s => s.id === firstNewSong!.id);
            if (first) {
              setSong(first);
            }
          } else {
            setSong(firstNewSong);
          }
        } catch (err) {
          console.error('Failed to play imported file:', err);
        }
      }
    }
    e.target.value = '';
  };

  const visualizerIcons = [
    { type: 'bar' as const, icon: BarChart2, label: '频谱' },
    { type: 'wave' as const, icon: Music2, label: '波形' },
    { type: 'ring' as const, icon: Circle, label: '环形' },
    { type: 'particle' as const, icon: Sparkles, label: '粒子' },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <Music size={18} className="text-white" />
          </div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Sonic Player
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => desktopLyricsActive ? closeDesktopLyrics() : openDesktopLyrics()}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm ${
              desktopLyricsActive
                ? 'bg-purple-500/20 text-purple-400'
                : 'bg-zinc-800 hover:bg-zinc-700'
            }`}
            title="桌面歌词"
          >
            <Monitor size={16} />
            <span>桌面歌词</span>
          </button>
          <label className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg cursor-pointer transition-colors text-sm">
            <Upload size={16} />
            <span>导入音乐</span>
            <input
              type="file"
              accept="audio/*"
              multiple
              onChange={handleFileImport}
              className="hidden"
            />
          </label>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-6">
          <div className="w-full max-w-md flex flex-col items-center gap-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 blur-3xl rounded-full" />
              <AlbumCover size="xl" />
            </div>

            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-1">
                {currentSong?.title || '未选择歌曲'}
              </h2>
              <p className="text-zinc-400">{currentSong?.artist || '未知艺术家'}</p>
              {currentSong?.album && (
                <p className="text-sm text-zinc-600 mt-1">{currentSong.album}</p>
              )}
            </div>
          </div>

          <div className="w-full max-w-md h-32 relative">
            <Visualizer type={visualizerType} className="w-full h-full" />
          </div>

          <div className="flex items-center gap-2">
            {visualizerIcons.map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => setVisualizerType(type)}
                className={`p-2 rounded-lg transition-colors ${
                  visualizerType === type
                    ? 'bg-purple-500/20 text-purple-400'
                    : 'text-zinc-500 hover:text-white hover:bg-zinc-800'
                }`}
                title={label}
              >
                <Icon size={18} />
              </button>
            ))}
            <div className="w-px h-6 bg-zinc-800 mx-2" />
            <button
              onClick={() => setShowLyrics(!showLyrics)}
              className={`p-2 rounded-lg transition-colors ${
                showLyrics
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'text-zinc-500 hover:text-white hover:bg-zinc-800'
              }`}
              title="歌词"
            >
              <Music size={18} />
            </button>
          </div>

          {showLyrics && (
            <div className="w-full max-w-lg">
              <LyricsDisplay />
            </div>
          )}

          <div className="w-full max-w-lg">
            <PlayerControls />
          </div>
        </div>
      </main>

      <EqualizerPanel />
      <PlaylistPanel />
    </div>
  );
}
