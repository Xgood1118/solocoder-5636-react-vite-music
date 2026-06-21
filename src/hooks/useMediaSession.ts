import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';

export function useMediaSession() {
  const { isPlaying, currentSong, play, pause, next, prev } = usePlayerStore();

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    const updateMediaSession = () => {
      if (!currentSong) return;

      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: currentSong.album,
        artwork: currentSong.coverUrl
          ? [{ src: currentSong.coverUrl, sizes: '512x512', type: 'image/jpeg' }]
          : undefined,
      });

      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    };

    updateMediaSession();

    const handlePlay = () => {
      play();
    };

    const handlePause = () => {
      pause();
    };

    const handleNext = () => {
      next();
    };

    const handlePrev = () => {
      prev();
    };

    navigator.mediaSession.setActionHandler('play', handlePlay);
    navigator.mediaSession.setActionHandler('pause', handlePause);
    navigator.mediaSession.setActionHandler('nexttrack', handleNext);
    navigator.mediaSession.setActionHandler('previoustrack', handlePrev);

    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('nexttrack', null);
      navigator.mediaSession.setActionHandler('previoustrack', null);
    };
  }, [isPlaying, currentSong, play, pause, next, prev]);

  const setPositionState = (duration: number, currentTime: number) => {
    if ('mediaSession' in navigator && navigator.mediaSession.setPositionState) {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: 1,
        position: currentTime,
      });
    }
  };

  return { setPositionState };
}
