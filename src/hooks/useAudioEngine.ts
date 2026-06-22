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
  const isLoadingRef = useRef(false);
  const lastLoadedSongIdRef = useRef<string | null>(null);
  const expectedSongIdRef = useRef<string | null>(null);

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
        if (isLoadingRef.current) return;
        const state = usePlayerStore.getState();
        const expectedId = expectedSongIdRef.current;
        if (expectedId && state.currentSong && state.currentSong.id !== expectedId) return;
        state.next();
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
    if (!engine || !currentSong?.url || isLoadingRef.current) return;

    const songId = currentSong.id;
    if (lastLoadedSongIdRef.current === songId) return;

    isLoadingRef.current = true;
    expectedSongIdRef.current = songId;
    lastLoadedSongIdRef.current = songId;

    const loadAndPlay = async () => {
      try {
        await engine.resumeContext();
        await engine.loadAudio(currentSong.url!);

        if (expectedSongIdRef.current !== songId) {
          isLoadingRef.current = false;
          return;
        }

        isLoadingRef.current = false;
        if (isPlaying) {
          engine.play(0);
        }
      } catch (error) {
        console.error('Failed to load audio:', error);
        isLoadingRef.current = false;
        if (expectedSongIdRef.current !== songId) return;
      }
    };

    loadAndPlay();
  }, [currentSong?.id, currentSong?.url, isPlaying]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const doAction = async () => {
      await engine.resumeContext();

      if (isPlaying) {
        if (engine.getDuration() > 0) {
          engine.play();
        }
      } else {
        engine.pause();
      }
    };

    doAction();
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

  const loadAudioFile = useCallback(async (file: File, songId?: string): Promise<number> => {
    const engine = engineRef.current;
    if (!engine) throw new Error('Audio engine not initialized');

    if (songId) {
      isLoadingRef.current = true;
      expectedSongIdRef.current = songId;
      lastLoadedSongIdRef.current = songId;
    }

    await engine.resumeContext();
    const duration = await engine.loadFromFile(file);

    if (songId && expectedSongIdRef.current !== songId) {
      isLoadingRef.current = false;
      return duration;
    }

    isLoadingRef.current = false;
    engine.play(0);
    usePlayerStore.setState({ isPlaying: true });
    return duration;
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
