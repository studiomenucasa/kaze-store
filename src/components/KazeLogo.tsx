import React from 'react';

interface KazeLogoProps {
  className?: string;
  showMark?: boolean;
}

export const KazeLogo: React.FC<KazeLogoProps> = ({ className = '', showMark = true }) => (
  <span className={`inline-flex items-center gap-2.5 select-none ${className}`} dir="ltr">
    {showMark && (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] shadow-xs">
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#10B981]" fill="none" aria-hidden="true">
          <path
            d="M4 17.5L12 5.5L20 17.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 17.5L12 12L15.5 17.5"
            stroke="#0F172A"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    )}
    <span className="font-['Space_Grotesk'] text-[20px] font-bold tracking-[0.18em] text-[#0F172A]">
      KAZE
    </span>
  </span>
);
