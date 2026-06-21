import { useEffect } from 'react';
import { usePlayerStore } from '../stores/playerStore';
import { useSettingsStore } from '../stores/settingsStore';
import { getAudioEngine } from './useAudioEngine';

export function useKeyboardShortcuts() {
  const {
    isPlaying,
    togglePlay,
    next,
    prev,
    volume,
    setVolume,
    seek,
    currentTime,
    duration,
  } = usePlayerStore();

  const {
    toggleShowEqualizer,
    toggleShowPlaylist,
    visualizerType,
    setVisualizerType,
    showLyrics,
    setShowLyrics,
  } = useSettingsStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          togglePlay();
          break;

        case 'ArrowRight':
          e.preventDefault();
          if (e.shiftKey) {
            next();
          } else {
            const newTime = Math.min(currentTime + 5, duration);
            seek(newTime);
            const engine = getAudioEngine();
            if (engine) engine.seek(newTime);
          }
          break;

        case 'ArrowLeft':
          e.preventDefault();
          if (e.shiftKey) {
            prev();
          } else {
            const newTime = Math.max(currentTime - 5, 0);
            seek(newTime);
            const engine = getAudioEngine();
            if (engine) engine.seek(newTime);
          }
          break;

        case 'ArrowUp':
          e.preventDefault();
          setVolume(Math.min(volume + 0.05, 1));
          break;

        case 'ArrowDown':
          e.preventDefault();
          setVolume(Math.max(volume - 0.05, 0));
          break;

        case 'KeyM':
          e.preventDefault();
          usePlayerStore.getState().toggleMute();
          break;

        case 'KeyE':
          e.preventDefault();
          toggleShowEqualizer();
          break;

        case 'KeyL':
          e.preventDefault();
          toggleShowPlaylist();
          break;

        case 'KeyV':
          e.preventDefault();
          cycleVisualizer();
          break;

        case 'KeyK':
          e.preventDefault();
          setShowLyrics(!showLyrics);
          break;

        case 'Digit1':
        case 'Digit2':
        case 'Digit3':
        case 'Digit4':
          e.preventDefault();
          const types: ('bar' | 'wave' | 'ring' | 'particle')[] = ['bar', 'wave', 'ring', 'particle'];
          const index = parseInt(e.code.replace('Digit', '')) - 1;
          if (index >= 0 && index < types.length) {
            setVisualizerType(types[index]);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    togglePlay,
    next,
    prev,
    volume,
    setVolume,
    seek,
    currentTime,
    duration,
    toggleShowEqualizer,
    toggleShowPlaylist,
    visualizerType,
    setVisualizerType,
    showLyrics,
    setShowLyrics,
  ]);

  const cycleVisualizer = () => {
    const types: ('bar' | 'wave' | 'ring' | 'particle')[] = ['bar', 'wave', 'ring', 'particle'];
    const currentIndex = types.indexOf(visualizerType as typeof types[number]);
    const nextIndex = (currentIndex + 1) % types.length;
    setVisualizerType(types[nextIndex]);
  };
}
