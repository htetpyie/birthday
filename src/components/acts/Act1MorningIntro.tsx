import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

interface Act1MorningIntroProps {
  texts: StoryTexts;
  onGoToOffering: () => void;
}

export const Act1MorningIntro: React.FC<Act1MorningIntroProps> = ({
  texts,
  onGoToOffering,
}) => {
  return (
    <div className="relative z-20 flex h-full w-full flex-col justify-between px-4 pt-20 pb-5">
      {/* Top label */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/30 bg-[#140307]/60 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act1IntroLabel}
        </span>
      </motion.div>

      {/* Open upper-middle zone — keeps your Shwedagon faces & index-finger ring 100% visible */}
      <div className="flex-1" />

      {/* Bottom sleek velvet card */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.1 }}
        className="velvet-glass relative z-30 rounded-3xl p-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimeHeading className="font-myanmar-serif text-gold-shimmer text-base font-bold">
          {texts.act1IntroTitle}
        </AnimeHeading>
        <AnimeSubtitle
          text={texts.act1IntroBody}
          className="font-padauk mt-1.5 text-[12.5px] leading-relaxed text-[#fff8f0]/92"
        />

        <button
          type="button"
          onClick={onGoToOffering}
          className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#f5d076]/60 bg-gradient-to-r from-[#881337]/85 via-[#b91c48]/85 to-[#881337]/85 px-4 py-2.5 font-padauk text-xs font-bold text-[#fff8f0] shadow-[0_0_24px_rgba(245,208,118,0.28)] transition hover:border-[#f5d076] active:scale-95"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#f5d076]" />
          <span>{texts.act1IntroButton}</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#f5d076]" />
        </button>
      </motion.div>
    </div>
  );
};
