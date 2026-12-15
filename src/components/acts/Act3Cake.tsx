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
      {/* Interactive Candle Halo & Smoke anchored directly over the real candle in cake.jpg */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence>
          {candleLit ? (
            <motion.button
              key="real-candle-halo"
              type="button"
              onClick={extinguishCandle}
              aria-label="Tap candle flame to blow out"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-auto absolute top-[60%] left-[60.5%] h-20 w-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus:outline-none"
            >
              <span
                className="animate-flame block h-full w-full rounded-full mix-blend-screen transition-transform duration-150"
                style={{
                  transform: `scale(${1 + blowLevel * 0.45})`,
                  background:
                    'radial-gradient(circle, rgba(255,248,240,0.85) 0%, rgba(245,208,118,0.55) 36%, rgba(225,29,72,0.14) 68%, transparent 100%)',
                }}
              />
            </motion.button>
          ) : (
            <div
              key="real-candle-smoke"
              className="absolute top-[59%] left-[60.5%] -translate-x-1/2 -translate-y-1/2"
            >
              {[0, 1, 2, 3].map((wisp) => (
                <motion.span
                  key={wisp}
                  initial={{ x: 0, y: 0, opacity: 0.82, scale: 0.45 }}
                  animate={{
                    x: (wisp % 2 === 0 ? 1 : -1) * (10 + wisp * 7),
                    y: -95 - wisp * 18,
                    opacity: 0,
                    scale: 2.6,
                  }}
                  transition={{
                    duration: 2.1 + wisp * 0.15,
                    delay: wisp * 0.18,
                    ease: 'easeOut',
                  }}
                  className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff8f0]/45 blur-md"
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Open upper-middle zone — keeps her wish-making face & the illustrated birthday cake 100% clear */}
      <div className="flex-1" />

      {/* Borderless Anime-Cinema Subtitle + Compact Blow/Tap Candle Pills */}
      <div className="flex flex-col items-center gap-2.5 text-center">
        <AnimeHeading className="font-myanmar-serif text-gold-shimmer text-lg font-bold">
          {texts.act3Title}
        </AnimeHeading>

        {candleLit ? (
          <AnimeSubtitle
            text={texts.act3Body}
            className="font-padauk max-w-[340px] text-[13px] text-[#fff8f0]/95 [text-shadow:0_2px_12px_rgba(14,2,5,0.95)]"
          />
        ) : (
          <p className="font-padauk inline-flex items-center justify-center gap-1.5 text-[13px] text-[#f5d076] [text-shadow:0_2px_12px_rgba(14,2,5,0.95)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>{texts.act3WishDone}</span>
          </p>
        )}

        <AnimatePresence mode="wait">
          {candleLit ? (
            <motion.div
              key="candle-lit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4 }}
              className="mt-1 flex flex-col items-center gap-1.5"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startMicBlowDetection}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 font-padauk text-xs backdrop-blur-md transition active:scale-95 ${
                    micActive
                      ? 'border-[#f5d076] bg-[#140307]/75 text-[#f5d076] shadow-[0_0_18px_rgba(245,208,118,0.45)]'
                      : 'border-[#f5d076]/45 bg-[#140307]/60 text-[#fff8f0]/95 hover:border-[#f5d076]'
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
                  className="cursor-pointer rounded-full border border-[#f5d076]/60 bg-gradient-to-r from-[#9f1239]/85 via-[#e11d48]/85 to-[#9f1239]/85 px-4 py-2 font-padauk text-xs text-[#fff8f0] shadow-[0_6px_22px_rgba(0,0,0,0.45),0_0_18px_rgba(225,29,72,0.45)] backdrop-blur-md transition active:scale-95"
                >
                  {texts.act3TapExtinguish}
                </button>
              </div>

              {micError && (
                <p className="font-padauk max-w-[280px] text-center text-[11px] text-[#f5d076] [text-shadow:0_1px_8px_rgba(14,2,5,0.95)]">
                  {micError}
                </p>
              )}
            </motion.div>
          ) : (
            <div key="candle-out" className="h-2" />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
