import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

export type SceneMood = 'lock' | 'pagoda' | 'cafe' | 'cake' | 'lanterns' | 'royal';

interface KenBurnsBackdropProps {
  sources: string[];
  videoSrc?: string;
  alt: string;
  mood: SceneMood;
  objectPosition?: string;
  accentGradient?: string;
  dimmed?: boolean;
  spotlight?: boolean;
}

export const KenBurnsBackdrop: React.FC<KenBurnsBackdropProps> = ({
  sources,
  videoSrc,
  alt,
  mood,
  objectPosition = '50% 20%',
  accentGradient = 'radial-gradient(circle at 50% 32%, rgba(245,208,118,0.22), rgba(225,29,72,0.18) 45%, #140307 100%)',
  dimmed = false,
  spotlight = false,
}) => {
  const [sourceIndex, setSourceIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(!videoSrc);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setSourceIndex(0);
    setVideoFailed(!videoSrc);
  }, [sources.join('|'), videoSrc]);

  // Pointer + Mobile Gyroscope 3D Parallax
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 18;
      const ny = (e.clientY / window.innerHeight - 0.5) * 18;
      setTilt({ x: -nx, y: -ny });
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const clampedX = Math.max(-25, Math.min(25, e.gamma));
      const clampedY = Math.max(-25, Math.min(25, e.beta - 45));
      setTilt({ x: -clampedX * 0.75, y: -clampedY * 0.65 });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const currentImg = sources[sourceIndex];

  const bokehOrbs = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        id: i,
        left: `${(i * 13 + 7) % 90}%`,
        top: `${(i * 19 + 8) % 68}%`,
        size: 16 + (i % 4) * 14,
        delay: `${i * 0.6}s`,
        duration: `${3.2 + (i % 4) * 1.1}s`,
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 4) % 94}%`,
        top: `${(i * 11 + 3) % 48}%`,
        size: 1.5 + (i % 3) * 1,
        delay: `${(i * 0.37) % 4}s`,
      })),
    []
  );

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#140307]"
      style={{ perspective: '1000px' }}
    >
      {/* Rich velvet crimson/gold artistic base */}
      <div className="absolute inset-0" style={{ background: accentGradient }} />

      {/* 3D Parallax + Anime Breathing Camera Stage */}
      <motion.div
        className="absolute -inset-7"
        animate={{
          x: tilt.x,
          y: tilt.y,
          rotateY: tilt.x * 0.22,
          rotateX: -tilt.y * 0.22,
        }}
        transition={{ type: 'spring', stiffness: 48, damping: 20 }}
      >
        {videoSrc && !videoFailed ? (
          <video
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            onError={() => setVideoFailed(true)}
            style={{ objectPosition }}
            className="animate-ken-burns h-full w-full object-cover select-none"
          />
        ) : currentImg ? (
          <img
            src={currentImg}
            alt={alt}
            onError={() => setSourceIndex((i) => i + 1)}
            style={{ objectPosition }}
            className="animate-ken-burns h-full w-full object-cover select-none"
            draggable={false}
          />
        ) : null}
      </motion.div>

      {/* Makoto Shinkai Scene-Specific Anime Lighting Layer */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{ x: tilt.x * 1.5, y: tilt.y * 1.5 }}
        transition={{ type: 'spring', stiffness: 40, damping: 18 }}
      >
        {/* ACT 1: Shwedagon Golden Morning God-Rays & Sun Flare */}
        {(mood === 'pagoda' || mood === 'lock') && (
          <>
            <div
              className="animate-god-rays absolute -top-24 -left-24 h-[130%] w-[140%] opacity-45 mix-blend-screen"
              style={{
                background:
                  'conic-gradient(from 125deg at 18% 8%, transparent 0deg, rgba(245,208,118,0.42) 14deg, transparent 28deg, rgba(255,248,240,0.3) 42deg, transparent 58deg, rgba(245,208,118,0.34) 74deg, transparent 92deg)',
              }}
            />
            <div
              className="animate-pulse absolute -top-10 -left-10 h-56 w-56 rounded-full opacity-55 mix-blend-screen blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,248,240,0.9) 0%, rgba(245,208,118,0.45) 45%, transparent 72%)',
              }}
            />
          </>
        )}

        {/* ACT 2: Cozy Coffee Shop Fairy-Light Bokeh & Rising Steam */}
        {mood === 'cafe' && (
          <>
            {bokehOrbs.map((orb) => (
              <span
                key={`bokeh-${orb.id}`}
                className="animate-bokeh absolute rounded-full mix-blend-screen blur-[6px]"
                style={
                  {
                    left: orb.left,
                    top: orb.top,
                    width: `${orb.size}px`,
                    height: `${orb.size}px`,
                    background:
                      orb.id % 3 === 0
                        ? 'radial-gradient(circle, rgba(255,243,207,0.75), rgba(245,208,118,0))'
                        : 'radial-gradient(circle, rgba(251,113,133,0.45), rgba(225,29,72,0))',
                    '--delay': orb.delay,
                    '--duration': orb.duration,
                  } as React.CSSProperties
                }
              />
            ))}
            {/* Warm sunlit window beam */}
            <div
              className="absolute inset-0 opacity-30 mix-blend-screen"
              style={{
                background:
                  'linear-gradient(125deg, rgba(245,208,118,0.38) 0%, transparent 45%, rgba(225,29,72,0.12) 100%)',
              }}
            />
          </>
        )}

        {/* ACT 3: Birthday Candlelight Flicker -> Blow-Out Dim -> Gift Golden Spotlight */}
        {mood === 'cake' && (
          <>
            <motion.div
              className="absolute inset-0"
              animate={{
                opacity: dimmed && !spotlight ? 0.52 : 0,
              }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(20,3,7,0.32), rgba(10,1,3,0.88) 75%)',
              }}
            />
            {!dimmed && (
              <div
                className="animate-candle-ambience absolute inset-0 mix-blend-screen"
                style={{
                  background:
                    'radial-gradient(circle at 52% 62%, rgba(245,208,118,0.35) 0%, rgba(225,29,72,0.12) 42%, transparent 72%)',
                }}
              />
            )}
            {spotlight && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 0.65, scale: 1.15 }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
                className="absolute inset-0 mix-blend-screen"
                style={{
                  background:
                    'radial-gradient(circle at 50% 44%, rgba(255,243,207,0.55) 0%, rgba(245,208,118,0.28) 38%, transparent 72%)',
                }}
              />
            )}
          </>
        )}

        {/* ACT 4: Twinkling Night Starfield & Depth-of-Field Lantern Glow */}
        {mood === 'lanterns' && (
          <>
            {stars.map((star) => (
              <span
                key={`star-${star.id}`}
                className="animate-twinkle absolute rounded-full bg-[#fff8f0]"
                style={
                  {
                    left: star.left,
                    top: star.top,
                    width: `${star.size}px`,
                    height: `${star.size}px`,
                    boxShadow: '0 0 6px rgba(245, 208, 118, 0.9)',
                    '--delay': star.delay,
                  } as React.CSSProperties
                }
              />
            ))}
            <div
              className="absolute inset-0 opacity-35 mix-blend-screen"
              style={{
                background:
                  'radial-gradient(circle at 22% 18%, rgba(245,208,118,0.32), transparent 36%), radial-gradient(circle at 78% 14%, rgba(245,208,118,0.36), transparent 40%)',
              }}
            />
          </>
        )}

        {/* ACT 5: Royal Gold-Foil Light Sweep */}
        {mood === 'royal' && (
          <div
            className="animate-foil-sweep absolute inset-0 opacity-30 mix-blend-screen"
            style={{
              background:
                'linear-gradient(115deg, transparent 25%, rgba(245,208,118,0.45) 48%, rgba(255,248,240,0.65) 50%, rgba(245,208,118,0.45) 52%, transparent 75%)',
              backgroundSize: '240% 240%',
            }}
          />
        )}
      </motion.div>
    </div>
  );
};
