import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import { Sparkles, ArrowUp } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

interface Act1PagodaProps {
  texts: StoryTexts;
  onComplete: () => void;
  onUserInteract?: () => void;
}

const REQUIRED_OFFERINGS = 3;

interface PrayerSpark {
  id: number;
  xOffset: number;
  size: number;
  duration: number;
  drift: number;
}

export const Act1Pagoda: React.FC<Act1PagodaProps> = ({
  texts,
  onComplete,
  onUserInteract,
}) => {
  const [sparks, setSparks] = useState<PrayerSpark[]>([]);
  const [offerCount, setOfferCount] = useState(0);
  const [auraBurst, setAuraBurst] = useState(0);

  const launchPrayerSparks = useCallback(() => {
    onUserInteract?.();
    audioEngine.playTempleBell();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(25);
      } catch {
        // Ignore
      }
    }

    const baseId = Date.now() + Math.random();
    const newSparks: PrayerSpark[] = Array.from({ length: 14 }, (_, idx) => ({
      id: baseId + idx,
      xOffset: (Math.random() - 0.5) * 210,
      size: 5 + Math.random() * 8,
      duration: 1.5 + Math.random() * 1.1,
      drift: (Math.random() - 0.5) * 65,
    }));

    setSparks((prev) => [...prev.slice(-36), ...newSparks]);
    setAuraBurst((b) => b + 1);
    setOfferCount((prev) => {
      const next = prev + 1;
      if (next === REQUIRED_OFFERINGS) {
        window.setTimeout(() => {
          onComplete();
        }, 1600);
      }
      return next;
    });

    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !newSparks.some((ns) => ns.id === s.id)));
    }, 2800);
  }, [onComplete, onUserInteract]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -28 || info.velocity.y < -140) {
      launchPrayerSparks();
    }
  };

  return (
    <div className="relative z-20 flex h-full w-full flex-col justify-between px-4 pt-20 pb-5">
      {/* Rising Golden Prayer Sparks anchored to the Friday Corner shrine */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {sparks.map((spark) => (
            <motion.div
              key={spark.id}
              initial={{
                opacity: 0,
                scale: 0.4,
                x: `calc(50% + ${spark.xOffset * 0.28}px)`,
                y: '58dvh',
              }}
              animate={{
                opacity: [0, 1, 0.95, 0],
                scale: [0.5, 1.35, 0.8],
                x: `calc(50% + ${spark.xOffset * 0.65 + spark.drift}px)`,
                y: '10dvh',
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: spark.duration, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0 rounded-full"
              style={{
                width: spark.size,
                height: spark.size,
                background:
                  'radial-gradient(circle, #fff8f0 0%, #f5d076 55%, rgba(245,208,118,0) 100%)',
                boxShadow: '0 0 14px rgba(245, 208, 118, 0.95)',
              }}
            />
          ))}
        </AnimatePresence>

        {/* Golden pagoda radiance glow over Shwedagon spire */}
        <motion.div
          key={auraBurst}
          initial={{ opacity: offerCount > 0 ? 0.55 : 0, scale: 0.8 }}
          animate={{ opacity: 0, scale: 1.5 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          className="absolute top-[18%] left-1/2 h-56 w-56 -translate-x-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245,208,118,0.48) 0%, rgba(245,208,118,0.08) 55%, transparent 72%)',
          }}
        />
      </div>

      {/* Open upper area — keeps Shwedagon & your faces 100% uncluttered */}
      <div className="flex-1" />

      {/* Borderless anime-cinema subtitle + floating offering pill */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.1 }}
        className="relative z-30 flex flex-col items-center px-1 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimeHeading
          className="font-myanmar-serif text-gold-shimmer text-lg font-bold"
        >
          {texts.act1Title}
        </AnimeHeading>
        <AnimeSubtitle
          text={texts.act1Body}
          className="font-padauk mt-1 max-w-[340px] text-[13px] text-[#fff8f0]/95 [text-shadow:0_2px_12px_rgba(14,2,5,0.95)]"
        />

        {/* Interactive Tap or Drag Upward Offering Pill */}
        <div className="mt-3.5 flex w-full max-w-[310px] flex-col items-center gap-1.5">
          <motion.button
            type="button"
            drag="y"
            dragConstraints={{ top: -48, bottom: 0 }}
            dragElastic={0.25}
            dragSnapToOrigin
            onDragEnd={handleDragEnd}
            onClick={launchPrayerSparks}
            whileTap={{ scale: 0.96 }}
            className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#f5d076]/60 bg-gradient-to-r from-[#881337]/85 via-[#b91c48]/85 to-[#881337]/85 px-4 py-2.5 text-xs font-medium text-[#fff8f0] shadow-[0_6px_26px_rgba(0,0,0,0.45),0_0_20px_rgba(245,208,118,0.28)] backdrop-blur-md transition hover:border-[#f5d076] touch-none"
          >
            <motion.span
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f5d076]/20 text-[#f5d076]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </motion.span>
            <span className="font-padauk text-[12.5px] leading-snug text-[#fff8f0]">
              {texts.act1Button}
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#f5d076]" />
          </motion.button>

          <p className="font-padauk text-[11px] text-[#f5d076]/95 [text-shadow:0_1px_10px_rgba(14,2,5,0.95)]">
            {offerCount === 0
              ? texts.act1HintInitial
              : offerCount >= REQUIRED_OFFERINGS
                ? 'ဆုတောင်းမေတ္တာများ ပြည့်ဝပါစေ ✨'
                : `ရွှေရောင်ဆုတောင်းမီးပွား (${offerCount}/${REQUIRED_OFFERINGS}) ✨`}
          </p>
        </div>
      </motion.div>
    </div>
  );
};
