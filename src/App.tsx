import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STORY_TEXTS } from './types/story';
import { audioEngine } from './utils/audioEngine';
import { AtmosphereLayer, type TimeOfDay } from './components/AtmosphereLayer';
import { KenBurnsBackdrop, type SceneMood } from './components/KenBurnsBackdrop';
import { TouchTrailLayer } from './components/TouchTrailLayer';
import { LockScreen } from './components/LockScreen';
import { StoryProgressBar } from './components/StoryProgressBar';
import { Act1Pagoda } from './components/acts/Act1Pagoda';
import { Act2Roses } from './components/acts/Act2Roses';
import { Act3Cake } from './components/acts/Act3Cake';
import { Act4Present } from './components/acts/Act4Present';
import { Act4Lanterns } from './components/acts/Act4Lanterns';
import { Act5RoyalCard } from './components/acts/Act5RoyalCard';
import { Act6Gallery } from './components/acts/Act6Gallery';

// Lock Screen Cover (unique illustration — never repeated in the 6 Acts)
const LOCK_COVER = {
  sources: ['/images/0.jpeg', '/images/1.jpg'],
  videoSrc: '/images/0.mp4',
  objectPosition: '50% 22%',
};

// 6 Unique Acts — zero duplicated illustrations across Lock Screen + Acts 1..6
const ACT_MEDIA: Array<{
  sources: string[];
  videoSrc: string;
  alt: string;
  mood: SceneMood;
  objectPosition: string;
  gradient: string;
}> = [
  {
    sources: ['/images/pagoda_offering.jpg', '/images/pagoda_offering.jpeg', '/images/0.jpeg'],
    videoSrc: '/images/pagoda_offering.mp4',
    alt: 'Shwedagon Pagoda Friday Corner Prayer',
    mood: 'pagoda',
    objectPosition: '50% 24%',
    gradient:
      'radial-gradient(circle at 50% 22%, rgba(245,208,118,0.38), rgba(180,83,9,0.22) 45%, #140307 100%)',
  },
  {
    sources: ['/images/1.jpeg', '/images/2.jpg', '/images/2.jpeg'],
    videoSrc: '/images/2.mp4',
    alt: 'Coffee Shop & 12 Monthly Red Roses',
    mood: 'cafe',
    objectPosition: '50% 24%',
    gradient:
      'radial-gradient(circle at 50% 28%, rgba(225,29,72,0.34), rgba(136,19,55,0.22) 48%, #140307 100%)',
  },
  {
    sources: ['/images/cake.jpg', '/images/cake.jpeg', '/images/2.jpeg'],
    videoSrc: '/images/cake.mp4',
    alt: 'Birthday Cake Make a Wish',
    mood: 'cake',
    objectPosition: '50% 22%',
    gradient:
      'radial-gradient(circle at 50% 30%, rgba(245,208,118,0.28), rgba(225,29,72,0.24) 50%, #140307 100%)',
  },
  {
    sources: ['/images/2.jpeg', '/images/3.jpg', '/images/cake.jpg'],
    videoSrc: '/images/3.mp4',
    alt: 'Mystery Birthday Present Surprise',
    mood: 'cake',
    objectPosition: '50% 18%',
    gradient:
      'radial-gradient(circle at 50% 28%, rgba(245,208,118,0.32), rgba(225,29,72,0.28) 50%, #140307 100%)',
  },
  {
    sources: ['/images/3.jpeg', '/images/4.jpg', '/images/4.jpeg'],
    videoSrc: '/images/4.mp4',
    alt: 'Sky Lantern Night',
    mood: 'lanterns',
    objectPosition: '50% 26%',
    gradient:
      'radial-gradient(circle at 50% 22%, rgba(217,119,6,0.32), rgba(49,10,25,0.45) 55%, #140307 100%)',
  },
  {
    sources: ['/images/royal.jpg', '/images/royal.jpeg', '/images/5.jpg', '/images/3.jpeg'],
    videoSrc: '/images/5.mp4',
    alt: 'Royal Birthday Card Finale',
    mood: 'royal',
    objectPosition: '50% 8%',
    gradient:
      'radial-gradient(circle at 50% 25%, rgba(245,208,118,0.32), rgba(159,18,57,0.28) 50%, #140307 100%)',
  },
  {
    sources: ['/images/royal.jpg'],
    videoSrc: '',
    alt: 'Memory Photo Gallery',
    mood: 'royal',
    objectPosition: '50% 20%',
    gradient:
      'radial-gradient(circle at 50% 50%, rgba(159,18,57,0.22), #140307 100%)',
  },
];

