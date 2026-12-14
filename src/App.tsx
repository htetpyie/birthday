import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { loadStoryTexts, saveStoryTexts, type StoryTexts } from './types/story';
import { audioEngine } from './utils/audioEngine';
import { AtmosphereLayer } from './components/AtmosphereLayer';
import { KenBurnsBackdrop } from './components/KenBurnsBackdrop';
import { LockScreen } from './components/LockScreen';
import { StoryProgressBar } from './components/StoryProgressBar';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { Act1Pagoda } from './components/acts/Act1Pagoda';
import { Act2Roses } from './components/acts/Act2Roses';
import { Act3CakeGift } from './components/acts/Act3CakeGift';
import { Act4Lanterns } from './components/acts/Act4Lanterns';
import { Act5RoyalCard } from './components/acts/Act5RoyalCard';

const ACT_IMAGES = [
  '/images/1.jpg',
  '/images/2.jpg',
  '/images/3.jpg',
  '/images/4.jpg',
  '/images/5.jpg',
];

const ACT_ALTS = [
  'Shwedagon Pagoda Morning',
  'Coffee Shop & 12 Monthly Red Roses',
  'Birthday Cake & Mystery Gift',
  'Sky Lantern Night',
  'Royal Birthday Card',
];

const ACT_GRADIENTS = [
  'radial-gradient(circle at 50% 24%, rgba(245,208,118,0.34), rgba(180,83,9,0.2) 45%, #140307 100%)',
  'radial-gradient(circle at 50% 28%, rgba(225,29,72,0.34), rgba(136,19,55,0.22) 48%, #140307 100%)',
  'radial-gradient(circle at 50% 30%, rgba(245,208,118,0.28), rgba(225,29,72,0.24) 50%, #140307 100%)',
  'radial-gradient(circle at 50% 22%, rgba(217,119,6,0.32), rgba(49,10,25,0.45) 55%, #140307 100%)',
  'radial-gradient(circle at 50% 25%, rgba(245,208,118,0.32), rgba(159,18,57,0.28) 50%, #140307 100%)',
];

const AUTO_PLAY_DURATION_MS = 9500;
const TOTAL_ACTS = 5;

