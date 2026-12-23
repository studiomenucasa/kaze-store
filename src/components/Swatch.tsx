import React from 'react';

/** Two-tone color dot. */
export const Swatch: React.FC<{ colors: [string, string]; className?: string }> = ({
  colors,
  className = 'h-5 w-5',
}) => (
  <span
    aria-hidden
    className={`block shrink-0 rounded-full ring-1 ring-ink/15 ring-inset ${className}`}
    style={{ background: `linear-gradient(135deg, ${colors[0]} 50%, ${colors[1]} 50%)` }}
  />
);
