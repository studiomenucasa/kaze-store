import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { usePrefersReducedMotion } from '../hooks/useMediaQuery';
import { formatTotal } from '../lib/format';

const DURATION_MS = 550;

/** Counts from the old amount to the new one. Writes text directly: no re-renders. */
export const AnimatedTotal: React.FC<{ value: number }> = ({ value }) => {
  const { locale } = useLanguage();
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);

  useEffect(() => {
    const write = (n: number) => {
      shown.current = n;
      if (ref.current) ref.current.textContent = formatTotal(n, locale);
    };
    if (reduced || shown.current === value) {
      write(value);
      return;
    }
    const from = shown.current;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const p = Math.min(1, Math.max(0, now - start) / DURATION_MS);
      write(p === 1 ? value : from + (value - from) * (1 - (1 - p) ** 4));
      if (p < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, locale, reduced]);

  return (
    <bdi ref={ref} className="font-display font-bold tabular-nums">
      {formatTotal(shown.current, locale)}
    </bdi>
  );
};
