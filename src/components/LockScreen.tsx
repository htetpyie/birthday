import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Upload, Sparkles } from 'lucide-react';
import type { StoryTexts } from '../types/story';

interface LockScreenProps {
  texts: StoryTexts;
  customSongName: string | null;
  onUploadMp3: (file: File) => void;
  onUnlock: () => void;
}

const HOLD_DURATION_MS = 1500;
const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const LockScreen: React.FC<LockScreenProps> = ({
  texts,
  customSongName,
  onUploadMp3,
  onUnlock,
}) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [shockwaves, setShockwaves] = useState<number[]>([]);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const hapticIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const triggerHeartbeatVibrate = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([45, 70, 85]);
      } catch {
        // Ignore unsupported vibration errors
      }
    }
  }, []);

  const stopHold = useCallback(() => {
    if (unlocked) return;
    setHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (hapticIntervalRef.current !== null) {
      window.clearInterval(hapticIntervalRef.current);
      hapticIntervalRef.current = null;
    }
    setProgress(0);
  }, [unlocked]);

  const startHold = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      if (unlocked) return;
      setHolding(true);
      startTimeRef.current = performance.now();

      triggerHeartbeatVibrate();
      setShockwaves((prev) => [...prev.slice(-4), Date.now()]);

      hapticIntervalRef.current = window.setInterval(() => {
        triggerHeartbeatVibrate();
        setShockwaves((prev) => [...prev.slice(-4), Date.now()]);
      }, 480);

      const tick = (now: number) => {
        const elapsed = now - startTimeRef.current;
        const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
        setProgress(pct);

        if (pct >= 1) {
          if (hapticIntervalRef.current !== null) {
            window.clearInterval(hapticIntervalRef.current);
            hapticIntervalRef.current = null;
          }
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate([60, 40, 140]);
            } catch {
              // Ignore
            }
          }
          setUnlocked(true);
          setShockwaves((prev) => [...prev, Date.now(), Date.now() + 1]);
          window.setTimeout(() => {
            onUnlock();
          }, 520);
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [unlocked, triggerHeartbeatVibrate, onUnlock]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (hapticIntervalRef.current !== null) window.clearInterval(hapticIntervalRef.current);
    };
  }, []);

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <motion.div
      className="relative z-20 flex h-full w-full flex-col items-center justify-between px-6 py-10 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.7 }}
    >
      {/* Top royal emblem & date */}
      <motion.div
        className="mt-4 flex flex-col items-center gap-3"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.7 }}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-[#f5d076]/35 bg-[#140307]/70 px-4 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#f5d076]" />
          <span className="font-cinzel text-xs tracking-[0.28em] text-[#f5d076]">
            12 JANUARY
          </span>
          <Sparkles className="h-3.5 w-3.5 text-[#f5d076]" />
        </div>

        <h1
          className="font-myanmar-serif text-gold-shimmer mt-2 text-2xl font-bold leading-relaxed sm:text-[26px]"
          style={{
            filter: 'drop-shadow(0 2px 16px rgba(245, 208, 118, 0.35))',
          }}
        >
          {texts.lockTitle}
        </h1>

        <p className="font-cinzel text-xs tracking-[0.22em] text-[#f5d076]/90">
          • 12 JANUARY •
        </p>

        <p className="font-padauk text-sm text-[#fff8f0]/80">{texts.lockSubtitle}</p>
      </motion.div>

      {/* Center tactile heartbeat thumbprint ring */}
      <div className="relative flex flex-col items-center justify-center">
        {/* Expanding golden shockwaves */}
        <AnimatePresence>
          {shockwaves.map((id) => (
            <motion.span
              key={id}
              className="pointer-events-none absolute rounded-full border border-[#f5d076]/70"
              initial={{ width: 120, height: 120, opacity: 0.85 }}
              animate={{
                width: unlocked ? 420 : 280,
                height: unlocked ? 420 : 280,
                opacity: 0,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: unlocked ? 0.65 : 1.15, ease: 'easeOut' }}
              style={{
                boxShadow: '0 0 28px rgba(245, 208, 118, 0.45)',
              }}
            />
          ))}
        </AnimatePresence>

        {/* Ambient pulsing aura */}
        <motion.div
          className="pointer-events-none absolute h-40 w-40 rounded-full"
          animate={{
            scale: holding ? [1, 1.22, 1.08] : [1, 1.12, 1],
            opacity: holding ? [0.45, 0.8, 0.55] : [0.22, 0.4, 0.22],
          }}
          transition={{ duration: holding ? 0.55 : 2.1, repeat: Infinity }}
          style={{
            background:
              'radial-gradient(circle, rgba(225,29,72,0.5) 0%, rgba(245,208,118,0.24) 52%, transparent 72%)',
          }}
        />

        <motion.button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onContextMenu={(e) => e.preventDefault()}
          whileTap={{ scale: 0.95 }}
          aria-label="Press and hold for 1.5 seconds to unlock"
          className="relative flex h-36 w-36 cursor-pointer items-center justify-center rounded-full focus:outline-none touch-none"
        >
          {/* SVG radial hold progress ring */}
          <svg
            className="absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 132 132"
          >
            <circle
              cx="66"
              cy="66"
              r={RING_RADIUS}
              fill="rgba(20, 3, 7, 0.62)"
              stroke="rgba(245, 208, 118, 0.28)"
              strokeWidth="3"
            />
            <circle
              cx="66"
              cy="66"
              r={RING_RADIUS}
              fill="none"
              stroke="url(#goldRing)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              style={{
                filter: 'drop-shadow(0 0 10px rgba(245, 208, 118, 0.9))',
              }}
            />
            <defs>
              <linearGradient id="goldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff3cf" />
                <stop offset="50%" stopColor="#f5d076" />
                <stop offset="100%" stopColor="#e11d48" />
              </linearGradient>
            </defs>
          </svg>

          {/* Pulsing Heart Thumbprint Icon */}
          <motion.div
            animate={
              holding
                ? { scale: [1, 1.18, 0.96, 1.16, 1] }
                : { scale: [1, 1.07, 1] }
            }
            transition={{
              duration: holding ? 0.55 : 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="relative flex flex-col items-center justify-center"
          >
            <svg
              viewBox="0 0 64 64"
              className="h-14 w-14"
              style={{
                filter: holding
                  ? 'drop-shadow(0 0 16px rgba(245, 208, 118, 0.95))'
                  : 'drop-shadow(0 0 10px rgba(225, 29, 72, 0.75))',
              }}
            >
              {/* Outer heart */}
              <path
                d="M32 54C32 54 9 39.8 9 22.8C9 15.2 14.9 9.5 22.2 9.5C26.5 9.5 30.2 11.7 32 15C33.8 11.7 37.5 9.5 41.8 9.5C49.1 9.5 55 15.2 55 22.8C55 39.8 32 54 32 54Z"
                fill={holding ? 'rgba(225, 29, 72, 0.45)' : 'rgba(225, 29, 72, 0.25)'}
                stroke="#f5d076"
                strokeWidth="2.2"
              />
              {/* Thumbprint ridges inside the heart */}
              <path
                d="M23 24C23 19 27 16 32 16C37 16 41 19 41 24C41 31 37 38 32 43"
                fill="none"
                stroke="#fff8f0"
                strokeOpacity="0.82"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M27 25C27 21.8 29.2 20 32 20C34.8 20 37 21.8 37 25C37 30 34.4 34.8 30.8 38.5"
                fill="none"
                stroke="#f5d076"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M31.5 25.5C32.8 25.5 33.4 26.8 33 28.5C32.4 31.2 30.8 33.4 28.5 35.4"
                fill="none"
                stroke="#fff8f0"
                strokeOpacity="0.9"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        </motion.button>

        <p className="font-padauk mt-5 max-w-[260px] text-sm leading-relaxed text-[#fff8f0]/90">
          {unlocked
            ? 'အချစ်တံခါးလေး ပွင့်သွားပါပြီ ❤️'
            : holding
              ? `နှလုံးခုန်သံ နားထောင်နေပါတယ်... ${Math.round(progress * 100)}%`
              : texts.lockHint}
        </p>
      </div>

      {/* Optional Custom MP3 Upload Footer */}
      <div className="flex flex-col items-center gap-2 pb-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/mp3,audio/mpeg,audio/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadMp3(file);
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="velvet-glass inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs text-[#f5d076] transition hover:border-[#f5d076]/60 active:scale-95"
        >
          {customSongName ? (
            <>
              <Music className="h-3.5 w-3.5 text-[#e11d48]" />
              <span className="max-w-[200px] truncate font-padauk">{customSongName}</span>
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5" />
              <span className="font-padauk">ကိုယ်ပိုင်သီချင်း (MP3) ထည့်ရန် (Optional)</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
};
