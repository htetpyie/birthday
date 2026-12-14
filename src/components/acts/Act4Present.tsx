import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Sparkles, ChevronRight, Heart } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

interface Act4PresentProps {
  texts: StoryTexts;
  onUserInteract?: () => void;
  onSpotlight?: () => void;
}

export const Act4Present: React.FC<Act4PresentProps> = ({
  texts,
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
      {/* Top label */}
      <div className="text-center">
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/35 bg-[#140307]/65 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act4PresentLabel}
        </span>
      </div>

      {/* Open upper-middle zone — keeps her surprised happy face & the "သဲသဲလေးအတွက်" box 100% clear */}
      <div className="flex-1" />

      {/* Lower-Third Mystery Present Interactive Stage */}
      <div className="flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {!ribbonUntied ? (
            <motion.div
              key="gift-unopened"
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.55 }}
              className="flex w-full flex-col items-center gap-3"
            >
              {/* Floating Golden-Ribbon Gift Emblem */}
              <motion.div
                animate={{ y: [0, -6, 0], rotate: [0, -1.5, 1.5, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                onClick={untieRibbon}
                className="relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-2xl border border-[#f5d076]/65 bg-gradient-to-br from-[#9f1239]/90 via-[#5a0b1e]/95 to-[#140307] shadow-[0_0_36px_rgba(245,208,118,0.38)]"
              >
                <div className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 bg-gradient-to-b from-[#fff3cf] via-[#f5d076] to-[#b88628]" />
                <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 bg-gradient-to-r from-[#b88628] via-[#f5d076] to-[#fff3cf]" />
                <div className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#fff3cf] bg-[#140307]/85 shadow-lg">
                  <Gift className="h-4.5 w-4.5 text-[#f5d076]" />
                </div>
              </motion.div>

              {/* Draggable Golden Ribbon Slider + Caption Card */}
              <div className="velvet-glass w-full rounded-3xl p-4 text-center">
                <AnimeHeading className="font-myanmar-serif text-gold-shimmer text-base font-bold">
                  {texts.act4PresentTitle}
                </AnimeHeading>
                <AnimeSubtitle
                  text={texts.act4PresentBody}
                  className="font-padauk mt-1 text-[12.5px] leading-relaxed text-[#fff8f0]/92"
                />

                <div className="relative mt-3 h-12 w-full overflow-hidden rounded-full border border-[#f5d076]/55 bg-[#140307]/85 p-1 backdrop-blur-md">
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#f5d076]/45 to-[#e11d48]/50 transition-all"
                    style={{ width: `${Math.max(15, dragProgress * 100)}%` }}
                  />

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-8 font-padauk text-xs text-[#fff8f0]/90">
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
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="gift-cue-revealed"
              initial={{ opacity: 0, scale: 0.86, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="velvet-glass relative w-full rounded-3xl border-[#f5d076]/65 p-5 text-center shadow-[0_0_50px_rgba(245,208,118,0.34)]"
            >
              <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#f5d076]/65 bg-[#e11d48]/30 shadow-[0_0_20px_rgba(225,29,72,0.45)]">
                <Sparkles className="h-5 w-5 text-[#f5d076]" />
              </div>

              <p className="font-cinzel inline-flex items-center gap-1.5 text-[10px] tracking-[0.26em] text-[#f5d076]">
                <Heart className="h-3 w-3 fill-[#e11d48] text-[#e11d48]" />
                <span>{texts.act4PresentSurpriseBadge}</span>
                <Heart className="h-3 w-3 fill-[#e11d48] text-[#e11d48]" />
              </p>

              <AnimeSubtitle
                text={texts.act3GiftCue}
                delayStart={0.18}
                className="font-myanmar-serif mt-2.5 text-[14.5px] font-semibold leading-loose text-[#fff8f0]"
              />

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.78 }}
                transition={{ delay: 4.5, duration: 0.8 }}
                className="font-padauk mt-3 text-[11px] text-[#f5d076]"
              >
                {texts.act4PresentSwipeHint}
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
