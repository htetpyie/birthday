import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Sparkles } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { AnimeSubtitle } from '../AnimeSubtitle';
import { AnimeHeading } from '../AnimeHeading';

interface Act3CakeProps {
  texts: StoryTexts;
  onGoToPresent: () => void;
  onUserInteract?: () => void;
  onLightingChange?: (state: { dimmed: boolean; spotlight: boolean }) => void;
}

export const Act3Cake: React.FC<Act3CakeProps> = ({
  texts,
  onGoToPresent,
  onUserInteract,
  onLightingChange,
}) => {
  const [candleLit, setCandleLit] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [blowLevel, setBlowLevel] = useState(0);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micRafRef = useRef<number | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);

  const stopMic = useCallback(() => {
    if (micRafRef.current !== null) {
      cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
    setBlowLevel(0);
  }, []);

  const extinguishCandle = useCallback(() => {
    if (!candleLit) return;
    onUserInteract?.();
    stopMic();
    setCandleLit(false);
    onLightingChange?.({ dimmed: true, spotlight: false });
    audioEngine.playWishChord();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([35, 45, 70]);
      } catch {
        // Ignore
      }
    }

    // Automatically glide to the Mystery Present slide after she watches the smoke & wish blessing
    window.setTimeout(() => {
      onGoToPresent();
    }, 2300);
  }, [candleLit, onUserInteract, stopMic, onLightingChange, onGoToPresent]);

  const startMicBlowDetection = useCallback(async () => {
    onUserInteract?.();
    setMicError(null);
    if (micActive) {
      stopMic();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('မိုက်ကရိုဖုန်း မရရှိနိုင်ပါ — ဖယောင်းတိုင်လေးကို တို့ထိပြီး ငြှိမ်းနိုင်ပါတယ်');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      micCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      let sustainedFrames = 0;

      const detect = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        const normalized = Math.min(1, avg / 65);
        setBlowLevel(normalized);

        if (avg > 44) {
          sustainedFrames += 1;
          if (sustainedFrames >= 5) {
            extinguishCandle();
            return;
          }
        } else {
          sustainedFrames = Math.max(0, sustainedFrames - 1);
        }

        micRafRef.current = requestAnimationFrame(detect);
      };

      micRafRef.current = requestAnimationFrame(detect);
    } catch {
      setMicError('မိုက်ကရိုဖုန်း ခွင့်ပြုချက်မရပါ — ဖယောင်းတိုင်ကို တို့ထိပြီး ငြှိမ်းနိုင်ပါတယ်');
    }
  }, [micActive, stopMic, extinguishCandle, onUserInteract]);

  useEffect(() => {
    return () => stopMic();
  }, [stopMic]);

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col justify-between px-4 pt-20 pb-5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top label */}
      <div className="text-center">
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/30 bg-[#140307]/60 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act3Label}
        </span>
      </div>

      {/* Open upper-middle zone — keeps her wish-making face & his smile 100% unobstructed */}
      <div className="flex-1" />

      {/* Lower-Third Interactive Candle + Wish Caption Dock */}
      <div className="flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {candleLit ? (
            <motion.div
              key="candle-lit"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.94 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col items-center"
            >
              {/* Compact Clickable Flickering Birthday Candle */}
              <button
                type="button"
                onClick={extinguishCandle}
                aria-label="Tap to blow out birthday candle"
                className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
              >
                <div
                  className="pointer-events-none absolute -top-8 h-24 w-24 rounded-full transition-transform duration-150"
                  style={{
                    transform: `scale(${1 + blowLevel * 0.35})`,
                    background:
                      'radial-gradient(circle, rgba(245,208,118,0.65) 0%, rgba(225,29,72,0.22) 50%, transparent 72%)',
                  }}
                />

                <div className="animate-flame relative z-10 mb-0.5">
                  <svg viewBox="0 0 36 52" className="h-11 w-8">
                    <path
                      d="M18 3 C24 14 31 24 29 36 C28 44 23.5 49 18 49 C12.5 49 8 44 7 36 C5 24 12 14 18 3Z"
                      fill="url(#flameOuterCake)"
                    />
                    <path
                      d="M18 16 C22 23 24.5 29 23.5 36.5 C23 41.5 20.8 44.5 18 44.5 C15.2 44.5 13 41.5 12.5 36.5 C11.5 29 14 23 18 16Z"
                      fill="#fff8f0"
                    />
                    <defs>
                      <linearGradient id="flameOuterCake" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fff3cf" />
                        <stop offset="48%" stopColor="#f5d076" />
                        <stop offset="100%" stopColor="#e11d48" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                <div className="h-2 w-0.5 rounded-full bg-[#3f1d24]" />

                <div className="relative h-14 w-5 overflow-hidden rounded-t-md rounded-b-lg border border-[#f5d076]/50 bg-gradient-to-b from-[#fff8f0] via-[#fce7cc] to-[#e7c49a] shadow-lg">
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent,transparent_5px,rgba(225,29,72,0.22)_5px,rgba(225,29,72,0.22)_9px)]" />
                </div>

                <div className="mt-0.5 h-3.5 w-24 rounded-t-2xl border-t border-[#f5d076]/45 bg-gradient-to-b from-[#fff8f0]/90 to-[#f5d076]/30 shadow-[0_6px_20px_rgba(0,0,0,0.45)]" />
              </button>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={startMicBlowDetection}
                  className={`velvet-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-padauk text-xs transition active:scale-95 ${
                    micActive
                      ? 'border-[#f5d076] text-[#f5d076] shadow-[0_0_16px_rgba(245,208,118,0.4)]'
                      : 'text-[#fff8f0]/90 hover:border-[#f5d076]/60'
                  }`}
                >
                  {micActive ? (
                    <>
                      <Mic className="h-3.5 w-3.5 animate-pulse text-[#e11d48]" />
                      <span>
                        {texts.act3MicBlowing} ({Math.round(blowLevel * 100)}%)
                      </span>
                    </>
                  ) : (
                    <>
                      <MicOff className="h-3.5 w-3.5 text-[#f5d076]" />
                      <span>{texts.act3MicButton}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={extinguishCandle}
                  className="cursor-pointer rounded-full border border-[#f5d076]/55 bg-[#e11d48]/80 px-3.5 py-1.5 font-padauk text-xs text-[#fff8f0] shadow-[0_0_18px_rgba(225,29,72,0.45)] transition active:scale-95"
                >
                  {texts.act3TapExtinguish}
                </button>
              </div>

              {micError && (
                <p className="font-padauk mt-1.5 max-w-[280px] text-center text-[11px] text-[#f5d076]">
                  {micError}
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="candle-out"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative flex flex-col items-center gap-2"
            >
              {/* Rising Smoke Wisps */}
              <div className="pointer-events-none flex gap-3 pb-2">
                {[0, 1, 2].map((wisp) => (
                  <motion.span
                    key={wisp}
                    initial={{ y: 14, opacity: 0.75, scale: 0.6 }}
                    animate={{
                      y: -58,
                      x: (wisp - 1) * 16,
                      opacity: 0,
                      scale: 2.2,
                    }}
                    transition={{ duration: 2.2, delay: wisp * 0.2, ease: 'easeOut' }}
                    className="h-5 w-5 rounded-full bg-[#fff8f0]/35 blur-md"
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Velvet Caption Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="velvet-glass w-full rounded-3xl p-4 text-center"
        >
          <AnimeHeading className="font-myanmar-serif text-gold-shimmer text-base font-bold">
            {texts.act3Title}
          </AnimeHeading>
          {candleLit ? (
            <AnimeSubtitle
              text={texts.act3Body}
              className="font-padauk mt-1.5 text-[12.5px] leading-relaxed text-[#fff8f0]/92"
            />
          ) : (
            <p className="font-padauk mt-1.5 inline-flex items-center justify-center gap-1.5 text-[12.5px] leading-relaxed text-[#f5d076]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{texts.act3WishDone}</span>
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
};
