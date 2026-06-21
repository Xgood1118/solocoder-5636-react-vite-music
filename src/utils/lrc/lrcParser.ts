import { LyricsData, LyricLine, LyricSyllable } from '../../types/lyrics';

const TIME_REGEX = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/g;
const LRC_META_REGEX = /\[ti:([^\]]+)\]|\[ar:([^\]]+)\]|\[al:([^\]]+)\]/g;

export function parseLRC(lrcText: string): LyricsData {
  const lines: LyricLine[] = [];
  let title = '';
  let artist = '';
  let album = '';
  let hasKaraoke = false;

  const metaMatches = lrcText.matchAll(LRC_META_REGEX);
  for (const match of metaMatches) {
    if (match[1]) title = match[1];
    if (match[2]) artist = match[2];
    if (match[3]) album = match[3];
  }

  const lrcLines = lrcText.split('\n');

  for (const line of lrcLines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const timeMatches = [...trimmedLine.matchAll(TIME_REGEX)];
    if (timeMatches.length === 0) continue;

    let text = trimmedLine.replace(TIME_REGEX, '').trim();
    const syllables = parseKaraoke(text);
    if (syllables.length > 1) {
      hasKaraoke = true;
    }

    for (const timeMatch of timeMatches) {
      const minutes = parseInt(timeMatch[1], 10);
      const seconds = parseInt(timeMatch[2], 10);
      const milliseconds = timeMatch[3] ? parseInt(timeMatch[3].padEnd(3, '0'), 10) : 0;
      const time = minutes * 60 + seconds + milliseconds / 1000;

      if (syllables.length > 1) {
        lines.push({
          time,
          text: syllables.map(s => s.text).join(''),
          syllables: syllables.map((s, i) => ({
            time: time + s.time,
            text: s.text,
            duration: s.duration,
          })),
        });
      } else {
        lines.push({
          time,
          text,
        });
      }
    }
  }

  lines.sort((a, b) => a.time - b.time);

  return {
    lines,
    hasKaraoke,
    title,
    artist,
    album,
  };
}

function parseKaraoke(text: string): { time: number; text: string; duration: number }[] {
  const syllableRegex = /<(\d{2}):(\d{2})\.(\d{2,3})>([^<]+)/g;
  const syllables: { time: number; text: string; duration: number }[] = [];

  const matches = [...text.matchAll(syllableRegex)];
  if (matches.length === 0) {
    return [{ time: 0, text, duration: 0 }];
  }

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const minutes = parseInt(match[1], 10);
    const seconds = parseInt(match[2], 10);
    const milliseconds = parseInt(match[3].padEnd(3, '0'), 10);
    const time = minutes * 60 + seconds + milliseconds / 1000;
    const syllableText = match[4];

    let duration = 0;
    if (i < matches.length - 1) {
      const nextMatch = matches[i + 1];
      const nextMin = parseInt(nextMatch[1], 10);
      const nextSec = parseInt(nextMatch[2], 10);
      const nextMs = parseInt(nextMatch[3].padEnd(3, '0'), 10);
      const nextTime = nextMin * 60 + nextSec + nextMs / 1000;
      duration = nextTime - time;
    }

    syllables.push({
      time,
      text: syllableText,
      duration,
    });
  }

  return syllables;
}

export function findCurrentLyricIndex(lines: LyricLine[], currentTime: number): number {
  if (lines.length === 0) return -1;

  let left = 0;
  let right = lines.length - 1;
  let result = -1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (lines[mid].time <= currentTime) {
      result = mid;
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return result;
}

export function findCurrentSyllableIndex(syllables: LyricSyllable[], currentTime: number): number {
  if (!syllables || syllables.length === 0) return -1;

  for (let i = syllables.length - 1; i >= 0; i--) {
    if (syllables[i].time <= currentTime) {
      return i;
    }
  }

  return -1;
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function generateSimpleLRC(songTitle: string, artist: string): string {
  return `[ti:${songTitle}]
[ar:${artist}]
[00:00.00]♪ 纯音乐 ♪
[00:10.00]♪
[00:20.00]♪
[00:30.00]♪
[00:40.00]♪
[00:50.00]♪
[01:00.00]♪
[01:10.00]♪
[01:20.00]♪
[01:30.00]♪
[01:40.00]♪
[01:50.00]♪
[02:00.00]♪
[02:10.00]♪
[02:20.00]♪
[02:30.00]♪
[02:40.00]♪
[02:50.00]♪
[03:00.00]♪
[03:10.00]♪
[03:20.00]♪
[03:30.00]♪
[03:40.00]♪
[03:50.00]♪
[04:00.00]♪
`;
}
