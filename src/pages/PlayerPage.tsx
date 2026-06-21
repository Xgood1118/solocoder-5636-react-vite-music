import { useEffect } from 'react';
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
import { BarChart2, Music2, Circle, Sparkles, Upload, Music } from 'lucide-react';

export function PlayerPage() {
  const { currentSong, setSong, setPlaylist, playlist } = usePlayerStore();
  const { visualizerType, setVisualizerType, showLyrics, setShowLyrics } = useSettingsStore();
  const { addToQueue } = usePlaylistStore();
  const loadEQ = useEqualizerStore((state) => state.loadFromStorage);
  const loadSettings = useSettingsStore((state) => state.loadFromStorage);
  const { loadAudioFile } = useAudioEngine();

  useMediaSession();
  useKeyboardShortcuts();

  useEffect(() => {
    loadEQ();
    loadSettings();

    if (playlist.length === 0) {
      setPlaylist(mockSongs);
      setSong(mockSongs[0]);
    }
  }, []);

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const song = {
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
          url: URL.createObjectURL(file),
        };
        addToQueue(song);

        if (i === 0 && !currentSong) {
          setSong(song);
          loadAudioFile(file);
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
