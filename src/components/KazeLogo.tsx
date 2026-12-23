import React from 'react';
import { ENABLE_HOLIDAY_EDITION } from '../config/theme';

export const KazeLogo: React.FC<{ inverted?: boolean }> = ({ inverted = false }) => (
  <span className="inline-flex items-center gap-2 select-none" dir="ltr">
    <span className="relative">
      <svg viewBox="0 0 32 32" className="block h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill={inverted ? '#EFF4F6' : '#0D171C'} />
        {/* K drawn as one upright and a gust of wind (kaze) */}
        <path
          d="M10 7.5v17M23 7.5 13.6 16 23 24.5"
          stroke={inverted ? '#0D171C' : '#FFFFFF'}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M18.5 16H26" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      {ENABLE_HOLIDAY_EDITION && (
        <svg viewBox="0 0 12 12" className="absolute -end-1.5 -top-1.5 h-3.5 w-3.5" aria-hidden>
          <circle cx="6" cy="6" r="6" fill={inverted ? '#0D171C' : '#FFFFFF'} />
          <path
            d="M6 2.4v7.2M2.9 4.2l6.2 3.6M9.1 4.2 2.9 7.8"
            stroke={inverted ? '#9CB8C6' : '#0284C7'}
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
    <span
      className={`text-[21px] leading-none font-bold tracking-[0.14em] ${inverted ? 'text-white' : 'text-ink'}`}
      style={{ fontFamily: '"Space Grotesk", sans-serif' }}
    >
      KAZE
    </span>
  </span>
);
