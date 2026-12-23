import React, { useEffect, useMemo, useState } from 'react';
import { useSnow } from '../context/SnowContext';
import { useIsMobile } from '../hooks/useMediaQuery';

const FLAKES = { mobile: 14, desktop: 28 };

/** Repeatable pseudo-random numbers, so flakes keep their place between renders. */
const spread = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const WinterSnow: React.FC = () => {
  const { snowing } = useSnow();
  const isMobile = useIsMobile();
  const [hidden, setHidden] = useState(() => document.hidden);
  const count = isMobile ? FLAKES.mobile : FLAKES.desktop;

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const size = 2 + Math.round(spread(i, 1) * 3);
        const time = 24 - size * 2 + spread(i, 2) * 9;
        return {
          left: `${((i + spread(i, 3)) / count) * 100}%`,
          width: size,
          height: size,
          opacity: 0.35 + spread(i, 4) * 0.45,
          '--time': `${time.toFixed(1)}s`,
          // Negative delay: the sky is already full when the page opens.
          '--delay': `-${(spread(i, 5) * time).toFixed(1)}s`,
          '--sway': `${((spread(i, 6) - 0.5) * 60).toFixed(0)}px`,
          '--drift': `${((spread(i, 7) - 0.35) * 110).toFixed(0)}px`,
        } as React.CSSProperties;
      }),
    [count]
  );

  if (!snowing) return null;

  return (
    <div
      aria-hidden
      data-testid="snow"
      className={`pointer-events-none fixed inset-0 z-[5] overflow-hidden ${hidden ? 'snow-paused' : ''}`}
    >
      {flakes.map((style, i) => (
        <span key={i} className="snowflake" style={style} />
      ))}
    </div>
  );
};
