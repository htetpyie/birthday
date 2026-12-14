import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TrailParticle {
  id: number;
  x: number;
  y: number;
  isHeart: boolean;
  driftX: number;
  size: number;
}

export const TouchTrailLayer: React.FC = () => {
  const [particles, setParticles] = useState<TrailParticle[]>([]);
  const lastSpawnRef = useRef<number>(0);

  const spawnParticle = useCallback((clientX: number, clientY: number, force = false) => {
    const now = performance.now();
    if (!force && now - lastSpawnRef.current < 42) return;
    lastSpawnRef.current = now;

    const id = now + Math.random();
    const particle: TrailParticle = {
      id,
      x: clientX,
      y: clientY,
      isHeart: Math.random() > 0.62,
      driftX: (Math.random() - 0.5) * 26,
      size: 6 + Math.random() * 6,
    };

    setParticles((prev) => [...prev.slice(-22), particle]);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 820);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => spawnParticle(e.clientX, e.clientY, true);
    const onPointerMove = (e: PointerEvent) => {
      if (e.buttons > 0 || e.pointerType === 'touch') {
        spawnParticle(e.clientX, e.clientY);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [spawnParticle]);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: p.x, y: p.y, scale: 0.4, opacity: 0.95 }}
            animate={{
              x: p.x + p.driftX,
              y: p.y - 34,
              scale: 1.15,
              opacity: 0,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.78, ease: 'easeOut' }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            {p.isHeart ? (
              <svg
                viewBox="0 0 24 24"
                style={{ width: p.size + 4, height: p.size + 4 }}
                className="drop-shadow-[0_0_6px_rgba(225,29,72,0.85)]"
              >
                <path
                  d="M12 21s-7-4.6-7-10.2C5 7.7 7.4 5.5 10.2 5.5c1.5 0 2.9.8 3.8 2 .9-1.2 2.3-2 3.8-2 2.8 0 5.2 2.2 5.2 5.3C23 16.4 16 21 12 21z"
                  fill="#fb7185"
                />
              </svg>
            ) : (
              <span
                className="block rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  background:
                    'radial-gradient(circle, #fff8f0 0%, #f5d076 55%, rgba(245,208,118,0) 100%)',
                  boxShadow: '0 0 10px rgba(245, 208, 118, 0.95)',
                }}
              />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
