import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, Pause, Play, Download, Images } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { downloadKeepsakeCard } from '../../utils/keepsakeCard';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

interface Act5RoyalCardProps {
  texts: StoryTexts;
  onOpenGallery: () => void;
}

export const Act5RoyalCard: React.FC<Act5RoyalCardProps> = ({ texts, onOpenGallery }) => {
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
      className="relative z-20 flex h-full w-full flex-col items-center justify-end px-4 pt-16 pb-4"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Wide open upper half — keeps both of your faces & embrace in royal.jpg 100% crystal-clear */}
      <div className="flex-1" />

      {/* Sleek, ultra-translucent lower Royal Birthday Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full rounded-[24px] border border-[#f5d076]/45 bg-[#140307]/58 px-4 py-3.5 text-center shadow-[0_12px_40px_rgba(0,0,0,0.55),0_0_32px_rgba(245,208,118,0.16)] backdrop-blur-md"
      >
        {/* Delicate Inner Royal Gold Filigree */}
        <div className="pointer-events-none absolute inset-1.5 rounded-[18px] border border-[#f5d076]/22" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Compact Date & Honoree Header */}
          <div className="flex items-center gap-1.5 text-[#f5d076]">
            <Sparkles className="h-3 w-3 opacity-80" />
            <span className="font-cinzel text-[9.5px] font-semibold tracking-[0.26em]">
              {texts.date} • {texts.honoreeEn}
            </span>
            <Sparkles className="h-3 w-3 opacity-80" />
          </div>

          {/* Royal Heading + Name */}
          <AnimeHeading className="font-myanmar-serif text-gold-shimmer mt-1 text-base font-bold">
            {texts.act5Heading} — {texts.act5Name}
          </AnimeHeading>

          {/* Subtle Divider */}
          <div className="my-1.5 flex w-4/5 items-center justify-center gap-2.5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#f5d076]/45" />
            <Heart className="h-3 w-3 fill-[#e11d48] text-[#e11d48]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#f5d076]/45" />
          </div>

          {/* Heartfelt "Together on Your Birthday" Burmese Letter */}
          <AnimeSubtitle
            text={texts.act5Letter}
            delayStart={0.2}
            className="font-padauk text-[12px] leading-relaxed text-[#fff8f0]/95 [text-shadow:0_1px_8px_rgba(14,2,5,0.85)]"
          />

          {/* Signature */}
          <p className="font-myanmar-serif mt-1.5 text-[11.5px] font-medium text-[#f5d076]">
            — {texts.act5Signature} —
          </p>

          {/* Bundled Personal Voice Note (shown automatically when public/audio/voice.mp3 is present) */}
          {hasVoice && (
            <button
              type="button"
              onClick={handleVoiceToggle}
              className={`mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5 py-1.5 font-padauk text-[11px] transition active:scale-95 ${
                voicePlaying
                  ? 'border-[#f5d076] bg-[#f5d076]/20 text-[#fff8f0] shadow-[0_0_20px_rgba(245,208,118,0.35)]'
                  : 'border-[#f5d076]/45 bg-[#140307]/65 text-[#f5d076] hover:border-[#f5d076]/75'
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

          {/* Open Memory Slideshow Gallery + Save Keepsake Card */}
          <div className="mt-2.5 flex w-full items-center gap-2">
            <button
              type="button"
              onClick={onOpenGallery}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#f5d076]/60 bg-gradient-to-r from-[#9f1239]/85 via-[#e11d48]/85 to-[#9f1239]/85 px-3.5 py-2 font-padauk text-[11.5px] font-bold text-[#fff8f0] shadow-[0_0_18px_rgba(225,29,72,0.38)] transition active:scale-95"
            >
              <Images className="h-3.5 w-3.5 text-[#fff3cf]" />
              <span>{texts.act5GalleryButton}</span>
            </button>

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
              title={texts.act5SaveCardButton}
              aria-label={texts.act5SaveCardButton}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#f5d076]/40 bg-[#140307]/75 px-3 py-2 font-padauk text-[11.5px] text-[#f5d076] transition hover:border-[#f5d076]/75 active:scale-95 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{savingCard ? '...' : 'သိမ်းမယ်'}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
