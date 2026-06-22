import { EQ_FREQUENCIES, EQ_TYPES } from '../../types/equalizer';

export interface AudioEngineOptions {
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  onLoaded?: (duration: number) => void;
  onError?: (error: Error) => void;
}

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private analyserNode: AnalyserNode | null = null;
  private audioBuffer: AudioBuffer | null = null;

  private startTime = 0;
  private pauseTime = 0;
  private isPlaying = false;
  private animationFrameId: number | null = null;

  private volume = 1;
  private playbackRate = 1;
  private pitch = 0;

  private crossfadeDuration = 0.5;
  private fadeTimer: number | null = null;

  private abLoop = {
    enabled: false,
    aTime: null as number | null,
    bTime: null as number | null,
  };

  private options: AudioEngineOptions;

  constructor(options: AudioEngineOptions = {}) {
    this.options = options;
  }

  async init(): Promise<void> {
    if (this.audioContext) return;

    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      this.gainNode = this.audioContext.createGain();
      this.gainNode.gain.value = this.volume;

      this.analyserNode = this.audioContext.createAnalyser();
      this.analyserNode.fftSize = 256;
      this.analyserNode.smoothingTimeConstant = 0.8;

      this.eqFilters = EQ_FREQUENCIES.map((freq, index) => {
        const filter = this.audioContext!.createBiquadFilter();
        filter.type = EQ_TYPES[index];
        filter.frequency.value = freq;
        filter.Q.value = 1;
        filter.gain.value = 0;
        return filter;
      });

      this.connectChain();
    } catch (error) {
      console.error('Failed to initialize AudioEngine:', error);
      throw error;
    }
  }

  private connectChain(): void {
    if (!this.audioContext || !this.sourceNode) return;

    let currentNode: AudioNode = this.sourceNode;

    for (const filter of this.eqFilters) {
      currentNode.connect(filter);
      currentNode = filter;
    }

    currentNode.connect(this.gainNode!);
    this.gainNode!.connect(this.analyserNode!);
    this.analyserNode!.connect(this.audioContext.destination);
  }

  async loadAudio(url: string): Promise<void> {
    if (!this.audioContext) {
      await this.init();
    }

    this.stop();
    this.pauseTime = 0;

    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      this.audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer);

      this.options.onLoaded?.(this.audioBuffer.duration);
    } catch (error) {
      this.options.onError?.(error as Error);
      throw error;
    }
  }

  async loadFromFile(file: File): Promise<number> {
    if (!this.audioContext) {
      await this.init();
    }

    this.stop();
    this.pauseTime = 0;

    try {
      const arrayBuffer = await file.arrayBuffer();
      this.audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer);
      const duration = this.audioBuffer.duration;
      this.options.onLoaded?.(duration);
      return duration;
    } catch (error) {
      this.options.onError?.(error as Error);
      throw error;
    }
  }

  async resumeContext(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  play(offset?: number): void {
    if (!this.audioContext || !this.audioBuffer) return;

    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }

    this.stopSource();

    this.sourceNode = this.audioContext.createBufferSource();
    this.sourceNode.buffer = this.audioBuffer;
    this.sourceNode.playbackRate.value = this.calculateEffectiveRate();

    this.connectChain();

    const startOffset = offset ?? this.pauseTime;
    this.sourceNode.start(0, startOffset);
    this.startTime = this.audioContext.currentTime - startOffset;
    this.isPlaying = true;

    this.fadeIn();

    this.sourceNode.onended = () => {
      if (this.abLoop.enabled && this.abLoop.bTime !== null) {
        if (this.getCurrentTime() >= this.abLoop.bTime) {
          this.play(this.abLoop.aTime ?? 0);
          return;
        }
      }
      this.isPlaying = false;
      this.pauseTime = 0;
      this.options.onEnded?.();
    };

    this.startProgressLoop();
  }

  pause(): void {
    if (!this.isPlaying || !this.audioContext || !this.sourceNode) return;

    this.fadeOut(() => {
      this.pauseTime = this.getCurrentTime();
      this.stopSource();
      this.isPlaying = false;
      this.stopProgressLoop();
    });
  }

  stop(): void {
    this.stopSource();
    this.isPlaying = false;
    this.pauseTime = 0;
    this.stopProgressLoop();
  }

  seek(time: number): void {
    if (!this.audioBuffer) return;

    const clampedTime = Math.max(0, Math.min(time, this.audioBuffer.duration));

    if (this.isPlaying) {
      this.play(clampedTime);
    } else {
      this.pauseTime = clampedTime;
      this.options.onTimeUpdate?.(clampedTime, this.audioBuffer.duration);
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.gainNode) {
      this.gainNode.gain.value = this.volume;
    }
  }

  getVolume(): number {
    return this.volume;
  }

  setPlaybackRate(rate: number): void {
    this.playbackRate = Math.max(0.5, Math.min(2, rate));
    if (this.sourceNode) {
      this.sourceNode.playbackRate.value = this.calculateEffectiveRate();
    }
  }

  getPlaybackRate(): number {
    return this.playbackRate;
  }

  setPitch(semitones: number): void {
    this.pitch = semitones;
    if (this.sourceNode) {
      this.sourceNode.playbackRate.value = this.calculateEffectiveRate();
    }
  }

  getPitch(): number {
    return this.pitch;
  }

  private calculateEffectiveRate(): number {
    const pitchMultiplier = Math.pow(2, this.pitch / 12);
    return this.playbackRate * pitchMultiplier;
  }

  setEQGain(index: number, gain: number): void {
    if (index >= 0 && index < this.eqFilters.length) {
      this.eqFilters[index].gain.value = gain;
    }
  }

  setAllEQGains(gains: number[]): void {
    gains.forEach((gain, index) => {
      this.setEQGain(index, gain);
    });
  }

  getEQGains(): number[] {
    return this.eqFilters.map(filter => filter.gain.value);
  }

  setABLoop(enabled: boolean, aTime?: number | null, bTime?: number | null): void {
    this.abLoop.enabled = enabled;
    if (aTime !== undefined) this.abLoop.aTime = aTime;
    if (bTime !== undefined) this.abLoop.bTime = bTime;
  }

  getABLoop() {
    return { ...this.abLoop };
  }

  setCrossfadeDuration(duration: number): void {
    this.crossfadeDuration = duration;
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyserNode;
  }

  getFrequencyData(): Uint8Array {
    if (!this.analyserNode) return new Uint8Array(0);

    const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(dataArray);
    return dataArray;
  }

  getTimeDomainData(): Uint8Array {
    if (!this.analyserNode) return new Uint8Array(0);

    const dataArray = new Uint8Array(this.analyserNode.fftSize);
    this.analyserNode.getByteTimeDomainData(dataArray);
    return dataArray;
  }

  getCurrentTime(): number {
    if (!this.isPlaying || !this.audioContext) {
      return this.pauseTime;
    }
    return (this.audioContext.currentTime - this.startTime) * this.calculateEffectiveRate();
  }

  getDuration(): number {
    return this.audioBuffer?.duration ?? 0;
  }

  isPlayingState(): boolean {
    return this.isPlaying;
  }

  private fadeIn(): void {
    if (!this.gainNode || !this.audioContext) return;

    this.clearFadeTimer();
    const targetGain = this.volume;
    this.gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    this.gainNode.gain.linearRampToValueAtTime(
      targetGain,
      this.audioContext.currentTime + this.crossfadeDuration
    );
  }

  private fadeOut(callback?: () => void): void {
    if (!this.gainNode || !this.audioContext) {
      callback?.();
      return;
    }

    this.clearFadeTimer();
    const currentGain = this.gainNode.gain.value;
    this.gainNode.gain.cancelScheduledValues(this.audioContext.currentTime);
    this.gainNode.gain.setValueAtTime(currentGain, this.audioContext.currentTime);
    this.gainNode.gain.linearRampToValueAtTime(
      0,
      this.audioContext.currentTime + this.crossfadeDuration
    );

    this.fadeTimer = window.setTimeout(() => {
      callback?.();
    }, this.crossfadeDuration * 1000);
  }

  private clearFadeTimer(): void {
    if (this.fadeTimer !== null) {
      clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private stopSource(): void {
    if (this.sourceNode) {
      try {
        this.sourceNode.onended = null;
        this.sourceNode.stop();
        this.sourceNode.disconnect();
      } catch (e) {
      }
      this.sourceNode = null;
    }
  }

  private startProgressLoop(): void {
    this.stopProgressLoop();

    const update = () => {
      if (this.isPlaying && this.audioBuffer) {
        const currentTime = this.getCurrentTime();
        const duration = this.audioBuffer.duration;

        if (this.abLoop.enabled && this.abLoop.bTime !== null && currentTime >= this.abLoop.bTime) {
          this.play(this.abLoop.aTime ?? 0);
          return;
        }

        this.options.onTimeUpdate?.(currentTime, duration);
      }
      this.animationFrameId = requestAnimationFrame(update);
    };

    this.animationFrameId = requestAnimationFrame(update);
  }

  private stopProgressLoop(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  destroy(): void {
    this.stop();
    this.clearFadeTimer();
    this.stopProgressLoop();

    this.eqFilters.forEach(f => f.disconnect());
    this.gainNode?.disconnect();
    this.analyserNode?.disconnect();

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
