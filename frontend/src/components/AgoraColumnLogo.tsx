import React from 'react';

export interface AgoraColumnLogoProps {
  readonly className?: string;
}

/**
 * Minimalist Athenian Doric Column Emblem for Agora · 雅典广场.
 * Uses currentColor so it seamlessly adapts between Day Academic Navy (#2C4A6E)
 * and Night Burnished Amber Gold (#D8A24A).
 */
export const AgoraColumnLogo: React.FC<AgoraColumnLogoProps> = ({
  className = 'h-6 w-6',
}) => {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Abacus (顶板) */}
      <rect x="5.5" y="3.6" width="21" height="2.3" rx="0.55" fill="currentColor" />
      {/* Doric Echinus (多立克弧面柱头) */}
      <path
        d="M 7.2 6.6 L 24.8 6.6 Q 24.2 9.4 21.6 10.1 L 10.4 10.1 Q 7.8 9.4 7.2 6.6 Z"
        fill="currentColor"
      />
      {/* Fluted Shaft with subtle classical entasis taper (微收分四棱柱身) */}
      <path d="M 10.8 11.2 L 10.1 23.4" stroke="currentColor" strokeWidth="1.85" strokeLinecap="butt" />
      <path d="M 14.3 11.2 L 14.05 23.4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="butt" />
      <path d="M 17.7 11.2 L 17.95 23.4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="butt" />
      <path d="M 21.2 11.2 L 21.9 23.4" stroke="currentColor" strokeWidth="1.85" strokeLinecap="butt" />
      {/* Two-tier Stylobate Base (两级基座) */}
      <rect x="8.2" y="24.2" width="15.6" height="1.9" rx="0.45" fill="currentColor" />
      <rect x="5.5" y="26.9" width="21" height="2.2" rx="0.55" fill="currentColor" />
    </svg>
  );
};

export default AgoraColumnLogo;
