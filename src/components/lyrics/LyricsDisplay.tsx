import { useState, useEffect, useRef } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { parseLRC, findCurrentLyricIndex, findCurrentSyllableIndex, generateSimpleLRC } from '../../utils/lrc/lrcParser';
import { LyricLine } from '../../types/lyrics';
import { sampleLrc } from '../../mock/songs';

export function LyricsDisplay() {
  const { currentTime, currentSong } = usePlayerStore();
  const { showLyrics, karaokeMode } = useSettingsStore();
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentSong?.lrc) {
      const parsed = parseLRC(currentSong.lrc);
      setLyrics(parsed.lines);
    } else if (currentSong) {
      const simpleLrc = generateSimpleLRC(currentSong.title, currentSong.artist);
      const parsed = parseLRC(simpleLrc);
      setLyrics(parsed.lines);
    }
  }, [currentSong]);

  useEffect(() => {
    if (lyrics.length > 0) {
      const index = findCurrentLyricIndex(lyrics, currentTime);
      setCurrentIndex(index);
    }
  }, [currentTime, lyrics]);

  useEffect(() => {
    if (containerRef.current && currentIndex >= 0) {
      const currentLine = containerRef.current.children[currentIndex] as HTMLElement;
      if (currentLine) {
        currentLine.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentIndex]);

  if (!showLyrics) return null;

  const currentLine = currentIndex >= 0 ? lyrics[currentIndex] : null;
  const currentSyllableIndex = currentLine?.syllables
    ? findCurrentSyllableIndex(currentLine.syllables, currentTime - currentLine.time)
    : -1;

  return (
    <div className="w-full h-40 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-zinc-900/80 to-transparent pointer-events-none z-10" />

      <div
        ref={containerRef}
        className="h-full overflow-y-auto scrollbar-hide flex flex-col items-center gap-2 py-16"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {lyrics.map((line, index) => {
          const isCurrent = index === currentIndex;
          const isPast = index < currentIndex;

          return (
            <div
              key={index}
              className={`text-center transition-all duration-300 ${
                isCurrent
                  ? 'text-white text-lg font-medium scale-105'
                  : isPast
                  ? 'text-zinc-600 text-sm'
                  : 'text-zinc-500 text-sm'
              }`}
            >
              {line.syllables && karaokeMode ? (
                <span className="relative">
                  {line.syllables.map((syllable, sIndex) => {
                    const isSyllableCurrent = sIndex <= currentSyllableIndex;
                    return (
                      <span
                        key={sIndex}
                        className={`transition-colors duration-100 ${
                          isSyllableCurrent ? 'text-purple-400' : 'text-zinc-400'
                        }`}
                      >
                        {syllable.text}
                      </span>
                    );
                  })}
                </span>
              ) : (
                line.text || '♪'
              )}
            </div>
          );
        })}
      </div>

      <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-zinc-900 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-zinc-900 to-transparent pointer-events-none" />
    </div>
  );
}
