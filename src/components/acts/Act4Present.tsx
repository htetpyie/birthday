import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, ChevronRight, Heart } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

interface Act4PresentProps {
  texts: StoryTexts;
  onContinue: () => void;
  onUserInteract?: () => void;
  onSpotlight?: () => void;
}

export const Act4Present: React.FC<Act4PresentProps> = ({
  texts,
  onContinue,
  onUserInteract,
  onSpotlight,
}) => {
  const [ribbonUntied, setRibbonUntied] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);

  const untieRibbon = useCallback(() => {
    if (ribbonUntied) return;
    onUserInteract?.();
    onSpotlight?.();
    setRibbonUntied(true);
    setDragProgress(1);
    audioEngine.playHarpGlissando();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([55, 45, 130]);
      } catch {
        // Ignore
      }
    }

    // Celebratory crimson & gold multi-wave confetti explosion
    void confetti({
      particleCount: 95,
      spread: 88,
      origin: { y: 0.56 },
      colors: ['#f5d076', '#e11d48', '#fff8f0', '#fb7185'],
    });
    window.setTimeout(() => {
      void confetti({
        particleCount: 60,
        angle: 60,
        spread: 60,
        origin: { x: 0.08, y: 0.65 },
        colors: ['#f5d076', '#e11d48', '#fff8f0'],
      });
      void confetti({
        particleCount: 60,
        angle: 120,
        spread: 60,
        origin: { x: 0.92, y: 0.65 },
        colors: ['#f5d076', '#e11d48', '#fff8f0'],
      });
    }, 260);
  }, [ribbonUntied, onUserInteract, onSpotlight]);

  const handleRibbonDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const pct = Math.max(0, Math.min(1, info.offset.x / 170));
    setDragProgress(pct);
    if (pct >= 0.7) {
      untieRibbon();
    }
  };

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col justify-between px-4 pt-20 pb-5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Open upper-middle zone — keeps her surprised happy face & the "သဲသဲလေးအတွက်" box 100% clear */}
      <div className="flex-1" />

      {/* Borderless Mystery Present Interactive Stage (keeps her surprised face & gift box clear!) */}
      <div className="flex flex-col items-center gap-2.5 text-center">
        <AnimatePresence mode="wait">
          {!ribbonUntied ? (
            <motion.div
              key="gift-unopened"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.5 }}
              className="flex w-full flex-col items-center gap-2"
            >
              <AnimeHeading className="font-myanmar-serif text-gold-shimmer text-lg font-bold">
                {texts.act4PresentTitle}
              </AnimeHeading>
              <AnimeSubtitle
                text={texts.act4PresentBody}
                className="font-padauk max-w-[330px] text-[13px] text-[#fff8f0]/95 [text-shadow:0_2px_12px_rgba(14,2,5,0.95)]"
              />

              <div className="relative mt-1.5 h-12 w-full max-w-[320px] overflow-hidden rounded-full border border-[#f5d076]/60 bg-[#140307]/75 p-1 shadow-[0_6px_26px_rgba(0,0,0,0.5)] backdrop-blur-md">
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#f5d076]/45 to-[#e11d48]/50 transition-all"
                  style={{ width: `${Math.max(15, dragProgress * 100)}%` }}
                />

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-8 font-padauk text-xs text-[#fff8f0]/92">
                  {texts.act4PresentSliderHint}
                </div>

                <motion.button
                  type="button"
                  drag="x"
                  dragConstraints={{ left: 0, right: 215 }}
                  dragElastic={0.08}
                  dragSnapToOrigin
                  onDrag={handleRibbonDrag}
                  onClick={untieRibbon}
                  whileTap={{ scale: 0.95 }}
                  className="relative z-10 flex h-10 w-10 cursor-grab items-center justify-center rounded-full bg-gradient-to-br from-[#fff3cf] via-[#f5d076] to-[#c68f36] text-[#140307] shadow-[0_0_18px_rgba(245,208,118,0.9)] active:cursor-grabbing touch-none"
                  aria-label="Drag or tap to untie golden ribbon"
                >
                  <ChevronRight className="h-5 w-5" />
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="gift-cue-revealed"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="velvet-glass relative w-full rounded-3xl border-[#f5d076]/65 p-4 text-center shadow-[0_0_50px_rgba(245,208,118,0.34)]"
            >
              <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-[#f5d076]/65 bg-[#e11d48]/30 shadow-[0_0_20px_rgba(225,29,72,0.45)]">
                <Sparkles className="h-4.5 w-4.5 text-[#f5d076]" />
              </div>

              <p className="font-cinzel inline-flex items-center gap-1.5 text-[9.5px] tracking-[0.26em] text-[#f5d076]">
                <Heart className="h-3 w-3 fill-[#e11d48] text-[#e11d48]" />
                <span>{texts.act4PresentSurpriseBadge}</span>
                <Heart className="h-3 w-3 fill-[#e11d48] text-[#e11d48]" />
              </p>

              <AnimeSubtitle
                text={texts.act3GiftCue}
                delayStart={0.18}
                className="font-myanmar-serif mt-2 text-[14px] font-semibold leading-loose text-[#fff8f0]"
              />

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 4.0, duration: 0.7 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  audioEngine.playSparkChime(1.2);
                  onContinue();
                }}
                className="mt-3.5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#f5d076]/60 bg-gradient-to-r from-[#9f1239]/85 via-[#e11d48]/85 to-[#9f1239]/85 px-5 py-2 font-padauk text-xs font-bold text-[#fff8f0] shadow-[0_0_22px_rgba(225,29,72,0.4)] transition hover:border-[#f5d076]"
              >
                <Heart className="h-3.5 w-3.5 fill-[#fff3cf] text-[#fff3cf]" />
                <span>{texts.act4PresentContinueButton}</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
