import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Mic, MicOff, Gift, Sparkles, ChevronRight } from 'lucide-react';
import type { StoryTexts } from '../../types/story';
import { audioEngine } from '../../utils/audioEngine';
import { AnimeSubtitle } from '../AnimeSubtitle';

interface Act3CakeGiftProps {
  texts: StoryTexts;
  onUserInteract?: () => void;
  onLightingChange?: (state: { dimmed: boolean; spotlight: boolean }) => void;
}

export const Act3CakeGift: React.FC<Act3CakeGiftProps> = ({
  texts,
  onUserInteract,
  onLightingChange,
}) => {
  const [candleLit, setCandleLit] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [blowLevel, setBlowLevel] = useState(0);

  const [ribbonUntied, setRibbonUntied] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);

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
    audioEngine.playSparkChime(1.25);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([35, 45, 70]);
      } catch {
        // Ignore
      }
    }
  }, [candleLit, onUserInteract, stopMic]);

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

  const untieRibbon = useCallback(() => {
    if (ribbonUntied) return;
    onUserInteract?.();
    setRibbonUntied(true);
    setDragProgress(1);
    onLightingChange?.({ dimmed: false, spotlight: true });
    audioEngine.playSparkChime(1.45);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([50, 40, 120]);
      } catch {
        // Ignore
      }
    }

    // Celebratory crimson & gold confetti burst
    void confetti({
      particleCount: 90,
      spread: 85,
      origin: { y: 0.58 },
      colors: ['#f5d076', '#e11d48', '#fff8f0', '#fb7185'],
    });
    window.setTimeout(() => {
      void confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.65 },
        colors: ['#f5d076', '#e11d48', '#fff8f0'],
      });
      void confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.65 },
        colors: ['#f5d076', '#e11d48', '#fff8f0'],
      });
    }, 260);
  }, [ribbonUntied, onUserInteract]);

  const handleRibbonDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const pct = Math.max(0, Math.min(1, info.offset.x / 170));
    setDragProgress(pct);
    if (pct >= 0.72) {
      untieRibbon();
    }
  };

  return (
    <div
      className="relative z-20 flex h-full w-full flex-col justify-between px-5 pt-24 pb-8"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top label */}
      <div className="text-center">
        <span className="font-cinzel inline-block rounded-full border border-[#f5d076]/30 bg-[#140307]/60 px-3.5 py-1 text-[10px] tracking-[0.24em] text-[#f5d076] backdrop-blur-md">
          {texts.act3Label}
        </span>
      </div>

      {/* Interactive Center Stage: Step 1 Candle -> Step 2 Mystery Gift Box */}
      <div className="my-auto flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {candleLit ? (
            <motion.div
              key="candle-stage"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.94 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center"
            >
              {/* Clickable Flickering Birthday Candle */}
              <button
                type="button"
                onClick={extinguishCandle}
                aria-label="Tap to blow out birthday candle"
                className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
              >
                {/* Warm candle glow */}
                <div
                  className="pointer-events-none absolute -top-10 h-32 w-32 rounded-full transition-transform duration-150"
                  style={{
                    transform: `scale(${1 + blowLevel * 0.35})`,
                    background:
                      'radial-gradient(circle, rgba(245,208,118,0.65) 0%, rgba(225,29,72,0.22) 50%, transparent 72%)',
                  }}
                />

                {/* Animated Flame */}
                <div className="animate-flame relative z-10 mb-0.5">
                  <svg viewBox="0 0 36 52" className="h-14 w-10">
                    <path
                      d="M18 3 C24 14 31 24 29 36 C28 44 23.5 49 18 49 C12.5 49 8 44 7 36 C5 24 12 14 18 3Z"
                      fill="url(#flameOuter)"
                    />
                    <path
                      d="M18 16 C22 23 24.5 29 23.5 36.5 C23 41.5 20.8 44.5 18 44.5 C15.2 44.5 13 41.5 12.5 36.5 C11.5 29 14 23 18 16Z"
                      fill="#fff8f0"
                    />
                    <defs>
                      <linearGradient id="flameOuter" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fff3cf" />
                        <stop offset="48%" stopColor="#f5d076" />
                        <stop offset="100%" stopColor="#e11d48" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                {/* Wick */}
                <div className="h-2.5 w-0.5 rounded-full bg-[#3f1d24]" />

                {/* Ornate Gold & Ivory Candle Body */}
                <div className="relative h-24 w-7 overflow-hidden rounded-t-md rounded-b-lg border border-[#f5d076]/50 bg-gradient-to-b from-[#fff8f0] via-[#fce7cc] to-[#e7c49a] shadow-lg">
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent,transparent_6px,rgba(225,29,72,0.22)_6px,rgba(225,29,72,0.22)_11px)]" />
                </div>

                {/* Cake Frosting Top Base */}
                <div className="mt-0.5 h-5 w-32 rounded-t-2xl border-t border-[#f5d076]/45 bg-gradient-to-b from-[#fff8f0]/90 to-[#f5d076]/30 shadow-[0_6px_24px_rgba(0,0,0,0.45)]" />
              </button>

              {/* Blow into Mic or Tap controls */}
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={startMicBlowDetection}
                  className={`velvet-glass inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-padauk text-xs transition active:scale-95 ${
                    micActive
                      ? 'border-[#f5d076] text-[#f5d076] shadow-[0_0_16px_rgba(245,208,118,0.4)]'
                      : 'text-[#fff8f0]/90 hover:border-[#f5d076]/60'
                  }`}
                >
                  {micActive ? (
                    <>
                      <Mic className="h-3.5 w-3.5 animate-pulse text-[#e11d48]" />
                      <span>မှုတ်လိုက်ပါ... ({Math.round(blowLevel * 100)}%)</span>
                    </>
                  ) : (
                    <>
                      <MicOff className="h-3.5 w-3.5 text-[#f5d076]" />
                      <span>မိုက်ကရိုဖုန်းဖြင့် မှုတ်မယ်</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={extinguishCandle}
                  className="cursor-pointer rounded-full border border-[#f5d076]/55 bg-[#e11d48]/80 px-4 py-2 font-padauk text-xs text-[#fff8f0] shadow-[0_0_18px_rgba(225,29,72,0.45)] transition active:scale-95"
                >
                  တို့ထိပြီး မီးငြှိမ်းမယ် ✨
                </button>
              </div>

              {micError && (
                <p className="font-padauk mt-2 max-w-[280px] text-center text-[11px] text-[#f5d076]">
                  {micError}
                </p>
              )}
            </motion.div>
          ) : !ribbonUntied ? (
            <motion.div
              key="gift-box-stage"
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.6 }}
              className="relative flex w-full max-w-[320px] flex-col items-center"
            >
              {/* Rising Smoke Wisps after candle extinguished */}
              <div className="pointer-events-none absolute -top-16 flex gap-3">
                {[0, 1, 2].map((wisp) => (
                  <motion.span
                    key={wisp}
                    initial={{ y: 20, opacity: 0.7, scale: 0.6 }}
                    animate={{
                      y: -55,
                      x: (wisp - 1) * 18,
                      opacity: 0,
                      scale: 2,
                    }}
                    transition={{ duration: 2.2, delay: wisp * 0.2, ease: 'easeOut' }}
                    className="h-5 w-5 rounded-full bg-[#fff8f0]/30 blur-md"
                  />
                ))}
              </div>

              {/* Mystery Gift Box Icon & Shimmer */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative mb-4 flex h-28 w-28 items-center justify-center rounded-3xl border border-[#f5d076]/60 bg-gradient-to-br from-[#9f1239]/90 via-[#5a0b1e]/95 to-[#140307] shadow-[0_0_38px_rgba(245,208,118,0.3)]"
              >
                {/* Vertical & horizontal golden ribbons */}
                <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-gradient-to-b from-[#fff3cf] via-[#f5d076] to-[#b88628]" />
                <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-gradient-to-r from-[#b88628] via-[#f5d076] to-[#fff3cf]" />
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#fff3cf] bg-[#140307]/85 shadow-lg">
                  <Gift className="h-6 w-6 text-[#f5d076]" />
                </div>
              </motion.div>

              <p className="font-padauk mb-3 text-center text-xs text-[#f5d076]">
                ဆုတောင်းလေး ပြည့်ပါစေ ✨ ရွှေဖဲကြိုးလေးကို ဆွဲဖြည်ပြီး လက်ဆောင်ဖွင့်ကြည့်ပါ
              </p>

              {/* Draggable Golden Ribbon Track */}
              <div className="relative h-14 w-full overflow-hidden rounded-full border border-[#f5d076]/55 bg-[#140307]/80 p-1.5 backdrop-blur-md">
                {/* Golden ribbon fill */}
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#f5d076]/40 to-[#e11d48]/45 transition-all"
                  style={{ width: `${Math.max(16, dragProgress * 100)}%` }}
                />

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center pl-8 font-padauk text-xs text-[#fff8f0]/80">
                  ဖဲကြိုးဖြည်ရန် ညာဘက်သို့ ဆွဲပါ
                </div>

                <motion.button
                  type="button"
                  drag="x"
                  dragConstraints={{ left: 0, right: 205 }}
                  dragElastic={0.08}
                  dragSnapToOrigin
                  onDrag={handleRibbonDrag}
                  onClick={untieRibbon}
                  whileTap={{ scale: 0.95 }}
                  className="relative z-10 flex h-11 w-11 cursor-grab items-center justify-center rounded-full bg-gradient-to-br from-[#fff3cf] via-[#f5d076] to-[#c68f36] text-[#140307] shadow-[0_0_18px_rgba(245,208,118,0.85)] active:cursor-grabbing touch-none"
                  aria-label="Drag or tap to untie golden ribbon"
                >
                  <ChevronRight className="h-5 w-5" />
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="gift-cue-revealed"
              initial={{ opacity: 0, scale: 0.86, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className="velvet-glass relative w-full rounded-3xl border-[#f5d076]/60 p-6 text-center shadow-[0_0_45px_rgba(245,208,118,0.28)]"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#f5d076]/60 bg-[#e11d48]/25">
                <Sparkles className="h-6 w-6 text-[#f5d076]" />
              </div>
              <p className="font-cinzel text-[10px] tracking-[0.26em] text-[#f5d076]">
                A REAL-LIFE SURPRISE FOR YOU
              </p>
              <AnimeSubtitle
                text={texts.act3GiftCue}
                delayStart={0.18}
                className="font-myanmar-serif mt-3 text-[15.5px] font-semibold leading-loose text-[#fff8f0]"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Velvet Caption Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="velvet-glass rounded-3xl p-4 text-center"
      >
        <h2 className="font-myanmar-serif text-gold-shimmer text-base font-bold leading-relaxed">
          {texts.act3Title}
        </h2>
        <p className="font-padauk mt-1.5 text-[13px] leading-relaxed text-[#fff8f0]/88">
          {candleLit
            ? texts.act3Body
            : ribbonUntied
              ? 'ကိုယ့်ကို မော့ကြည့်လိုက်ပါဦး သဲသဲလေး ❤️'
              : 'ဖယောင်းတိုင်လေး ငြိမ်းသွားပါပြီ — အခု လျှို့ဝှက်လက်ဆောင်ဗူးလေးကို ဖွင့်လိုက်ပါ 🎁'}
        </p>
      </motion.div>
    </div>
  );
};
