export interface LyricLine {
  time: number;
  text: string;
  syllables?: LyricSyllable[];
}

export interface LyricSyllable {
  time: number;
  text: string;
  duration: number;
}

export interface LyricsData {
  lines: LyricLine[];
  hasKaraoke: boolean;
  title?: string;
  artist?: string;
  album?: string;
}

export type LyricMode = 'line' | 'karaoke';
