import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, PenLine, RotateCcw, Sparkles } from 'lucide-react';
import type { StoryTexts } from '../../types/story';

interface Act5RoyalCardProps {
  texts: StoryTexts;
  onOpenCustomize: () => void;
  onReplay: () => void;
}

export const Act5RoyalCard: React.FC<Act5RoyalCardProps> = ({
  texts,
  onOpenCustomize,
  onReplay,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void confetti({
        particleCount: 65,
        spread: 80,
        origin: { y: 0.35 },
        colors: ['#f5d076', '#fff8f0', '#e11d48'],
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col items-center justify-center px-5 pt-20 pb-8"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Ornate Royal Gold Birthday Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="velvet-glass relative w-full rounded-[28px] border-[#f5d076]/55 p-6 text-center shadow-[0_0_60px_rgba(245,208,118,0.22)]"
      >
        {/* Inner Royal Gold Filigree Frame */}
        <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[#f5d076]/30" />

        {/* Corner Sparkle Accents */}
        <Sparkles className="pointer-events-none absolute top-4 left-4 h-3.5 w-3.5 text-[#f5d076]/70" />
        <Sparkles className="pointer-events-none absolute top-4 right-4 h-3.5 w-3.5 text-[#f5d076]/70" />
        <Sparkles className="pointer-events-none absolute bottom-4 left-4 h-3.5 w-3.5 text-[#f5d076]/70" />
        <Sparkles className="pointer-events-none absolute bottom-4 right-4 h-3.5 w-3.5 text-[#f5d076]/70" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Date */}
          <span className="font-cinzel inline-flex items-center gap-2 rounded-full border border-[#f5d076]/40 bg-[#140307]/75 px-4 py-1 text-[11px] font-semibold tracking-[0.28em] text-[#f5d076]">
            12 JANUARY
          </span>

          {/* Royal Heading */}
          <h2 className="font-myanmar-serif text-gold-shimmer mt-4 text-2xl font-bold leading-relaxed">
            {texts.act5Heading}
          </h2>

          {/* Honoree Name */}
          <p className="font-myanmar-serif mt-1.5 text-base font-semibold text-[#fff8f0]">
            {texts.act5Name}
          </p>
          <p className="font-cinzel mt-0.5 text-[10px] tracking-[0.26em] text-[#f5d076]/80">
            THIRI KO KO
          </p>

          {/* Ornamental Divider */}
          <div className="my-4 flex w-full items-center justify-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#f5d076]/55" />
            <Heart className="h-4 w-4 fill-[#e11d48] text-[#e11d48]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#f5d076]/55" />
          </div>

          {/* Burmese Love Letter */}
          <p className="font-padauk text-[14px] leading-relaxed text-[#fff8f0]/92">
            {texts.act5Letter}
          </p>

          {/* Signature */}
          <p className="font-myanmar-serif mt-4 text-sm font-medium text-[#f5d076]">
            — {texts.act5Signature} —
          </p>

          {/* Actions: Customize Text & Replay */}
          <div className="mt-6 flex w-full items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCustomize}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#f5d076]/60 bg-gradient-to-r from-[#9f1239]/85 via-[#e11d48]/85 to-[#9f1239]/85 px-4 py-3 font-padauk text-xs font-bold text-[#fff8f0] shadow-[0_0_24px_rgba(225,29,72,0.4)] transition active:scale-95"
            >
              <PenLine className="h-3.5 w-3.5 text-[#fff3cf]" />
              <span>Customize Text</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#f5d076]/35 bg-[#140307]/80 px-4 py-3 font-padauk text-xs text-[#f5d076] transition hover:border-[#f5d076]/70 active:scale-95"
              aria-label="Replay story from the beginning"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>ပြန်ကြည့်မယ်</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
