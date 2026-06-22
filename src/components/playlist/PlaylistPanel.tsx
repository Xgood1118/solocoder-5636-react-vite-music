import { usePlaylistStore } from '../../stores/playlistStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { X, Music, History, Heart, Sparkles, Radio } from 'lucide-react';
import { Song } from '../../types/audio';
import { formatTime } from '../../utils/lrc/lrcParser';
import { mockRecommendations } from '../../mock/songs';

type PlaylistTab = 'queue' | 'history' | 'favorites' | 'recommendations' | 'radio';

const tabs: { id: PlaylistTab; label: string; icon: typeof Music }[] = [
  { id: 'queue', label: '队列', icon: Music },
  { id: 'history', label: '历史', icon: History },
  { id: 'favorites', label: '收藏', icon: Heart },
  { id: 'recommendations', label: '推荐', icon: Sparkles },
  { id: 'radio', label: '电台', icon: Radio },
];

export function PlaylistPanel() {
  const { showPlaylist, setShowPlaylist } = useSettingsStore();
  const { currentTab, setCurrentTab, queue, history, favorites, isRadioMode, toggleRadioMode, addToQueue } = usePlaylistStore();
  const { playlist, currentIndex, currentSong, setSong, setPlaylist } = usePlayerStore();

  const getSongs = (): Song[] => {
    switch (currentTab) {
      case 'queue':
        return playlist.length > 0 ? playlist : queue;
      case 'history':
        return history;
      case 'favorites':
        return favorites;
      case 'recommendations':
        return mockRecommendations;
      case 'radio':
        return [];
      default:
        return [];
    }
  };

  const songs = getSongs();

  const handleSongClick = (song: Song, index: number) => {
    if (currentTab === 'queue' || currentTab === 'favorites') {
      let targetPlaylist = [...playlist];
      let targetIndex = targetPlaylist.findIndex(s => s.id === song.id);

      if (targetIndex === -1) {
        targetPlaylist.push(song);
        targetIndex = targetPlaylist.length - 1;
        setPlaylist(targetPlaylist);
      }

      usePlayerStore.setState({
        currentIndex: targetIndex,
      });
      setSong(song);
      usePlayerStore.setState({ isPlaying: true });
    } else {
      addToQueue(song);
    }
  };

  if (!showPlaylist) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-zinc-900/95 backdrop-blur-xl border-l border-zinc-800 z-40 animate-slide-in-right flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        <h3 className="text-lg font-semibold text-white">播放列表</h3>
        <button
          onClick={() => setShowPlaylist(false)}
          className="p-1 text-zinc-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex border-b border-zinc-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id)}
            className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors ${
              currentTab === tab.id
                ? 'text-purple-400 border-b-2 border-purple-500'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <tab.icon size={18} />
            <span className="text-xs">{tab.label}</span>
          </button>
        ))}
      </div>

      {currentTab === 'radio' ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
            <Radio size={32} className="text-white" />
          </div>
          <h4 className="text-white font-medium mb-2">电台模式</h4>
          <p className="text-zinc-500 text-sm mb-4">根据当前播放音乐智能推荐相似歌曲</p>
          <button
            onClick={toggleRadioMode}
            className={`px-6 py-2 rounded-full text-sm transition-colors ${
              isRadioMode
                ? 'bg-purple-500 text-white'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {isRadioMode ? '关闭电台' : '开启电台'}
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {songs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500">
              <Music size={48} className="mb-3 opacity-30" />
              <p className="text-sm">暂无歌曲</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/50">
              {songs.map((song, index) => {
                const isCurrent = currentSong?.id === song.id;
                return (
                  <div
                    key={song.id}
                    onClick={() => handleSongClick(song, index)}
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-purple-500/10'
                        : 'hover:bg-zinc-800/50'
                    }`}
                  >
                    <div className="w-8 text-center">
                      {isCurrent ? (
                        <div className="flex items-center justify-center gap-0.5 h-5">
                          <div className="w-0.5 h-3 bg-purple-500 animate-pulse" />
                          <div className="w-0.5 h-4 bg-purple-400 animate-pulse" style={{ animationDelay: '0.2s' }} />
                          <div className="w-0.5 h-2 bg-purple-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-600">{index + 1}</span>
                      )}
                    </div>

                    <img
                      src={song.coverUrl}
                      alt={song.title}
                      className="w-10 h-10 rounded object-cover"
                    />

                    <div className="flex-1 min-w-0">
                      <div className={`text-sm truncate ${isCurrent ? 'text-purple-400' : 'text-white'}`}>
                        {song.title}
                      </div>
                      <div className="text-xs text-zinc-500 truncate">{song.artist}</div>
                    </div>

                    <span className="text-xs text-zinc-600">
                      {formatTime(song.duration)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
