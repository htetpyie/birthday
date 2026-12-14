import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface AnimeSubtitleProps {
  text: string;
  className?: string;
  delayStart?: number;
  speedMs?: number;
}

/**
 * Splits Burmese text into intact Myanmar grapheme clusters using Intl.Segmenter
 * so stacked consonants/vowels (e.g. ကြ, ပြ, လှူ) never break or show dotted circles.
 */
function segmentMyanmarGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('my', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export const AnimeSubtitle: React.FC<AnimeSubtitleProps> = ({
  text,
  className = '',
  delayStart = 0.25,
  speedMs = 26,
}) => {
  const graphemes = useMemo(() => segmentMyanmarGraphemes(text), [text]);
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0);
    let timer: number | null = null;

    const startTimer = window.setTimeout(() => {
      timer = window.setInterval(() => {
        setVisibleCount((prev) => {
          if (prev >= graphemes.length) {
            if (timer !== null) window.clearInterval(timer);
            return prev;
          }
          return prev + 1;
        });
      }, speedMs);
    }, delayStart * 1000);

    return () => {
      window.clearTimeout(startTimer);
      if (timer !== null) window.clearInterval(timer);
    };
  }, [graphemes, delayStart, speedMs]);

  const isTyping = visibleCount < graphemes.length;
  const visibleText = graphemes.slice(0, visibleCount).join('');

  return (
    <motion.p
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.max(0, delayStart - 0.1) }}
      className={`relative ${className}`}
    >
      <span>{visibleText}</span>
      {isTyping && (
        <motion.span
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 0.65, repeat: Infinity }}
          className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] rounded-full bg-[#f5d076] shadow-[0_0_8px_rgba(245,208,118,0.95)]"
        />
      )}
    </motion.p>
  );
};
