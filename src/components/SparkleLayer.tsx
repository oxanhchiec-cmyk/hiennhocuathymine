import React, { useEffect, useState } from 'react';

interface Sparkle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

const SPARKLE_COLORS = ['#F5E7A8', '#F2A7C3', '#B9DC9A', '#CDEBD6'];

export function SparkleLayer() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      const batch: Sparkle[] = Array.from({ length: 3 }).map((_, idx) => ({
        id: Date.now() + Math.random() + idx,
        x: e.clientX + (Math.random() - 0.5) * 34,
        y: e.clientY + (Math.random() - 0.5) * 34,
        color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
        size: 10 + Math.random() * 10,
      }));

      setSparkles((prev) => [...prev.slice(-12), ...batch]);
      window.setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => !batch.some((b) => b.id === s.id)));
      }, 1100);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  if (sparkles.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {sparkles.map((s) => (
        <svg
          key={s.id}
          width={s.size}
          height={s.size}
          viewBox="0 0 24 24"
          className="animate-sparkle absolute"
          style={{ left: s.x - s.size / 2, top: s.y - s.size / 2 }}
        >
          <path
            d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z"
            fill={s.color}
            stroke="#ffffff"
            strokeWidth="1"
          />
        </svg>
      ))}
    </div>
  );
}
