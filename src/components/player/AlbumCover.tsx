import { useState } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { X } from 'lucide-react';

interface AlbumCoverProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function AlbumCover({ size = 'lg' }: AlbumCoverProps) {
  const { isPlaying, currentSong } = usePlayerStore();
  const [showFullscreen, setShowFullscreen] = useState(false);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-64 h-64',
    xl: 'w-80 h-80',
  };

  const coverUrl = currentSong?.coverUrl || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=music%20album%20cover%20abstract%20dark%20purple%20neon&image_size=square_hd';

  return (
    <>
      <div
        className={`${sizeClasses[size]} relative cursor-pointer group`}
        onClick={() => size !== 'sm' && setShowFullscreen(true)}
      >
        <div
          className={`w-full h-full rounded-full overflow-hidden ${
            isPlaying ? 'animate-spin-slow' : ''
          }`}
          style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
        >
          <div className="w-full h-full relative">
            <img
              src={coverUrl}
              alt={currentSong?.title || 'Album cover'}
              className="w-full h-full object-cover"
              draggable={false}
            />
            <div className="absolute inset-0 rounded-full border-8 border-black/30" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-zinc-900 border-4 border-zinc-700" />
          </div>
        </div>

        <div className="absolute inset-0 rounded-full shadow-lg shadow-purple-500/20" />
      </div>

      {showFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={() => setShowFullscreen(false)}
        >
          <button
            className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-white transition-colors"
            onClick={() => setShowFullscreen(false)}
          >
            <X size={32} />
          </button>

          <div
            className={`w-96 h-96 relative ${
              isPlaying ? 'animate-spin-slow' : ''
            }`}
            style={{ animationPlayState: isPlaying ? 'running' : 'paused' }}
          >
            <img
              src={coverUrl}
              alt={currentSong?.title || 'Album cover'}
              className="w-full h-full object-cover rounded-full"
              draggable={false}
            />
            <div className="absolute inset-0 rounded-full border-12 border-black/40" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-zinc-900 border-6 border-zinc-700" />
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-center">
            <h2 className="text-2xl font-bold text-white mb-2">
              {currentSong?.title || 'Unknown Track'}
            </h2>
            <p className="text-zinc-400">{currentSong?.artist || 'Unknown Artist'}</p>
          </div>
        </div>
      )}
    </>
  );
}
