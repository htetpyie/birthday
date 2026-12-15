import React, { useMemo } from 'react';

export type TimeOfDay = 'morning' | 'afternoon' | 'candle' | 'night';

interface AtmosphereLayerProps {
  intense?: boolean;
  timeOfDay?: TimeOfDay;
}

export const AtmosphereLayer: React.FC<AtmosphereLayerProps> = ({
  intense = false,
  timeOfDay = 'morning',
}) => {
  const petals = useMemo(
    () =>
      Array.from({ length: intense ? 14 : 10 }, (_, i) => ({
        id: i,
        left: `${(i * 11 + 5) % 94}%`,
        size: 10 + (i % 4) * 4,
        duration: `${11 + (i % 6) * 2.4}s`,
        delay: `${-(i * 1.9)}s`,
        driftX: `${(i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 14)}px`,
        opacity: 0.48 + (i % 3) * 0.14,
      })),
    [intense]
  );

  const stardust = useMemo(
    () =>
      Array.from({ length: intense ? 28 : 20 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 3) % 96}%`,
        top: `${(i * 23 + 7) % 92}%`,
        size: 2 + (i % 3) * 1.4,
        duration: `${4.2 + (i % 5) * 1.1}s`,
        delay: `${-(i * 0.7)}s`,
        dustX: `${(i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 6)}px`,
        dustY: `${-18 - (i % 4) * 8}px`,
      })),
    [intense]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {/* Sunrise-to-Midnight ambient light wash */}
      <div
        className="absolute inset-0 opacity-60 transition-all duration-1000"
        style={{
          background:
            timeOfDay === 'morning'
              ? 'radial-gradient(circle at 30% 14%, rgba(255, 243, 207, 0.18), transparent 52%), radial-gradient(circle at 50% 92%, rgba(245, 208, 118, 0.14), transparent 58%)'
              : timeOfDay === 'afternoon'
                ? 'radial-gradient(circle at 75% 18%, rgba(245, 208, 118, 0.16), transparent 50%), radial-gradient(circle at 50% 90%, rgba(225, 29, 72, 0.16), transparent 58%)'
                : timeOfDay === 'candle'
                  ? 'radial-gradient(circle at 55% 58%, rgba(245, 208, 118, 0.15), transparent 48%), radial-gradient(circle at 50% 92%, rgba(225, 29, 72, 0.2), transparent 58%)'
                  : 'radial-gradient(circle at 50% 18%, rgba(245, 208, 118, 0.14), transparent 52%), radial-gradient(circle at 50% 90%, rgba(225, 29, 72, 0.18), transparent 58%)',
        }}
      />

      {/* Golden stardust particles */}
      {stardust.map((dot) => (
        <span
          key={`dust-${dot.id}`}
          className="animate-stardust absolute rounded-full"
          style={
            {
              left: dot.left,
              top: dot.top,
              width: `${dot.size}px`,
              height: `${dot.size}px`,
              background:
                'radial-gradient(circle, #fff8f0 0%, #f5d076 55%, rgba(245,208,118,0) 100%)',
              boxShadow: '0 0 8px rgba(245, 208, 118, 0.85)',
              '--duration': dot.duration,
              '--delay': dot.delay,
              '--dust-x': dot.dustX,
              '--dust-y': dot.dustY,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Floating crimson rose petals */}
      {petals.map((petal) => (
        <svg
          key={`petal-${petal.id}`}
          viewBox="0 0 24 24"
          className="animate-petal absolute top-0"
          style={
            {
              left: petal.left,
              width: `${petal.size}px`,
              height: `${petal.size}px`,
              opacity: petal.opacity,
              '--duration': petal.duration,
              '--delay': petal.delay,
              '--drift-x': petal.driftX,
            } as React.CSSProperties
          }
        >
          <path
            d="M12 2C16.5 3.5 21 8.5 19.5 14.5C18.2 19.6 13.8 22 12 22C10.2 22 5.8 19.6 4.5 14.5C3 8.5 7.5 3.5 12 2Z"
            fill="url(#petalGrad)"
          />
          <defs>
            <linearGradient id="petalGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={timeOfDay === 'morning' ? '#fef3c7' : '#fb7185'} />
              <stop offset="55%" stopColor={timeOfDay === 'morning' ? '#f5d076' : '#e11d48'} />
              <stop offset="100%" stopColor={timeOfDay === 'morning' ? '#b45309' : '#881337'} />
            </linearGradient>
          </defs>
        </svg>
      ))}

      {/* Ultra-clean anime cinema bottom scrim (upper 70% crystal-clear for faces & artwork) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(20,3,7,0.52) 0%, rgba(20,3,7,0) 16%, rgba(20,3,7,0) 62%, rgba(20,3,7,0.55) 79%, rgba(20,3,7,0.92) 100%)',
        }}
      />
    </div>
  );
};
