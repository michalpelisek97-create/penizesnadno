import React, { useMemo } from 'react';

export default function Snowfall({ count = 45 }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 4 + Math.random() * 7,
        duration: 8 + Math.random() * 12,
        delay: -Math.random() * 20,
        opacity: 0.35 + Math.random() * 0.5,
        drift: (Math.random() - 0.5) * 40,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes snowfall-fall {
          0% { transform: translate3d(0, -12vh, 0); }
          100% { transform: translate3d(var(--drift), 112vh, 0); }
        }
      `}</style>
      {flakes.map((f) => (
        <span
          key={f.id}
          style={{
            position: 'absolute',
            top: 0,
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            borderRadius: '50%',
            background: 'white',
            opacity: f.opacity,
            filter: 'blur(0.5px)',
            '--drift': `${f.drift}px`,
            animation: `snowfall-fall ${f.duration}s linear ${f.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}