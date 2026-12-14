import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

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
  wish?: string;
}

const REQUIRED_LANTERNS = 3;

const SkyLanternSvg: React.FC<{ id: number }> = ({ id }) => (
  <svg viewBox="0 0 48 64" className="h-16 w-12 drop-shadow-[0_0_16px_rgba(245,208,118,0.85)]">
    <path
      d="M12 10 C12 4 36 4 36 10 L42 36 C42 46 34 52 24 52 C14 52 6 46 6 36 Z"
      fill={`url(#lanternBody-${id})`}
      stroke="#f5d076"
      strokeOpacity="0.65"
      strokeWidth="1"
    />
    <path
      d="M24 6 L24 52 M16 8 C14 22 14 38 18 50 M32 8 C34 22 34 38 30 50"
      stroke="#b45309"
      strokeOpacity="0.35"
      strokeWidth="0.9"
      fill="none"
    />
    <ellipse cx="24" cy="45" rx="7" ry="5" fill="#fff8f0" opacity="0.95" />
    <ellipse cx="24" cy="45" rx="4" ry="3" fill="#f5d076" />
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
  const [customWish, setCustomWish] = useState('');

  const releaseLantern = useCallback(
    (xPercent?: number, startYPercent?: number, explicitWish?: string) => {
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
      const wishes = texts.act4LanternWishes ?? [];
      const trimmed = explicitWish?.trim();
      const wish =
        trimmed && trimmed.length > 0
          ? trimmed
          : wishes.length > 0
            ? wishes[releasedCount % wishes.length]
            : undefined;

      const newLantern: Lantern = {
        id,
        xPercent: xPercent ?? 18 + Math.random() * 64,
        startY: startYPercent ?? 72,
        scale: 0.8 + Math.random() * 0.34,
        sway: (Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 24),
        duration: 5.8 + Math.random() * 2.2,
        wish,
      };

      setLanterns((prev) => [...prev.slice(-18), newLantern]);
      setReleasedCount((prev) => {
        const next = prev + 1;
        if (next === REQUIRED_LANTERNS) {
          window.setTimeout(() => {
            onGoToRoyalCard();
          }, 2700);
        }
        return next;
      });

      window.setTimeout(() => {
        setLanterns((prev) => prev.filter((l) => l.id !== id));
      }, (newLantern.duration + 0.4) * 1000);
    },
    [releasedCount, onUserInteract, onGoToRoyalCard, texts.act4LanternWishes]
  );

  const handleSkyTap = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(28, Math.min(80, ((e.clientY - rect.top) / rect.height) * 100));
    releaseLantern(xPct, yPct, customWish);
    if (customWish.trim()) setCustomWish('');
  };

  const handleSubmitWish = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    releaseLantern(50, 72, customWish);
    setCustomWish('');
  };

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col justify-between px-4 pt-20 pb-5"
      onClick={handleSkyTap}
    >
      {/* Floating Glowing Sky Lanterns with Burmese Wish Tags */}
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
                top: '-16%',
                opacity: [0, 1, 0.95, 0],
                scale: [lantern.scale * 0.8, lantern.scale, lantern.scale * 0.54],
                x: [
                  '-50%',
                  `calc(-50% + ${lantern.sway}px)`,
                  `calc(-50% - ${lantern.sway * 0.65}px)`,
                  `calc(-50% + ${lantern.sway * 0.4}px)`,
                ],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: lantern.duration, ease: 'easeOut' }}
              className="absolute flex flex-col items-center"
            >
              <SkyLanternSvg id={Math.floor(lantern.id)} />
              {lantern.wish && (
                <span className="font-padauk mt-0.5 whitespace-nowrap rounded-full border border-[#f5d076]/45 bg-[#140307]/75 px-2.5 py-0.5 text-[10px] text-[#fff3cf] shadow-[0_0_12px_rgba(245,208,118,0.45)] backdrop-blur-sm">
                  {lantern.wish}
                </span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Top badge + lantern counter */}
      <div className="flex flex-col items-center gap-1.5 text-center">
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/30 bg-[#140307]/60 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act4Label}
        </span>
        <span className="font-cinzel rounded-full border border-[#f5d076]/25 bg-[#140307]/60 px-3 py-0.5 text-[10px] tracking-widest text-[#fff3cf]">
          🏮 {Math.min(releasedCount, REQUIRED_LANTERNS)} / {REQUIRED_LANTERNS}
        </span>
      </div>

      {/* Bottom sleek story card + custom wish input & lantern release */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        onClick={(e) => e.stopPropagation()}
        className="velvet-glass relative z-30 rounded-3xl p-4 text-center"
      >
        <AnimeHeading className="font-myanmar-serif text-gold-shimmer text-base font-bold">
          {texts.act4Title}
        </AnimeHeading>
        <AnimeSubtitle
          text={texts.act4Body}
          className="font-padauk mt-1.5 text-[12.5px] leading-relaxed text-[#fff8f0]/92"
        />

        {/* Custom Wish Input + Release Button */}
        <form onSubmit={handleSubmitWish} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={customWish}
            onChange={(e) => {
              onUserInteract?.();
              setCustomWish(e.target.value);
            }}
            placeholder={texts.act4WishInputPlaceholder}
            maxLength={36}
            className="min-w-0 flex-1 rounded-2xl border border-[#f5d076]/35 bg-[#140307]/75 px-3 py-2 font-padauk text-xs text-[#fff8f0] placeholder:text-[#fff8f0]/45 focus:border-[#f5d076] focus:outline-none select-text"
          />
          <button
            type="submit"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#f5d076]/60 bg-gradient-to-r from-[#b45309]/80 via-[#d97706]/85 to-[#b45309]/80 px-3.5 py-2 font-padauk text-xs font-bold text-[#fff8f0] shadow-[0_0_20px_rgba(245,208,118,0.3)] transition active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#fff3cf]" />
            <span>{texts.act4ReleaseButton}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};
