import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';

interface Act4LanternsProps {
  texts: StoryTexts;
  onGoToRoyalCard: () => void;
  onUserInteract?: () => void;
}

interface Lantern {
  id: number;
  xPercent: number;
  startY: number;
  scale: number;
  sway: number;
  duration: number;
}

const SkyLanternSvg: React.FC<{ id: number }> = ({ id }) => (
  <svg viewBox="0 0 48 64" className="h-16 w-12 drop-shadow-[0_0_16px_rgba(245,208,118,0.85)]">
    {/* Lantern paper body */}
    <path
      d="M12 10 C12 4 36 4 36 10 L42 36 C42 46 34 52 24 52 C14 52 6 46 6 36 Z"
      fill={`url(#lanternBody-${id})`}
      stroke="#f5d076"
      strokeOpacity="0.65"
      strokeWidth="1"
    />
    {/* Subtle vertical ribs */}
    <path
      d="M24 6 L24 52 M16 8 C14 22 14 38 18 50 M32 8 C34 22 34 38 30 50"
      stroke="#b45309"
      strokeOpacity="0.35"
      strokeWidth="0.9"
      fill="none"
    />
    {/* Inner flame glow */}
    <ellipse cx="24" cy="45" rx="7" ry="5" fill="#fff8f0" opacity="0.95" />
    <ellipse cx="24" cy="45" rx="4" ry="3" fill="#f5d076" />
    {/* Bottom rim */}
    <ellipse
      cx="24"
      cy="52"
      rx="9"
      ry="2.2"
      fill="none"
      stroke="#f5d076"
      strokeWidth="1.2"
    />
    <defs>
      <radialGradient id={`lanternBody-${id}`} cx="50%" cy="76%" r="72%">
        <stop offset="0%" stopColor="#fff8f0" />
        <stop offset="35%" stopColor="#f5d076" />
        <stop offset="78%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#9f1239" stopOpacity="0.88" />
      </radialGradient>
    </defs>
  </svg>
);

export const Act4Lanterns: React.FC<Act4LanternsProps> = ({
  texts,
  onGoToRoyalCard,
  onUserInteract,
}) => {
  const [lanterns, setLanterns] = useState<Lantern[]>([
    { id: 1, xPercent: 24, startY: 72, scale: 0.85, sway: 18, duration: 7.2 },
    { id: 2, xPercent: 72, startY: 66, scale: 0.72, sway: -16, duration: 8.1 },
  ]);
  const [releasedCount, setReleasedCount] = useState(0);

  const releaseLantern = useCallback(
    (xPercent?: number, startYPercent?: number) => {
      onUserInteract?.();
      audioEngine.playSparkChime(0.95 + (releasedCount % 5) * 0.06);

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(18);
        } catch {
          // Ignore
        }
      }

      const id = Date.now() + Math.random();
      const newLantern: Lantern = {
        id,
        xPercent: xPercent ?? 16 + Math.random() * 68,
        startY: startYPercent ?? 76,
        scale: 0.75 + Math.random() * 0.45,
        sway: (Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 24),
        duration: 5.2 + Math.random() * 2.4,
      };

      setLanterns((prev) => [...prev.slice(-18), newLantern]);
      setReleasedCount((c) => c + 1);

      window.setTimeout(() => {
        setLanterns((prev) => prev.filter((l) => l.id !== id));
      }, (newLantern.duration + 0.4) * 1000);
    },
    [releasedCount, onUserInteract]
  );

  const handleSkyTap = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(28, Math.min(82, ((e.clientY - rect.top) / rect.height) * 100));
    releaseLantern(xPct, yPct);
  };

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col justify-between px-5 pt-24 pb-8"
      onClick={handleSkyTap}
    >
      {/* Floating Glowing Sky Lanterns */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {lanterns.map((lantern) => (
            <motion.div
              key={lantern.id}
              initial={{
                left: `${lantern.xPercent}%`,
                top: `${lantern.startY}%`,
                opacity: 0,
                scale: lantern.scale * 0.65,
                x: '-50%',
              }}
              animate={{
                top: '-14%',
                opacity: [0, 1, 0.95, 0],
                scale: [lantern.scale * 0.8, lantern.scale, lantern.scale * 0.52],
                x: [
                  '-50%',
                  `calc(-50% + ${lantern.sway}px)`,
                  `calc(-50% - ${lantern.sway * 0.65}px)`,
                  `calc(-50% + ${lantern.sway * 0.4}px)`,
                ],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: lantern.duration, ease: 'easeOut' }}
              className="absolute"
            >
              <SkyLanternSvg id={Math.floor(lantern.id)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Top badge */}
      <div className="text-center">
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/30 bg-[#140307]/60 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act4Label}
        </span>
      </div>

      {/* Bottom story card + lantern release & transition to Act 5 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="velvet-glass relative z-30 rounded-3xl p-5 text-center"
      >
        <h2 className="font-myanmar-serif text-gold-shimmer text-lg font-bold leading-relaxed">
          {texts.act4Title}
        </h2>
        <p className="font-padauk mt-2 text-[13.5px] leading-relaxed text-[#fff8f0]/90">
          {texts.act4Body}
        </p>

        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              releaseLantern();
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#f5d076]/55 bg-gradient-to-r from-[#b45309]/70 via-[#d97706]/75 to-[#b45309]/70 px-4 py-3 font-padauk text-sm text-[#fff8f0] shadow-[0_0_24px_rgba(245,208,118,0.3)] transition active:scale-95"
          >
            <Sparkles className="h-4 w-4 text-[#fff3cf]" />
            <span>
              မီးပုံးပျံ လွှတ်တင်မယ် {releasedCount > 0 ? `(${releasedCount})` : '🏮'}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onGoToRoyalCard();
            }}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#f5d076]/35 bg-[#140307]/75 px-4 py-2.5 font-padauk text-xs text-[#f5d076] transition hover:border-[#f5d076]/75 active:scale-95"
          >
            <span>နောက်ဆုံး ရွှေရောင်မွေးနေ့ကတ် ဖွင့်မယ်</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
