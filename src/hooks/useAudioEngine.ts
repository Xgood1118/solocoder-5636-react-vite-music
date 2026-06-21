import { useEffect, useRef, useCallback } from 'react';
import { AudioEngine } from '../utils/audio/AudioEngine';
import { usePlayerStore } from '../stores/playerStore';
import { useEqualizerStore } from '../stores/equalizerStore';

let audioEngineInstance: AudioEngine | null = null;

export function getAudioEngine(): AudioEngine | null {
  return audioEngineInstance;
}

export function useAudioEngine() {
  const engineRef = useRef<AudioEngine | null>(null);
  const isInitialized = useRef(false);

  const {
    isPlaying,
    currentTime,
    volume,
    muted,
    playbackRate,
    pitch,
    currentSong,
    crossfadeDuration,
    abLoop,
    seek,
    play,
    pause,
    next,
  } = usePlayerStore();

  const eqGains = useEqualizerStore((state) => state.gains);
  const eqEnabled = useEqualizerStore((state) => state.enabled);

  const initEngine = useCallback(async () => {
    if (isInitialized.current) return;

    const engine = new AudioEngine({
      onTimeUpdate: (time, duration) => {
        usePlayerStore.setState({ currentTime: time, duration });
      },
      onEnded: () => {
        usePlayerStore.getState().next();
      },
      onLoaded: (duration) => {
        usePlayerStore.setState({ duration });
      },
      onError: (error) => {
        console.error('Audio engine error:', error);
        usePlayerStore.setState({ isPlaying: false });
      },
    });

    await engine.init();
    engineRef.current = engine;
    audioEngineInstance = engine;
    isInitialized.current = true;

    engine.setVolume(muted ? 0 : volume);
    engine.setPlaybackRate(playbackRate);
    engine.setPitch(pitch);
    engine.setCrossfadeDuration(crossfadeDuration);
    engine.setAllEQGains(eqGains);
  }, [volume, muted, playbackRate, pitch, crossfadeDuration, eqGains]);

  useEffect(() => {
    initEngine();

    return () => {
    };
  }, [initEngine]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setVolume(muted ? 0 : volume);
    }
  }, [volume, muted]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPlaybackRate(playbackRate);
    }
  }, [playbackRate]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setPitch(pitch);
    }
  }, [pitch]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setCrossfadeDuration(crossfadeDuration);
    }
  }, [crossfadeDuration]);

  useEffect(() => {
    if (engineRef.current && eqEnabled) {
      engineRef.current.setAllEQGains(eqGains);
    }
  }, [eqGains, eqEnabled]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setABLoop(abLoop.enabled, abLoop.aTime, abLoop.bTime);
    }
  }, [abLoop.enabled, abLoop.aTime, abLoop.bTime]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !currentSong?.url) return;

    const loadAndPlay = async () => {
      try {
        await engine.loadAudio(currentSong.url!);
        if (isPlaying) {
          engine.play(0);
        }
      } catch (error) {
        console.error('Failed to load audio:', error);
      }
    };

    loadAndPlay();
  }, [currentSong?.id, currentSong?.url]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    if (isPlaying) {
      engine.play();
    } else {
      engine.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const engineTime = engine.getCurrentTime();
    if (Math.abs(engineTime - currentTime) > 0.1) {
    }
  }, [currentTime]);

  const handleSeek = useCallback((time: number) => {
    const engine = engineRef.current;
    if (engine) {
      engine.seek(time);
      seek(time);
    }
  }, [seek]);

  const getAnalyser = useCallback(() => {
    return engineRef.current?.getAnalyser() || null;
  }, []);

  const getFrequencyData = useCallback(() => {
    return engineRef.current?.getFrequencyData() || new Uint8Array(0);
  }, []);

  const getTimeDomainData = useCallback(() => {
    return engineRef.current?.getTimeDomainData() || new Uint8Array(0);
  }, []);

  const loadAudioFile = useCallback(async (file: File) => {
    const engine = engineRef.current;
    if (!engine) return;

    try {
      await engine.loadFromFile(file);
      engine.play(0);
      usePlayerStore.setState({ isPlaying: true });
    } catch (error) {
      console.error('Failed to load file:', error);
    }
  }, []);

  return {
    isReady: isInitialized.current,
    getAnalyser,
    getFrequencyData,
    getTimeDomainData,
    seek: handleSeek,
    loadAudioFile,
    play: () => play(),
    pause: () => pause(),
    next: () => next(),
  };
}
