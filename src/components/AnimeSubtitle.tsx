import React from 'react';
import { motion } from 'framer-motion';

interface AnimeSubtitleProps {
  text: string;
  className?: string;
  delayStart?: number;
}

/**
 * Splits Burmese / poetic prose into natural breathing phrases (on spaces or Burmese punctuation)
 * and reveals them smoothly like a heartfelt anime ending subtitle.
 */
export const AnimeSubtitle: React.FC<AnimeSubtitleProps> = ({
  text,
  className = '',
  delayStart = 0.12,
}) => {
  const chunks = text.split(/(?<=[။…\s])/u).filter(Boolean);

  return (
    <p className={className}>
      {chunks.map((chunk, i) => (
        <motion.span
          key={`${i}-${chunk.slice(0, 6)}`}
          initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: 0.48,
            delay: delayStart + i * 0.065,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline"
        >
          {chunk}
        </motion.span>
      ))}
    </p>
  );
};
