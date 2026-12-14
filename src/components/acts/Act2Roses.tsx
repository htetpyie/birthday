import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { AnimeSubtitle } from '../AnimeSubtitle';

interface Act2RosesProps {
  texts: StoryTexts;
  onUserInteract?: () => void;
}

interface PetalBurst {
  id: number;
  x: number;
  y: number;
}

const TOTAL_ROSES = 12;

const RoseSvg: React.FC<{ index: number }> = ({ index }) => (
  <svg viewBox="0 0 48 48" className="h-10 w-10 drop-shadow-[0_4px_10px_rgba(225,29,72,0.65)]">
    {/* Stem & leaves */}
    <path
      d="M24 27 C24 34 23 40 24 45"
      stroke="#15803d"
      strokeWidth="2.4"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M24 35 C19 34 16 31 15 28 C19 29 22 31 24 35Z" fill="#16a34a" />
    <path d="M24 38 C29 37 32 34 33 31 C29 32 26 34 24 38Z" fill="#22c55e" />
    {/* Outer petals */}
    <circle cx="24" cy="18" r="10.5" fill={`url(#roseOuter-${index})`} />
    <path
      d="M14 17 C14 10 21 7 24 11 C27 7 34 10 34 17 C34 24 28 28 24 28 C20 28 14 24 14 17Z"
      fill={`url(#roseInner-${index})`}
    />
    {/* Inner rose swirl */}
    <path
      d="M20 17 C20 14 23 13 25 14.5 C27 16 26 19.5 23.5 20 C21 20.5 19.5 18.5 20.5 16.5"
      fill="none"
      stroke="#ffe4e6"
      strokeOpacity="0.72"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <defs>
      <radialGradient id={`roseOuter-${index}`} cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#fb7185" />
        <stop offset="55%" stopColor="#e11d48" />
        <stop offset="100%" stopColor="#881337" />
      </radialGradient>
      <radialGradient id={`roseInner-${index}`} cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#fda4af" />
        <stop offset="50%" stopColor="#e11d48" />
        <stop offset="100%" stopColor="#9f1239" />
      </radialGradient>
    </defs>
  </svg>
);

export const Act2Roses: React.FC<Act2RosesProps> = ({ texts, onUserInteract }) => {
  const [bloomedCount, setBloomedCount] = useState(0);
  const [bursts, setBursts] = useState<PetalBurst[]>([]);

  const bloomNextRose = useCallback(
    (clientX?: number, clientY?: number) => {
      onUserInteract?.();
      if (bloomedCount >= TOTAL_ROSES) return;

      const nextCount = bloomedCount + 1;
      setBloomedCount(nextCount);
      audioEngine.playSparkChime(0.85 + nextCount * 0.05);

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(20);
        } catch {
          // Ignore
        }
      }

      if (clientX !== undefined && clientY !== undefined) {
        const burstId = Date.now() + Math.random();
        setBursts((prev) => [...prev.slice(-6), { id: burstId, x: clientX, y: clientY }]);
        window.setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b.id !== burstId));
        }, 900);
      }

      if (nextCount === TOTAL_ROSES) {
        void confetti({
          particleCount: 55,
          spread: 75,
          origin: { y: 0.62 },
          colors: ['#e11d48', '#fb7185', '#f5d076', '#fff8f0'],
        });
      }
    },
    [bloomedCount, onUserInteract]
  );

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    bloomNextRose(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col justify-between px-5 pt-24 pb-8"
      onClick={handleStageTap}
    >
      {/* Tap petal bursts */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {bursts.map((burst) =>
            Array.from({ length: 7 }).map((_, i) => {
              const angle = (i / 7) * Math.PI * 2;
              const dist = 36 + (i % 3) * 18;
              return (
                <motion.span
                  key={`${burst.id}-${i}`}
                  initial={{ x: burst.x, y: burst.y, scale: 0.4, opacity: 1 }}
                  animate={{
                    x: burst.x + Math.cos(angle) * dist,
                    y: burst.y + Math.sin(angle) * dist - 14,
                    scale: 1.15,
                    rotate: 120 * (i % 2 === 0 ? 1 : -1),
                    opacity: 0,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  className="absolute h-3 w-2.5 rounded-full bg-gradient-to-br from-[#fb7185] to-[#e11d48] shadow-[0_0_8px_rgba(225,29,72,0.8)]"
                />
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Top badge + Counter */}
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/30 bg-[#140307]/60 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act2Label}
        </span>

        <motion.div
          key={bloomedCount}
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e11d48]/45 bg-[#140307]/75 px-3.5 py-1 text-xs text-[#fff8f0]"
        >
          <Heart className="h-3.5 w-3.5 fill-[#e11d48] text-[#e11d48]" />
          <span className="font-cinzel tracking-wider text-[#f5d076]">
            {bloomedCount} / {TOTAL_ROSES}
          </span>
          <span className="font-padauk text-[11px] text-[#fff8f0]/80">နှင်းဆီနီ</span>
        </motion.div>
      </div>

      {/* Center Blooming 12 Roses Garden */}
      <div className="my-auto flex flex-col items-center justify-center py-2">
        <div className="grid grid-cols-4 gap-x-4 gap-y-2.5">
          {Array.from({ length: TOTAL_ROSES }).map((_, idx) => {
            const isBloomed = idx < bloomedCount;
            return (
              <div
                key={idx}
                className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#f5d076]/15 bg-[#140307]/35 backdrop-blur-[2px]"
              >
                <AnimatePresence>
                  {isBloomed ? (
                    <motion.div
                      initial={{ scale: 0, rotate: -35, opacity: 0 }}
                      animate={{ scale: 1, rotate: (idx % 2 === 0 ? 1 : -1) * 6, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 15,
                      }}
                    >
                      <RoseSvg index={idx} />
                    </motion.div>
                  ) : (
                    <span className="font-cinzel text-[10px] text-[#f5d076]/35">
                      {idx + 1}
                    </span>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom story card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="velvet-glass relative z-30 rounded-3xl p-5 text-center"
      >
        <h2 className="font-myanmar-serif text-gold-shimmer text-lg font-bold leading-relaxed">
          {texts.act2Title}
        </h2>
        <AnimeSubtitle
          text={texts.act2Body}
          className="font-padauk mt-2 text-[13.5px] leading-relaxed text-[#fff8f0]/90"
        />

        <div className="mt-4">
          {bloomedCount < TOTAL_ROSES ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                bloomNextRose();
              }}
              className="w-full cursor-pointer rounded-2xl border border-[#e11d48]/60 bg-gradient-to-r from-[#9f1239]/85 via-[#e11d48]/85 to-[#9f1239]/85 px-4 py-3 font-padauk text-sm text-[#fff8f0] shadow-[0_0_24px_rgba(225,29,72,0.4)] transition active:scale-95"
            >
              နှင်းဆီနီ ပွင့်လန်းစေရန် နေရာမရွေး တို့ထိပါ ({bloomedCount}/{TOTAL_ROSES}) 🌹
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-[#f5d076]/50 bg-[#f5d076]/12 px-4 py-3 font-padauk text-sm text-[#f5d076]"
            >
              {texts.act2CompleteNote}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
