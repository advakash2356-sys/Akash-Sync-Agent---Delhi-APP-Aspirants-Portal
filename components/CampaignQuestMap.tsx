/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Lock, 
  Unlock, 
  CheckCircle2, 
  Award, 
  Flame, 
  Sparkles, 
  Swords, 
  EyeOff, 
  ShieldCheck,
  ChevronRight,
  Trophy
} from 'lucide-react';
import { CurriculumArc, ShinobiRank } from '../types';
import { CURRICULUM_ARCS, SHINOBI_RANKS } from '../services/arcCurriculumData';

interface CampaignQuestMapProps {
  currentArcIndex: number;
  userArcScores: { [arcId: string]: { scorePercent: number; passed: boolean; unlocked: boolean } };
  isAdminUser: boolean;
  onSelectLevel: (index: number) => void;
  onLockedClick?: (levelNumber: number) => void;
}

export const CampaignQuestMap: React.FC<CampaignQuestMapProps> = ({
  currentArcIndex,
  userArcScores,
  isAdminUser,
  onSelectLevel,
  onLockedClick
}) => {
  // Calculate rank
  const unlockedCount = isAdminUser
    ? 8
    : CURRICULUM_ARCS.filter(a => userArcScores[a.id]?.unlocked).length;
  
  let currentRankTier: ShinobiRank = SHINOBI_RANKS[0];
  if (unlockedCount >= 8) currentRankTier = SHINOBI_RANKS[5];
  else if (unlockedCount >= 6) currentRankTier = SHINOBI_RANKS[4];
  else if (unlockedCount >= 4) currentRankTier = SHINOBI_RANKS[3];
  else if (unlockedCount >= 3) currentRankTier = SHINOBI_RANKS[2];
  else if (unlockedCount >= 2) currentRankTier = SHINOBI_RANKS[1];

  return (
    <div className="w-full rounded-3xl border border-red-500/30 bg-[#0B0D14]/90 p-4 sm:p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Meta Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-zinc-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-semibold mb-1.5">
            <Flame className="w-3.5 h-3.5 text-red-400" />
            <span>Campaign Quest Map &bull; Progressive Revelation Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif-legal text-white flex items-center gap-2">
            <span>The 8-Level Prosecutorial Ascent</span>
          </h2>
        </div>

        {/* Scouter Ki Meter */}
        <div className="flex items-center gap-3 bg-zinc-900/90 border border-zinc-800 rounded-2xl px-3.5 py-2">
          <div className="text-2xl shrink-0">{currentRankTier.icon}</div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <span>{currentRankTier.name}</span>
              <span className="text-[10px] text-red-400 font-mono-code">({currentRankTier.level})</span>
            </div>
            <div className="text-[11px] text-red-400 font-mono-code">
              {currentRankTier.powerKi.toLocaleString()} Ki Power
            </div>
          </div>
          {isAdminUser && (
            <span className="ml-2 text-[10px] font-mono-code px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40">
              Admin Bypass
            </span>
          )}
        </div>
      </div>

      {/* Progressive Road Nodes Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {CURRICULUM_ARCS.map((arc, idx) => {
          const prog = userArcScores[arc.id] || { scorePercent: 0, passed: false, unlocked: idx === 0 || isAdminUser };
          const isUnlocked = isAdminUser || prog.unlocked;
          const isSelected = currentArcIndex === idx;
          const isPassed = prog.passed;

          return (
            <div
              key={arc.id}
              onClick={() => {
                if (isUnlocked) {
                  onSelectLevel(idx);
                } else if (onLockedClick) {
                  onLockedClick(idx + 1);
                }
              }}
              className={`relative rounded-2xl p-3 border transition-all duration-200 select-none flex flex-col justify-between min-h-[110px] ${
                isSelected
                  ? 'bg-red-950/40 border-red-500 shadow-xl shadow-red-950/60 ring-2 ring-red-400/50 cursor-pointer'
                  : isPassed
                  ? 'bg-zinc-900/90 border-zinc-700 hover:border-red-500/60 cursor-pointer text-zinc-200'
                  : isUnlocked
                  ? 'bg-zinc-900/70 border-zinc-800 hover:border-red-500/40 cursor-pointer text-zinc-300'
                  : 'bg-[#07090E]/90 border-zinc-900/90 text-zinc-600 opacity-60 cursor-not-allowed'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[10px] font-mono-code font-bold uppercase ${
                  isSelected ? 'text-red-300' : isUnlocked ? 'text-zinc-300' : 'text-zinc-600'
                }`}>
                  Level {arc.arcNumber}
                </span>

                {isPassed ? (
                  <Trophy className="w-4 h-4 text-white" />
                ) : isUnlocked ? (
                  <Swords className="w-3.5 h-3.5 text-red-400" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-zinc-600" />
                )}
              </div>

              {/* Title / Fog of War */}
              <div className="my-auto">
                {isUnlocked ? (
                  <div className="text-[11px] font-bold text-white leading-tight line-clamp-2">
                    {arc.title.replace(`Level ${arc.arcNumber}:`, '').trim()}
                  </div>
                ) : (
                  <div className="text-[10px] font-mono-code text-zinc-500 flex items-center gap-1">
                    <EyeOff className="w-3 h-3 text-zinc-600" />
                    <span>FOG OF WAR</span>
                  </div>
                )}
              </div>

              {/* Footer Status */}
              <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[9px] font-mono-code">
                {isPassed ? (
                  <span className="text-white font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5 text-red-400" />
                    <span>{prog.scorePercent}% Cleared</span>
                  </span>
                ) : isUnlocked ? (
                  <span className="text-red-400 font-bold animate-pulse">
                    Active Mission
                  </span>
                ) : (
                  <span className="text-zinc-600">
                    Sealed (≥80%)
                  </span>
                )}

                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CampaignQuestMap;
