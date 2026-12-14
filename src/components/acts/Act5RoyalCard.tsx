import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, RotateCcw, Sparkles, Pause, Play, Download } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { downloadKeepsakeCard } from '../../utils/keepsakeCard';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

interface Act5RoyalCardProps {
  texts: StoryTexts;
  onReplay: () => void;
}

export const Act5RoyalCard: React.FC<Act5RoyalCardProps> = ({ texts, onReplay }) => {
  const [hasVoice, setHasVoice] = useState(() => audioEngine.hasVoiceNote());
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [savingCard, setSavingCard] = useState(false);

  useEffect(() => {
    void audioEngine.initBundledAudio().then(({ hasVoice: available }) => {
      setHasVoice(available);
      if (available) {
        audioEngine.onVoiceEnded(() => setVoicePlaying(false));
      }
    });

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

  const handleVoiceToggle = () => {
    const playing = audioEngine.toggleVoiceNote();
    setVoicePlaying(playing);
  };

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col items-center justify-end px-4 pt-20 pb-5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Ornate Royal Gold Birthday Card docked gracefully in the lower half so faces stay visible above */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="velvet-glass relative w-full rounded-[26px] border-[#f5d076]/55 p-4.5 text-center shadow-[0_0_50px_rgba(245,208,118,0.22)]"
      >
        {/* Inner Royal Gold Filigree Frame */}
        <div className="pointer-events-none absolute inset-2 rounded-[18px] border border-[#f5d076]/28" />

        {/* Corner Sparkle Accents */}
        <Sparkles className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 text-[#f5d076]/70" />
        <Sparkles className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 text-[#f5d076]/70" />
        <Sparkles className="pointer-events-none absolute bottom-3.5 left-3.5 h-3 w-3 text-[#f5d076]/70" />
        <Sparkles className="pointer-events-none absolute bottom-3.5 right-3.5 h-3 w-3 text-[#f5d076]/70" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Date */}
          <span className="font-cinzel inline-flex items-center gap-2 rounded-full border border-[#f5d076]/40 bg-[#140307]/75 px-3.5 py-0.5 text-[10px] font-semibold tracking-[0.26em] text-[#f5d076]">
            {texts.date}
          </span>

          {/* Royal Heading */}
          <AnimeHeading className="font-myanmar-serif text-gold-shimmer mt-2 text-lg font-bold">
            {texts.act5Heading}
          </AnimeHeading>

          {/* Honoree Name */}
          <p className="font-myanmar-serif mt-0.5 text-sm font-semibold text-[#fff8f0]">
            {texts.act5Name}
          </p>
          <p className="font-cinzel text-[9px] tracking-[0.26em] text-[#f5d076]/80">
            {texts.honoreeEn}
          </p>

          {/* Ornamental Divider */}
          <div className="my-2.5 flex w-full items-center justify-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#f5d076]/55" />
            <Heart className="h-3.5 w-3.5 fill-[#e11d48] text-[#e11d48]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#f5d076]/55" />
          </div>

          {/* Anime-style Burmese Love Letter */}
          <AnimeSubtitle
            text={texts.act5Letter}
            delayStart={0.2}
            className="font-padauk text-[12.5px] leading-relaxed text-[#fff8f0]/92"
          />

          {/* Signature */}
          <p className="font-myanmar-serif mt-2 text-xs font-medium text-[#f5d076]">
            — {texts.act5Signature} —
          </p>

          {/* Bundled Personal Voice Note (shown automatically when public/audio/voice.mp3 is present) */}
          {hasVoice && (
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3.5 py-2 font-padauk text-[11.5px] transition active:scale-95 ${
                voicePlaying
                  ? 'border-[#f5d076] bg-[#f5d076]/20 text-[#fff8f0] shadow-[0_0_20px_rgba(245,208,118,0.35)]'
                  : 'border-[#f5d076]/45 bg-[#140307]/70 text-[#f5d076] hover:border-[#f5d076]/75'
              }`}
            >
              {voicePlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#e11d48]" />
                  <span>{texts.act5VoicePlaying}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#f5d076]" />
                  <span>{texts.act5VoicePlay}</span>
                </>
              )}
            </button>
          )}

          {/* Keepsake Save Card + Replay Actions */}
          <div className="mt-3 flex w-full items-center gap-2">
            <button
              type="button"
              disabled={savingCard}
              onClick={async () => {
                setSavingCard(true);
                try {
                  await downloadKeepsakeCard(texts);
                } finally {
                  setSavingCard(false);
                }
              }}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#f5d076]/60 bg-gradient-to-r from-[#9f1239]/85 via-[#e11d48]/85 to-[#9f1239]/85 px-3.5 py-2.5 font-padauk text-xs font-bold text-[#fff8f0] shadow-[0_0_20px_rgba(225,29,72,0.38)] transition active:scale-95 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 text-[#fff3cf]" />
              <span>{savingCard ? '...' : texts.act5SaveCardButton}</span>
            </button>

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#f5d076]/35 bg-[#140307]/80 px-3.5 py-2.5 font-padauk text-xs text-[#f5d076] transition hover:border-[#f5d076]/70 active:scale-95"
              aria-label="Replay story from the beginning"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{texts.act5ReplayButton}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
