/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChampionArchetype } from '../types';

interface SpatialWebGLBackgroundProps {
  selectedChampion: ChampionArchetype;
  phaseKey?: 'phase1' | 'phase2' | 'phase3';
}

/**
 * Pure 2D Cel-Shaded Anime Halftone & Manga Speed-Line Ambient Layer.
 * ZERO WebGL, ZERO Three.js, ZERO 3D transforms. Strictly pointer-events: none.
 */
export const SpatialWebGLBackground: React.FC<SpatialWebGLBackgroundProps> = ({
  phaseKey = 'phase1',
}) => {
  const accentColor =
    phaseKey === 'phase2' ? '#FACC15' : phaseKey === 'phase3' ? '#E2E8F0' : '#38BDF8';
  const secondaryColor =
    phaseKey === 'phase2' ? '#EF4444' : phaseKey === 'phase3' ? '#FACC15' : '#0284C7';

  return (
    <div
      id="anime-2d-ambient-backdrop"
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Subtle 2D Manga Halftone Dot Matrix (opacity: 0.05) */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.055]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="manga-halftone-dots"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="1.35" fill={accentColor} />
            <circle cx="12" cy="12" r="0.9" fill={secondaryColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#manga-halftone-dots)" />
      </svg>

      {/* Low-Opacity 2D Radial Manga Speed-Lines Watermark (opacity: 0.05) */}
      <svg
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[1400px] h-[720px] opacity-[0.055]"
        viewBox="0 0 1200 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {Array.from({ length: 36 }).map((_, i) => {
          const angle = (i * 10 * Math.PI) / 180;
          const x1 = 600 + Math.cos(angle) * 210;
          const y1 = 180 + Math.sin(angle) * 210;
          const x2 = 600 + Math.cos(angle) * 780;
          const y2 = 180 + Math.sin(angle) * 780;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={i % 3 === 0 ? secondaryColor : accentColor}
              strokeWidth={i % 4 === 0 ? '2' : '1'}
            />
          );
        })}
      </svg>
    </div>
  );
};

export default SpatialWebGLBackground;
