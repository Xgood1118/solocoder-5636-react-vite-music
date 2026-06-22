export function generateToneAudioBuffer(
  audioContext: AudioContext,
  duration: number = 30,
  type: 'sine' | 'square' | 'sawtooth' | 'triangle' = 'sine',
  baseFrequency: number = 440
): AudioBuffer {
  const sampleRate = audioContext.sampleRate;
  const length = sampleRate * duration;
  const buffer = audioContext.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    const frequencies = [
      baseFrequency,
      baseFrequency * 1.25,
      baseFrequency * 1.5,
      baseFrequency * 2,
    ];
    const amplitudes = [0.3, 0.15, 0.1, 0.08];

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      let sample = 0;

      for (let f = 0; f < frequencies.length; f++) {
        const freq = frequencies[f];
        const amp = amplitudes[f];
        const envelope = Math.sin(Math.PI * (t / duration)) * 0.5 + 0.5;
        const lfo = Math.sin(2 * Math.PI * 0.5 * t) * 0.1 + 1;
        sample += Math.sin(2 * Math.PI * freq * t * lfo) * amp * envelope;
      }

      sample += (Math.random() * 2 - 1) * 0.02;
      data[i] = Math.max(-1, Math.min(1, sample * 0.5));
    }
  }

  return buffer;
}

export function createAudioUrlFromBuffer(
  audioContext: AudioContext,
  buffer: AudioBuffer
): string {
  const numberOfChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1;
  const bitDepth = 16;

  const bytesPerSample = bitDepth / 8;
  const blockAlign = numberOfChannels * bytesPerSample;

  const dataLength = buffer.length * blockAlign;
  const bufferLength = 44 + dataLength;

  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numberOfChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numberOfChannels; ch++) {
      const sample = buffer.getChannelData(ch)[i];
      const intSample = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, intSample * 0x7fff, true);
      offset += 2;
    }
  }

  const blob = new Blob([arrayBuffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

export interface GeneratedSongAudio {
  url: string;
  duration: number;
}

export function generateDemoSongAudio(
  songIndex: number,
  durationSeconds: number
): GeneratedSongAudio {
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  const audioContext = new AudioCtx();

  const waveTypes: ('sine' | 'square' | 'sawtooth' | 'triangle')[] = ['sine', 'triangle', 'sawtooth', 'sine', 'triangle', 'sine'];
  const frequencies = [220, 261.63, 329.63, 392, 440, 523.25];

  const waveType = waveTypes[songIndex % waveTypes.length];
  const freq = frequencies[songIndex % frequencies.length];

  const buffer = generateToneAudioBuffer(audioContext, durationSeconds, waveType, freq);
  const url = createAudioUrlFromBuffer(audioContext, buffer);

  audioContext.close();

  return { url, duration: durationSeconds };
}
