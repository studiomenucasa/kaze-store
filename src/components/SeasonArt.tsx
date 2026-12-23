import React from 'react';

/** Thin frost lines growing out of a corner. Decorative; takes no layout space. */
export const FrostCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    aria-hidden
    className={`pointer-events-none absolute ${className}`}
  >
    <g strokeWidth="1">
      <path d="M0 0 74 74M0 0 108 28M0 0 28 108" />
      <path d="M22 22h17M22 22v17M36 36h20M36 36v20M50 50h15M50 50v15" />
      <path d="M36 9l9-8M36 9l12 9M62 16l10-9M62 16l12 10M86 22l8-7M86 22l9 8" />
      <path d="M9 36l-8 9M9 36l9 12M16 62l-9 10M16 62l10 12M22 86l-7 8M22 86l8 9" />
    </g>
  </svg>
);

/** Small pine sprig for the holiday pill. */
export const PineSprig: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden className={className}>
    <path d="M2.5 13.5 13 3M5 11l-.6-3.4M5 11l3.4.6M7.7 8.3l-.7-3.6M7.7 8.3l3.6.7M10.4 5.6l-.6-3.2M10.4 5.6l3.2.6" />
  </svg>
);
