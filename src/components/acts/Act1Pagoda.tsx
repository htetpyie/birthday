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
      {/* Rising Golden Prayer Sparks Layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {sparks.map((spark) => (
            <motion.div
              key={spark.id}
              initial={{
                opacity: 0,
                scale: 0.4,
                x: `calc(50% + ${spark.xOffset * 0.35}px)`,
                y: '78dvh',
              }}
              animate={{
                opacity: [0, 1, 0.95, 0],
                scale: [0.5, 1.35, 0.8],
                x: `calc(50% + ${spark.xOffset + spark.drift}px)`,
                y: '12dvh',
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

        {/* Golden pagoda radiance glow */}
        <motion.div
          key={auraBurst}
          initial={{ opacity: offerCount > 0 ? 0.55 : 0, scale: 0.8 }}
          animate={{ opacity: 0, scale: 1.5 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          className="absolute top-12 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(245,208,118,0.45) 0%, rgba(245,208,118,0.08) 55%, transparent 72%)',
          }}
        />
      </div>

      {/* Top poetic label */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/30 bg-[#140307]/60 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act1Label}
        </span>
      </motion.div>

      {/* Bottom sleek velvet story card + interactive drag/tap offering button */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="velvet-glass relative z-30 rounded-3xl p-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <AnimeHeading className="font-myanmar-serif text-gold-shimmer text-base font-bold">
          {texts.act1Title}
        </AnimeHeading>
        <AnimeSubtitle
          text={texts.act1Body}
          className="font-padauk mt-1.5 text-[12.5px] leading-relaxed text-[#fff8f0]/92"
        />

        {/* Interactive Tap or Drag Upward Offering Button */}
        <div className="mt-3 flex flex-col items-center gap-1.5">
          <motion.button
            type="button"
            drag="y"
            dragConstraints={{ top: -48, bottom: 0 }}
            dragElastic={0.25}
            dragSnapToOrigin
            onDragEnd={handleDragEnd}
            onClick={launchPrayerSparks}
            whileTap={{ scale: 0.96 }}
            className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#f5d076]/55 bg-gradient-to-r from-[#881337]/80 via-[#b91c48]/80 to-[#881337]/80 px-3.5 py-2.5 text-sm font-medium text-[#fff8f0] shadow-[0_0_24px_rgba(245,208,118,0.28)] transition hover:border-[#f5d076] touch-none"
          >
            <motion.span
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f5d076]/20 text-[#f5d076]"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.span>
            <span className="font-padauk text-[13px] leading-snug text-[#fff8f0]">
              {texts.act1Button}
            </span>
            <Sparkles className="h-4 w-4 text-[#f5d076]" />
          </motion.button>

          <p className="font-padauk text-[11px] text-[#f5d076]/85">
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
