/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  RotateCw,
  Sparkles,
  Zap,
  ShieldCheck,
  Layers,
  X,
  Scale,
  ArrowRight,
} from 'lucide-react';
import { ChampionArchetype } from '../types';

interface Interactive3DForegroundStageProps {
  selectedChampion: ChampionArchetype;
  onRewardXP?: (amount: number) => void;
  onNavigateToSection?: (sectionId: string) => void;
}

interface ShardData {
  id: string;
  name: string;
  statute: string;
  section: string;
  desc: string;
  levelIndex: number;
  accent: 'yellow' | 'red' | 'blue';
}

const MONOLITH_SHARDS_DATA: ShardData[] = [
  {
    id: 's-187',
    name: 'Staggered Remand Vault',
    statute: 'BNSS, 2023',
    section: 'Section 187 BNSS',
    desc: '15-day police custody can be granted in parts across first 40 or 60 days, overturning Anupam Kulkarni.',
    levelIndex: 3,
    accent: 'yellow',
  },
  {
    id: 's-63',
    name: 'Digital Evidence Seal',
    statute: 'BSA, 2023',
    section: 'Section 63 BSA',
    desc: 'Schedule Certificate format with hash value + expert signature mandatory for secondary electronic records and CCTV.',
    levelIndex: 5,
    accent: 'yellow',
  },
  {
    id: 's-103',
    name: 'Aggravated Penal Blade',
    statute: 'BNS, 2023',
    section: 'Section 103(2) BNS',
    desc: 'Mob lynching and hate-crime murder provision carrying minimum 7 years to life or capital punishment.',
    levelIndex: 2,
    accent: 'red',
  },
  {
    id: 's-45',
    name: 'Null-Stone Bail Chains',
    statute: 'PMLA, 2002',
    section: 'Section 45 PMLA',
    desc: 'Twin bail conditions reverse burden onto accused; 4 exemption keys: under 16, woman, sick/infirm, or sub-₹1Cr.',
    levelIndex: 7,
    accent: 'red',
  },
  {
    id: 's-17a',
    name: 'Prior Sanction Shield',
    statute: 'PoCA, 1988',
    section: 'Section 17A PoCA',
    desc: 'Prior approval required before investigating public servants, strictly excluding red-handed spot bribery traps.',
    levelIndex: 6,
    accent: 'red',
  },
  {
    id: 's-4f',
    name: 'Six Restorative Seals',
    statute: 'BNS, 2023',
    section: 'Section 4(f) BNS',
    desc: 'Six statutory offences explicitly codified for restorative Community Service rather than incarceration.',
    levelIndex: 1,
    accent: 'blue',
  },
  {
    id: 's-531',
    name: 'July 1 Chrono-Gate',
    statute: 'BNSS, 2023',
    section: 'Section 531 BNSS',
    desc: 'Saves pending trials under CrPC 1973 while routing fresh trials and appeals instituted on/after 1 July 2024 to BNSS.',
    levelIndex: 4,
    accent: 'blue',
  },
  {
    id: 's-479',
    name: 'One-Third Undertrial Key',
    statute: 'BNSS, 2023',
    section: 'Section 479 BNSS',
    desc: 'First-time undertrial offenders gain statutory right to bail upon completing 1/3rd of maximum imprisonment.',
    levelIndex: 4,
    accent: 'yellow',
  },
];

/**
 * Pure 2D Cel-Shaded Anime Statutory Command Deck (ZERO WebGL, ZERO 3D CSS).
 * Preserves all existing shard inspection, Ki Burst XP rewards, and level jump hooks.
 */