export function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [currentAct, setCurrentAct] = useState(0); // 0..4
  const [autoPlay, setAutoPlay] = useState(false);
  const [actProgress, setActProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [customSongName, setCustomSongName] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [texts, setTexts] = useState<StoryTexts>(() => loadStoryTexts());

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const autoPlayStartRef = useRef<number>(Date.now());
  const pauseUntilRef = useRef<number>(0);

  const handleTextsChange = useCallback((next: StoryTexts) => {
    setTexts(next);
    saveStoryTexts(next);
  }, []);

  const handleUploadMp3 = useCallback((file: File) => {
    const name = audioEngine.loadCustomMp3(file);
    setCustomSongName(name);
  }, []);

  const handleToggleMute = useCallback(() => {
    const muted = audioEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  const handleUnlock = useCallback(() => {
    audioEngine.start();
    setUnlocked(true);
    setCurrentAct(0);
    setActProgress(0);
    autoPlayStartRef.current = Date.now();
  }, []);

  const goToAct = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_ACTS - 1, index));
    setCurrentAct(clamped);
    setActProgress(0);
    autoPlayStartRef.current = Date.now();
  }, []);

  const goNext = useCallback(() => {
    setCurrentAct((prev) => {
      if (prev < TOTAL_ACTS - 1) {
        setActProgress(0);
        autoPlayStartRef.current = Date.now();
        return prev + 1;
      }
      return prev;
    });
  }, []);

  const goPrev = useCallback(() => {
    setCurrentAct((prev) => {
      if (prev > 0) {
        setActProgress(0);
        autoPlayStartRef.current = Date.now();
        return prev - 1;
      }
      return prev;
    });
  }, []);

  // Briefly pause auto-play timer when user engages in an interactive action
  const handleUserInteract = useCallback(() => {
    pauseUntilRef.current = Date.now() + 2600;
  }, []);

  // Auto-Play Story Mode progression
  useEffect(() => {
    if (!unlocked || !autoPlay || drawerOpen) {
      if (!autoPlay) setActProgress(1);
      return;
    }

    let elapsed = 0;
    let lastTick = performance.now();
    setActProgress(0);

    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;

      if (Date.now() < pauseUntilRef.current) return;

      elapsed += dt;
      const pct = Math.min(1, elapsed / AUTO_PLAY_DURATION_MS);
      setActProgress(pct);

      if (pct >= 1) {
        if (currentAct < TOTAL_ACTS - 1) {
          setCurrentAct((prev) => prev + 1);
          elapsed = 0;
        } else {
          setAutoPlay(false);
        }
      }
    }, 80);

    return () => window.clearInterval(interval);
  }, [unlocked, autoPlay, currentAct, drawerOpen]);

  // Keyboard arrow support for desktop preview
  useEffect(() => {
    if (!unlocked || drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlocked, drawerOpen, goNext, goPrev]);

  // Horizontal swipe gesture handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!swipeStartRef.current || !unlocked || drawerOpen) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - swipeStartRef.current.x;
    const dy = touch.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;

    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  // Edge tap navigation (left 25% = prev, right 25% = next) when tapping background
  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!unlocked || drawerOpen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.25) goPrev();
    else if (relX > 0.75) goNext();
  };

  return (
    <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#0c0204]">
      {/* Subtle outer cinema ambient glow on wide screens */}
      <div
        className="pointer-events-none fixed inset-0 hidden sm:block"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(159,18,57,0.22) 0%, rgba(20,3,7,0.95) 62%)',
        }}
      />

      {/* Full-screen 9:16 mobile-first cinema stage (max-w-[460px], 100dvh, NO vertical scrolling) */}
      <section
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={handleStageTap}
        className="relative h-[100dvh] w-full max-w-[460px] overflow-hidden bg-[#140307] shadow-[0_0_80px_rgba(0,0,0,0.85)] sm:border-x sm:border-[#f5d076]/15"
      >
        {/* Background illustration with Ken Burns 3D parallax motion */}
        <AnimatePresence mode="wait">
          <motion.div
            key={unlocked ? `bg-act-${currentAct}` : 'bg-lock'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75 }}
            className="absolute inset-0"
          >
            <KenBurnsBackdrop
              src={unlocked ? ACT_IMAGES[currentAct] : ACT_IMAGES[0]}
              alt={unlocked ? ACT_ALTS[currentAct] : 'Romantic Birthday Cover'}
              accentGradient={
                unlocked
                  ? ACT_GRADIENTS[currentAct]
                  : 'radial-gradient(circle at 50% 28%, rgba(225,29,72,0.32), rgba(245,208,118,0.12) 48%, #140307 100%)'
              }
            />
          </motion.div>
        </AnimatePresence>

        {/* Floating rose petals + golden stardust particles */}
        <AtmosphereLayer intense={!unlocked || currentAct === 4} />

        {/* Top Instagram-style Story Progress Bars & Controls (after unlock) */}
        {unlocked && (
          <StoryProgressBar
            totalActs={TOTAL_ACTS}
            currentAct={currentAct}
            actProgress={actProgress}
            autoPlay={autoPlay}
            onToggleAutoPlay={() => {
              setAutoPlay((prev) => {
                if (!prev) {
                  setActProgress(0);
                  autoPlayStartRef.current = Date.now();
                }
                return !prev;
              });
            }}
            onSelectAct={goToAct}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onUploadMp3={handleUploadMp3}
            onOpenCustomize={() => setDrawerOpen(true)}
          />
        )}

        {/* Lock Screen vs 5-Act Story */}
        <AnimatePresence mode="wait">
          {!unlocked ? (
            <LockScreen
              key="lock-screen"
              texts={texts}
              customSongName={customSongName}
              onUploadMp3={handleUploadMp3}
              onUnlock={handleUnlock}
            />
          ) : (
            <motion.div
              key={`act-${currentAct}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-full"
            >
              {currentAct === 0 && (
                <Act1Pagoda texts={texts} onUserInteract={handleUserInteract} />
              )}
              {currentAct === 1 && (
                <Act2Roses texts={texts} onUserInteract={handleUserInteract} />
              )}
              {currentAct === 2 && (
                <Act3CakeGift texts={texts} onUserInteract={handleUserInteract} />
              )}
              {currentAct === 3 && (
                <Act4Lanterns
                  texts={texts}
                  onGoToRoyalCard={() => goToAct(4)}
                  onUserInteract={handleUserInteract}
                />
              )}
              {currentAct === 4 && (
                <Act5RoyalCard
                  texts={texts}
                  onOpenCustomize={() => setDrawerOpen(true)}
                  onReplay={() => {
                    setAutoPlay(false);
                    goToAct(0);
                  }}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Discreet Left/Right manual navigation chevrons */}
        {unlocked && (
          <div
            className="pointer-events-none absolute inset-x-2 top-1/2 z-30 flex -translate-y-1/2 items-center justify-between"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              disabled={currentAct === 0}
              aria-label="Previous Act"
              className={`pointer-events-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/20 bg-[#140307]/45 text-[#f5d076]/80 backdrop-blur-sm transition hover:border-[#f5d076]/60 active:scale-90 ${
                currentAct === 0 ? 'opacity-0 pointer-events-none' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              disabled={currentAct === TOTAL_ACTS - 1}
              aria-label="Next Act"
              className={`pointer-events-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f5d076]/20 bg-[#140307]/45 text-[#f5d076]/80 backdrop-blur-sm transition hover:border-[#f5d076]/60 active:scale-90 ${
                currentAct === TOTAL_ACTS - 1
                  ? 'opacity-0 pointer-events-none'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {/* Customize Text Drawer */}
      <CustomizeDrawer
        open={drawerOpen}
        texts={texts}
        onChange={handleTextsChange}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  );
}

export default App;
