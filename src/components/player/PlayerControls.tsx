import { useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, VolumeX, Heart, List, Sliders } from 'lucide-react';
import { formatTime } from '../../utils/lrc/lrcParser';
import { useSettingsStore } from '../../stores/settingsStore';
import { usePlaylistStore } from '../../stores/playlistStore';
import { useEqualizerStore } from '../../stores/equalizerStore';

export function PlayerControls() {
  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    muted,
    isShuffle,
    repeatMode,
    currentSong,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    setRepeatMode,
  } = usePlayerStore();

  const { toggleShowEqualizer, toggleShowPlaylist } = useSettingsStore();
  const { toggleFavorite, isFavorite } = usePlaylistStore();
  const eqEnabled = useEqualizerStore((state) => state.enabled);

  const [isDragging, setIsDragging] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    seek(newTime);
  };

  const handleProgressMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    setHoverTime(percent * duration);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  const handleRepeat = () => {
    const modes: ('none' | 'one' | 'all')[] = ['none', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const isFav = currentSong ? isFavorite(currentSong.id) : false;

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div
        className="w-full h-1.5 bg-zinc-800 rounded-full cursor-pointer group relative"
        onClick={handleProgressClick}
        onMouseMove={handleProgressMouseMove}
        onMouseLeave={() => setHoverTime(null)}
      >
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full relative"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" />
        </div>

        {hoverTime !== null && (
          <div
            className="absolute -top-8 -translate-x-1/2 bg-zinc-800 text-white text-xs px-2 py-1 rounded"
            style={{ left: `${(hoverTime / duration) * 100}%` }}
          >
            {formatTime(hoverTime)}
          </div>
        )}
      </div>

      <div className="w-full flex justify-between text-xs text-zinc-500">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>

      <div className="flex items-center gap-6">
        <button
          onClick={toggleShuffle}
          className={`p-2 rounded-full transition-colors ${
            isShuffle ? 'text-purple-400' : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Shuffle size={18} />
        </button>

        <button
          onClick={prev}
          className="p-2 text-zinc-300 hover:text-white transition-colors"
        >
          <SkipBack size={24} fill="currentColor" />
        </button>

        <button
          onClick={togglePlay}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-purple-500/30"
        >
          {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
        </button>

        <button
          onClick={next}
          className="p-2 text-zinc-300 hover:text-white transition-colors"
        >
          <SkipForward size={24} fill="currentColor" />
        </button>

        <button
          onClick={handleRepeat}
          className={`p-2 rounded-full transition-colors ${
            repeatMode !== 'none' ? 'text-purple-400' : 'text-zinc-400 hover:text-white'
          }`}
        >
          {repeatMode === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
        </button>
      </div>

      <div className="w-full flex items-center justify-between mt-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => currentSong && toggleFavorite(currentSong)}
            className={`p-2 transition-colors ${
              isFav ? 'text-pink-500' : 'text-zinc-500 hover:text-pink-400'
            }`}
          >
            <Heart size={20} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleShowEqualizer}
            className={`p-2 transition-colors ${
              eqEnabled ? 'text-purple-400' : 'text-zinc-500 hover:text-white'
            }`}
          >
            <Sliders size={20} />
          </button>

          <button
            onClick={toggleShowPlaylist}
            className="p-2 text-zinc-500 hover:text-white transition-colors"
          >
            <List size={20} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="p-2 text-zinc-500 hover:text-white transition-colors"
          >
            {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={muted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-20 h-1 appearance-none bg-zinc-700 rounded-full cursor-pointer accent-purple-500"
          />
        </div>
      </div>
    </div>
  );
}