export const Interactive3DForegroundStage: React.FC<Interactive3DForegroundStageProps> = ({
  selectedChampion,
  onRewardXP,
  onNavigateToSection,
}) => {
  const [activeShard, setActiveShard] = useState<ShardData | null>(null);
  const [interactiveXPCount, setInteractiveXPCount] = useState(0);
  const [kiBurstActive, setKiBurstActive] = useState(false);

  const handleSelectShard = (shard: ShardData) => {
    setActiveShard(shard);
    setInteractiveXPCount(prev => prev + 15);
    if (onRewardXP) {
      onRewardXP(15);
    }
  };

  const handleTriggerKiBurst = () => {
    setKiBurstActive(true);
    setInteractiveXPCount(prev => prev + 25);
    if (onRewardXP) {
      onRewardXP(25);
    }
    setTimeout(() => setKiBurstActive(false), 650);
  };

  return (
    <div className="w-full rounded-2xl bg-[#0B0F1A] p-4 sm:p-5 relative overflow-hidden anime-card-phase">
      {/* Subtle 2D Manga Radial Speed-Lines Watermark (pointer-events: none) */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none select-none"
        viewBox="0 0 800 300"
        preserveAspectRatio="none"
      >
        {Array.from({ length: 24 }).map((_, i) => {
          const angle = (i * 15 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={400 + Math.cos(angle) * 90}
              y1={150 + Math.sin(angle) * 60}
              x2={400 + Math.cos(angle) * 460}
              y2={150 + Math.sin(angle) * 320}
              stroke={i % 2 === 0 ? '#FACC15' : '#38BDF8'}
              strokeWidth="1.5"
            />
          );
        })}
      </svg>

      {/* Top Stage Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b-2 border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-zinc-900 border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center text-xl">
            <span>{selectedChampion.icon}</span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono-code font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#FACC15] text-black border-2 border-black shadow-[2px_2px_0px_#000]">
                2D ANIME COMMAND DECK
              </span>
              <span className="text-[11px] font-mono-code text-zinc-300 font-bold">
                {selectedChampion.name} &bull; 8 High-Yield Statutory Shards
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold font-serif-legal text-white mt-0.5">
              Statutory Monolith &amp; Ki-Trigger Inspector
            </h2>
          </div>
        </div>

        {/* Right Stage Controls */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="px-3 py-1.5 rounded-xl bg-zinc-900 border-2 border-black shadow-[3px_3px_0px_#000] text-[#FACC15] text-xs font-mono-code font-black flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
            <span>+{interactiveXPCount} Ki XP</span>
          </div>

          <button
            type="button"
            onClick={handleTriggerKiBurst}
            className="px-3 py-1.5 rounded-xl bg-[#EF4444] hover:bg-red-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer anime-btn-sm"
            title="Release 2D Ki Shockwave across statutory shards (+25 XP)"
          >
            <Flame className="w-3.5 h-3.5 fill-white text-white" />
            <span>Trigger Ki Burst</span>
          </button>

          {activeShard && (
            <button
              type="button"
              onClick={() => setActiveShard(null)}
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer anime-btn-sm"
              title="Reset shard selection"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main 2D Manga Panel Statutory Shard Grid */}
      <div
        className={`relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 transition-colors ${
          kiBurstActive ? 'anime-gold-flash' : ''
        }`}
      >
        {MONOLITH_SHARDS_DATA.map((shard, idx) => {
          const isSelected = activeShard?.id === shard.id;
          const leftBarColor =
            shard.accent === 'yellow'
              ? 'border-l-[#FACC15]'
              : shard.accent === 'red'
              ? 'border-l-[#EF4444]'
              : 'border-l-[#38BDF8]';
          const badgeColor =
            shard.accent === 'yellow'
              ? 'bg-[#FACC15] text-black'
              : shard.accent === 'red'
              ? 'bg-[#EF4444] text-white'
              : 'bg-[#38BDF8] text-black';

          return (
            <button
              key={shard.id}
              type="button"
              onClick={() => handleSelectShard(shard)}
              className={`p-3 rounded-xl text-left border-2 border-black border-l-4 ${leftBarColor} transition-all cursor-pointer anime-btn-sm ${
                isSelected
                  ? 'bg-zinc-800 ring-2 ring-[#FACC15]'
                  : 'bg-zinc-950 hover:bg-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 mb-1.5">
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono-code font-black border border-black ${badgeColor}`}>
                  {shard.statute}
                </span>
                <span className="text-[10px] font-mono-code text-zinc-400 font-bold">
                  #{idx + 1}
                </span>
              </div>
              <div className="text-xs font-extrabold text-white truncate">{shard.section}</div>
              <div className="text-[11px] text-zinc-300 truncate mt-0.5">{shard.name}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Shard Inspector Panel (Flat 2D Cel-Shaded) */}
      <AnimatePresence>
        {activeShard && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="relative z-20 mt-4 p-4 rounded-xl bg-zinc-950 border-2 border-black border-l-4 border-l-[#FACC15] shadow-[4px_4px_0px_#000]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#FACC15] text-black border border-black font-mono-code text-[10px] font-black">
                  {activeShard.statute}
                </span>
                <span className="text-xs font-black text-white font-mono-code">
                  {activeShard.section} &mdash; {activeShard.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveShard(null)}
                className="p-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-black text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed mb-3">
              {activeShard.desc}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800 text-[11px]">
              <span className="text-[#FACC15] font-mono-code font-black flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>+15 Ki XP Claimed</span>
              </span>

              {onNavigateToSection && (
                <button
                  type="button"
                  onClick={() => onNavigateToSection(`level-${activeShard.levelIndex}`)}
                  className="px-3 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-mono-code font-bold flex items-center gap-1 cursor-pointer anime-btn-sm"
                >
                  <span>Jump to Level {activeShard.levelIndex}</span>
                  <ArrowRight className="w-3 h-3 text-[#FACC15]" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom 2D Specs Strip */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3 border-t border-zinc-800/90 text-xs">
        <div className="p-2.5 rounded-xl bg-zinc-950 border-2 border-black shadow-[2px_2px_0px_#000] text-zinc-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-zinc-400 block font-mono-code">2D Cel Engine</span>
            <span className="text-xs font-extrabold text-white truncate block">Zero-Lag Ink UI</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-zinc-950 border-2 border-black shadow-[2px_2px_0px_#000] text-zinc-200 flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#FACC15] shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-zinc-400 block font-mono-code">Statutory Shards</span>
            <span className="text-xs font-extrabold text-white truncate block">8 Key Provisions</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-zinc-950 border-2 border-black shadow-[2px_2px_0px_#000] text-zinc-200 flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#EF4444] shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-zinc-400 block font-mono-code">Ki Signaling</span>
            <span className="text-xs font-extrabold text-white truncate block">Yellow &bull; Red Lock</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-zinc-950 border-2 border-black shadow-[2px_2px_0px_#000] text-zinc-200 flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#E2E8F0] shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-zinc-400 block font-mono-code">Target Exam</span>
            <span className="text-xs font-extrabold text-white truncate block">Delhi APP 2027</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Interactive3DForegroundStage;
