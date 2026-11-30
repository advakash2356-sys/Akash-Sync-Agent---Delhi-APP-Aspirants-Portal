/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  CalendarClock,
  Shield,
  Scale,
  Cpu,
} from 'lucide-react';
import { ActId, FifteenActCoverageState } from '../types';
import { FIFTEEN_ACTS_CATALOG, UPSC_DELHI_APP_V2_META } from '../services/battlePlan30Data';
import {
  COVERAGE_UPDATED_EVENT,
  getCoverageState,
  getCoverageSummary,
  toggleActCoverage,
} from '../services/coverageStorage';
import { UserArcScores } from '../services/aspirantStorage';

interface FifteenActCoverageTrackerProps {
  userEmail?: string;
  userArcScores?: UserArcScores;
}

export const FifteenActCoverageTracker: React.FC<FifteenActCoverageTrackerProps> = ({
  userEmail,
  userArcScores,
}) => {
  const [coverageState, setCoverageState] = useState<FifteenActCoverageState>(() =>
    getCoverageState(userEmail, userArcScores)
  );
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setCoverageState(getCoverageState(userEmail, userArcScores));
  }, [userEmail, userArcScores]);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<FifteenActCoverageState>;
      if (customEvent.detail) {
        setCoverageState(customEvent.detail);
      } else {
        setCoverageState(getCoverageState(userEmail, userArcScores));
      }
    };
    window.addEventListener(COVERAGE_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(COVERAGE_UPDATED_EVENT, handleSync);
  }, [userEmail, userArcScores]);

  const summary = getCoverageSummary(coverageState);
  const completedSet = new Set<ActId>(coverageState.completedActIds);

  const handleToggleAct = (actId: ActId) => {
    const updated = toggleActCoverage(userEmail, actId, userArcScores);
    setCoverageState(updated);
  };

  const tierMeta = [
    {
      num: 1 as const,
      label: 'T1: Core Criminal',
      fullTitle: 'Tier 1: Core Criminal & Evidence',
      icon: Scale,
      barClass: 'bg-red-500',
      badgeClass: 'text-red-300 border-red-500/40 bg-red-950/40',
    },
    {
      num: 2 as const,
      label: 'T2: Const. & Anti-Corr',
      fullTitle: 'Tier 2: Constitution & Anti-Corruption',
      icon: Shield,
      barClass: 'bg-white',
      badgeClass: 'text-white border-zinc-600 bg-zinc-800/80',
    },
    {
      num: 3 as const,
      label: 'T3: Cyber & Regulatory',
      fullTitle: 'Tier 3: Cyber, Corporate & Regulatory',
      icon: Cpu,
      barClass: 'bg-zinc-400',
      badgeClass: 'text-zinc-300 border-zinc-700 bg-zinc-900/90',
    },
  ];

  return (
    <div className="relative border-t border-zinc-800/80 mt-2.5 pt-2">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: 15-Act Title & Exam Schedule Meta */}
        <div className="flex items-center gap-2 text-[10px] font-mono-code">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-500/15 border border-red-500/35 text-red-300 font-bold uppercase tracking-wider">
            <Layers className="w-3 h-3 text-red-400" />
            <span>15-Act Tracker</span>
          </span>
          <span className="text-white font-bold">
            {summary.totalCompleted}/{summary.totalActs}
          </span>
          <span className="text-zinc-400 hidden sm:inline">
            ({summary.overallPercent}%)
          </span>
          <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300">
            <CalendarClock className="w-3 h-3 text-red-400" />
            <span>
              {UPSC_DELHI_APP_V2_META.examDateDisplay} ({UPSC_DELHI_APP_V2_META.examWindowDisplay}) &bull; 30d + 11buf
            </span>
          </span>
        </div>

        {/* Center/Right: Compact Tier 1, Tier 2, Tier 3 Progress Bars */}
        <div className="flex flex-1 sm:flex-initial items-center justify-end gap-2 sm:gap-3">
          <div className="grid grid-cols-3 gap-2 sm:gap-3 flex-1 sm:flex-initial">
            {summary.tiers.map((tier, idx) => {
              const meta = tierMeta[idx];
              return (
                <button
                  key={tier.tierNumber}
                  onClick={() => setExpanded(prev => !prev)}
                  title={`${meta.fullTitle}: ${tier.completed}/${tier.total} Acts (${tier.percent}%) — Click to manage 15-Act coverage`}
                  className="group flex flex-col gap-1 min-w-[78px] sm:min-w-[120px] md:min-w-[145px] text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono-code leading-none">
                    <span className="text-zinc-300 group-hover:text-white transition-colors truncate pr-1">
                      <span className="hidden md:inline">{meta.label}</span>
                      <span className="md:hidden">Tier {tier.tierNumber}</span>
                    </span>
                    <span className="font-bold text-white shrink-0">
                      {tier.completed}/{tier.total}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden border border-zinc-700/60">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
                      style={{ width: `${tier.percent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Expand / Collapse Pill Drawer Toggle */}
          <button
            onClick={() => setExpanded(prev => !prev)}
            className={`px-2 py-1 rounded-lg border text-[10px] font-mono-code font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
              expanded
                ? 'bg-red-600/25 border-red-500/60 text-white'
                : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 hover:border-red-500/40 text-zinc-300 hover:text-white'
            }`}
            title="Expand 15-Act Coverage Pill Grid"
          >
            <span className="hidden sm:inline">{expanded ? 'Hide Acts' : '15 Acts'}</span>
            {expanded ? <ChevronUp className="w-3 h-3 text-red-400" /> : <ChevronDown className="w-3 h-3 text-red-400" />}
          </button>
        </div>
      </div>

      {/* Floating Dropdown Pill Grid (Non-destructive overlay — does not shift main page layout) */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 right-0 top-full mt-2 z-50"
          >
            <div className="max-w-7xl mx-auto rounded-2xl bg-[#090C13]/98 border border-red-500/35 shadow-2xl shadow-black/80 backdrop-blur-xl p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-zinc-800">
                <div className="text-xs font-mono-code text-zinc-300 flex items-center gap-2">
                  <span className="font-bold text-white">UPSC Delhi APP 15-Act Syllabus Coverage</span>
                  <span className="text-zinc-500">&bull;</span>
                  <span className="text-red-400 font-semibold">
                    {UPSC_DELHI_APP_V2_META.examDateDisplay}, {UPSC_DELHI_APP_V2_META.examWindowDisplay}
                  </span>
                </div>
                <div className="text-[10px] font-mono-code text-zinc-400">
                  Click any Act pill to toggle coverage (auto-saved to localStorage)
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {tierMeta.map((tier, idx) => {
                  const tierStats = summary.tiers[idx];
                  const acts = FIFTEEN_ACTS_CATALOG.filter(a => a.tierNumber === tier.num);
                  const TierIcon = tier.icon;

                  return (
                    <div
                      key={tier.num}
                      className="rounded-xl bg-zinc-900/75 border border-zinc-800 p-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-white">
                          <TierIcon className="w-3.5 h-3.5 text-red-400 shrink-0" />
                          <span className="truncate">{tier.fullTitle}</span>
                        </div>
                        <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-red-300 shrink-0">
                          {tierStats.completed}/{tierStats.total}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {acts.map(act => {
                          const isCovered = completedSet.has(act.id);
                          const primaryDays = act.targetDays.filter(d => d >= 7);
                          const dayBadge =
                            primaryDays.length > 0
                              ? `T-${Math.max(...primaryDays)}${primaryDays.length > 1 ? `..T-${Math.min(...primaryDays)}` : ''}`
                              : `T-${act.targetDays[0]}`;

                          return (
                            <button
                              key={act.id}
                              onClick={() => handleToggleAct(act.id)}
                              title={`${act.fullName}${act.legacyEquiv ? ` (Legacy: ${act.legacyEquiv})` : ''} — Battle Days: ${act.targetDays.map(d => `T-${d}`).join(', ')}`}
                              className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-mono-code font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                                isCovered
                                  ? 'bg-red-600/25 border-red-500 text-white shadow-sm shadow-red-950/50'
                                  : 'bg-zinc-950/90 border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white'
                              }`}
                            >
                              <CheckCircle2
                                className={`w-3 h-3 shrink-0 ${
                                  isCovered ? 'text-red-400' : 'text-zinc-600'
                                }`}
                              />
                              <span>{act.shortName}</span>
                              {act.legacyEquiv && (
                                <span className="text-[9px] text-zinc-400 hidden sm:inline">
                                  ({act.legacyEquiv.split(',')[0]})
                                </span>
                              )}
                              <span className="text-[9px] text-zinc-500">{dayBadge}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FifteenActCoverageTracker;