const CAKE_BLOWN_SOURCES = ['/images/cake_blown.jpg', '/images/cake.jpg'];

const AUTO_PLAY_DURATION_MS = 9500;
const TOTAL_ACTS = ACT_MEDIA.length; // 6 acts

export function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [currentAct, setCurrentAct] = useState(0); // 0..5
  const [autoPlay, setAutoPlay] = useState(false);
  const [actProgress, setActProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const texts = STORY_TEXTS;
  const [cakeLighting, setCakeLighting] = useState({ dimmed: false, spotlight: false });
  const [presentSpotlight, setPresentSpotlight] = useState(false);
  const [lightLeakKey, setLightLeakKey] = useState(0);
  const [photoFocus, setPhotoFocus] = useState(false);
  const [holdPaused, setHoldPaused] = useState(false);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const autoPlayStartRef = useRef<number>(Date.now());
  const pauseUntilRef = useRef<number>(0);

  // Silently preload all illustrations (including blown-out cake) & check bundled audio behind the Lock Screen
  useEffect(() => {
    void audioEngine.initBundledAudio();
    [...ACT_MEDIA.map((m) => m.sources[0]), LOCK_COVER.sources[0], CAKE_BLOWN_SOURCES[0]].forEach(
      (src) => {
        const img = new Image();
        img.src = src;
      }
    );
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
    setLightLeakKey((k) => k + 1);
    autoPlayStartRef.current = Date.now();
  }, []);

  const resetActEffects = useCallback(() => {
    setCakeLighting({ dimmed: false, spotlight: false });
    setPresentSpotlight(false);
    setLightLeakKey((k) => k + 1);
    autoPlayStartRef.current = Date.now();
  }, []);

  const goToAct = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_ACTS - 1, index));
      setCurrentAct(clamped);
      setActProgress(0);
      resetActEffects();
    },
    [resetActEffects]
  );

  const goNext = useCallback(() => {
    setCurrentAct((prev) => {
      if (prev < TOTAL_ACTS - 1) {
        setActProgress(0);
        resetActEffects();
        return prev + 1;
      }
      return prev;
    });
  }, [resetActEffects]);

  const goPrev = useCallback(() => {
    setCurrentAct((prev) => {
      if (prev > 0) {
        setActProgress(0);
        resetActEffects();
        return prev - 1;
      }
      return prev;
    });
  }, [resetActEffects]);

  const handleUserInteract = useCallback(() => {
    pauseUntilRef.current = Date.now() + 2600;
  }, []);

  useEffect(() => {
    // Protect Act 4 (real-life gift moment) & Act 7 (auto-playing photo gallery) from outer Auto-Play timer
    if (!unlocked || !autoPlay || currentAct === 3 || currentAct === 6) {
      if (!autoPlay || currentAct === 3 || currentAct === 6) setActProgress(1);
      return;
    }

    let elapsed = 0;
    let lastTick = performance.now();
    setActProgress(0);

    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;

      if (Date.now() < pauseUntilRef.current || holdPaused) return;

      elapsed += dt;
      const pct = Math.min(1, elapsed / AUTO_PLAY_DURATION_MS);
      setActProgress(pct);

      if (pct >= 1) {
        if (currentAct < TOTAL_ACTS - 1) {
          setCurrentAct((prev) => prev + 1);
          resetActEffects();
          elapsed = 0;
        } else {
          setAutoPlay(false);
        }
      }
    }, 80);

    return () => window.clearInterval(interval);
  }, [unlocked, autoPlay, currentAct, holdPaused, resetActEffects]);

  useEffect(() => {
    if (!unlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlocked, goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!swipeStartRef.current || !unlocked) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - swipeStartRef.current.x;
    const dy = touch.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;

    if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  // Native Instagram/TikTok Story "Press & Hold to Pause" on stage background
  const handleStagePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!unlocked) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, form')) return;
    holdTimerRef.current = window.setTimeout(() => {
      setHoldPaused(true);
    }, 260);
  };

  const handleStagePointerUp = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (holdPaused) {
      setHoldPaused(false);
    }
  };

  const uiHidden = photoFocus || holdPaused;
  const activeMedia = ACT_MEDIA[currentAct];
  const timeOfDay: TimeOfDay = !unlocked || currentAct === 0
    ? 'morning'
    : currentAct === 1
      ? 'afternoon'
      : currentAct === 2 || currentAct === 3
        ? 'candle'
        : 'night';

  const activeBgSources = !unlocked
    ? LOCK_COVER.sources
    : currentAct === 2 && cakeLighting.dimmed
      ? CAKE_BLOWN_SOURCES
      : activeMedia.sources;

  return (
    <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#0c0204]">
      {/* Fingertip Golden Stardust & Mini-Heart Touch Trail */}
      <TouchTrailLayer />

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
        onPointerDown={handleStagePointerDown}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        onPointerLeave={handleStagePointerUp}
        className="relative h-[100dvh] w-full max-w-[460px] overflow-hidden bg-[#140307] shadow-[0_0_80px_rgba(0,0,0,0.85)] sm:border-x sm:border-[#f5d076]/15"
      >
        {/* Background illustration with Gyroscope 3D Parallax, Ken Burns & Makoto Shinkai Lighting */}
        <AnimatePresence mode="wait">
          <motion.div
            key={unlocked ? `bg-act-${currentAct}` : 'bg-lock'}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75 }}
            className="absolute inset-0"
          >
            <KenBurnsBackdrop
              sources={activeBgSources}
              videoSrc={
                !unlocked
                  ? LOCK_COVER.videoSrc
                  : currentAct === 2 && cakeLighting.dimmed
                    ? undefined
                    : activeMedia.videoSrc
              }
              alt={unlocked ? activeMedia.alt : 'Romantic Birthday Cover'}
              mood={unlocked ? activeMedia.mood : 'lock'}
              objectPosition={unlocked ? activeMedia.objectPosition : LOCK_COVER.objectPosition}
              accentGradient={
                unlocked
                  ? activeMedia.gradient
                  : 'radial-gradient(circle at 50% 28%, rgba(225,29,72,0.32), rgba(245,208,118,0.12) 48%, #140307 100%)'
              }
              dimmed={unlocked && currentAct === 2 && cakeLighting.dimmed}
              spotlight={unlocked && currentAct === 3 && presentSpotlight}
            />
          </motion.div>
        </AnimatePresence>

        {/* Warm Golden Anime Light-Leak Transition Flash */}
        <motion.div
          key={`leak-${lightLeakKey}`}
          initial={{ opacity: lightLeakKey > 0 ? 0.65 : 0 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 z-30 mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle at 75% 20%, rgba(255,243,207,0.85) 0%, rgba(245,208,118,0.45) 38%, rgba(225,29,72,0.2) 70%, transparent 100%)',
          }}
        />

        {/* Sunrise-to-midnight floating petals + golden stardust particles */}
        <AtmosphereLayer intense={!unlocked || currentAct === 5} timeOfDay={timeOfDay} />

        {/* Top Instagram-style 6-Segment Story Progress Bars & Controls */}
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
            photoFocus={photoFocus}
            onTogglePhotoFocus={() => setPhotoFocus((prev) => !prev)}
          />
        )}

        {/* Lock Screen vs 6-Act Story */}
        <AnimatePresence mode="wait">
          {!unlocked ? (
            <LockScreen
              key="lock-screen"
              texts={texts}
              onUnlock={handleUnlock}
            />
          ) : (
            <motion.div
              key={`act-${currentAct}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: uiHidden ? 0 : 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`relative h-full w-full ${uiHidden ? 'pointer-events-none' : ''}`}
            >
              {currentAct === 0 && (
                <Act1Pagoda
                  texts={texts}
                  onComplete={() => goToAct(1)}
                  onUserInteract={handleUserInteract}
                />
              )}
              {currentAct === 1 && (
                <Act2Roses
                  texts={texts}
                  onComplete={() => goToAct(2)}
                  onUserInteract={handleUserInteract}
                />
              )}
              {currentAct === 2 && (
                <Act3Cake
                  texts={texts}
                  onGoToPresent={() => goToAct(3)}
                  onUserInteract={handleUserInteract}
                  onLightingChange={setCakeLighting}
                />
              )}
              {currentAct === 3 && (
                <Act4Present
                  texts={texts}
                  onContinue={() => goToAct(4)}
                  onUserInteract={handleUserInteract}
                  onSpotlight={() => setPresentSpotlight(true)}
                />
              )}
              {currentAct === 4 && (
                <Act4Lanterns
                  texts={texts}
                  onGoToRoyalCard={() => goToAct(5)}
                  onUserInteract={handleUserInteract}
                />
              )}
              {currentAct === 5 && (
                <Act5RoyalCard
                  texts={texts}
                  onOpenGallery={() => goToAct(6)}
                />
              )}
              {currentAct === 6 && (
                <Act6Gallery
                  texts={texts}
                  onReplay={() => {
                    setAutoPlay(false);
                    goToAct(0);
                  }}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}

export default App;
