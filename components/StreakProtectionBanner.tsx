/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Calendar,
  Flame,
  AlertTriangle,
  Award,
  X,
  Compass,
  Swords,
  Zap,
} from 'lucide-react';
import { FrictionBufferState } from '../types';
import {
  getAndEvaluateFrictionBuffer,
  dismissBufferAlertForToday,
  getExamCountdownDays,
  getProsecutorRankForUser,
  getDBZPhaseAura,
  getRankAuraMetadata,
  PROSECUTOR_RANK_LADDER,
  FRICTION_BUFFER_UPDATED_EVENT,
  BATTLE_TIMER_UPDATED_EVENT,
} from '../services/battleExecutionStorage';
import { COVERAGE_UPDATED_EVENT } from '../services/coverageStorage';

interface StreakProtectionBannerProps {
  userEmail: string;
  onJumpToDrill?: () => void;
}

const formatTodayYMD = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Crisp flat 2D cel-shaded Senzu Bean SVG icon */
const SenzuBeanIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M7.5 16.5C4.5 13.5 5 7.5 9.5 5.2C13.8 3 18.8 5.4 18.6 10.2C18.4 15.2 12.2 20.6 7.5 16.5Z"
      fill="#22C55E"
      stroke="#000000"
      strokeWidth="2"
    />
    <path
      d="M9.5 8.5C11 7.2 13.5 7.5 14.5 9.2"
      stroke="#DCFCE7"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const StreakProtectionBanner: React.FC<StreakProtectionBannerProps> = ({
  userEmail,
  onJumpToDrill,
}) => {
  const [bufferState, setBufferState] = useState<FrictionBufferState>(() =>
    getAndEvaluateFrictionBuffer(userEmail)
  );
  const [rankSnapshot, setRankSnapshot] = useState(() => getProsecutorRankForUser(userEmail));
  const [showRankLadder, setShowRankLadder] = useState(false);

  const examDaysLeft = getExamCountdownDays();

  useEffect(() => {
    const refresh = () => {
      setBufferState(getAndEvaluateFrictionBuffer(userEmail));
      setRankSnapshot(getProsecutorRankForUser(userEmail));
    };
    refresh();
    window.addEventListener(FRICTION_BUFFER_UPDATED_EVENT, refresh);
    window.addEventListener(COVERAGE_UPDATED_EVENT, refresh);
    window.addEventListener(BATTLE_TIMER_UPDATED_EVENT, refresh);
    return () => {
      window.removeEventListener(FRICTION_BUFFER_UPDATED_EVENT, refresh);
      window.removeEventListener(COVERAGE_UPDATED_EVENT, refresh);
      window.removeEventListener(BATTLE_TIMER_UPDATED_EVENT, refresh);
    };
  }, [userEmail]);

  const phaseAura = getDBZPhaseAura(rankSnapshot.currentBattleDay);
  const activeRankAura = getRankAuraMetadata(rankSnapshot.rank.tier);
  const todayStr = formatTodayYMD();
  const shouldShowAlert =
    bufferState.alertMode !== 'none' && bufferState.alertDismissedForDate !== todayStr;

  const handleDismissAlert = () => {
    const next = dismissBufferAlertForToday(userEmail);
    setBufferState(next);
  };

  // Segmented 10-cell 2D Ki Energy Bar for 30 Battle Days
  const filledSegments = Math.min(10, Math.round((rankSnapshot.battleDaysDone / 30) * 10));

  return (
    <div className="space-y-2.5">
      {/* SCOUTER HUD DUAL-COUNTER TOP BANNER (3-PHASE AURA + SENZU BUFFER + 4-TIER RANK) */}
      <div className="relative rounded-2xl bg-[#0B0F1A] px-4 py-3 anime-card-phase scouter-scanline-bar overflow-hidden">
        {/* Low-opacity 2D SVG Radial Speed-Lines & Halftone Watermark (pointer-events: none) */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none select-none"
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="scouter-dots" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill={phaseAura.primaryColor} />
            </pattern>
          </defs>
          <rect width="1000" height="120" fill="url(#scouter-dots)" />
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={i}
              x1={i * 75}
              y1={0}
              x2={i * 75 + 48}
              y2={120}
              stroke={phaseAura.primaryColor}
              strokeWidth="1.2"
            />
          ))}
        </svg>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs font-mono-code">
            {/* Scouter Exam Countdown */}
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-950 border-2 border-black shadow-[3px_3px_0px_#000]">
              <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: phaseAura.primaryColor }} />
              <span className="font-black text-white tracking-tight">
                T-{examDaysLeft} Days to 9 Jan 2027 (14:00 IST)
              </span>
            </div>

            {/* 3-Phase DBZ Aura Pill */}
            <div
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-950 border-2 border-black shadow-[3px_3px_0px_#000]"
              title={`${phaseAura.formName} (${phaseAura.dayRange}): ${phaseAura.arcTitle}`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" style={{ color: phaseAura.primaryColor }} />
              <span className="font-black text-[10px] uppercase tracking-wider" style={{ color: phaseAura.primaryColor }}>
                {phaseAura.shortLabel}
              </span>
            </div>

            {/* Battle Days + Segmented 2D Ki-Energy Bar */}
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-950 border-2 border-black shadow-[3px_3px_0px_#000]">
              <Flame className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
              <span className="text-zinc-300">Battle Days:</span>
              <strong className="text-white font-black">{rankSnapshot.battleDaysDone}/30</strong>
              <div className="hidden sm:flex items-center gap-0.5 ml-1" aria-label="Battle Day Ki Energy Progress">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="w-1.5 h-3 border border-black"
                    style={{
                      backgroundColor: idx < filledSegments ? phaseAura.primaryColor : '#1E293B',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* SENZU BUFFER (11 Friction Days) */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 border-black shadow-[3px_3px_0px_#000] ${
                bufferState.bufferRemaining <= 3
                  ? 'bg-[#EF4444]/20 text-red-100'
                  : 'bg-[#22C55E]/15 text-emerald-100'
              }`}
              title="Senzu Buffer: Missing 1 calendar day consumes 1 Senzu instead of resetting your 30-day battle chain"
            >
              <SenzuBeanIcon className="w-4 h-4 shrink-0" />
              <span className="text-zinc-200 font-bold">Senzu Buffer:</span>
              <strong className="text-[#4ADE80] font-black">
                {bufferState.bufferRemaining}/{bufferState.totalBufferDays}
              </strong>
              <span className="hidden xl:inline text-[10px] text-zinc-400">
                (Friction Buffer Remaining)
              </span>
            </div>
          </div>

          {/* 4-Tier Prosecutor Rank Badge with Distinct 2D Aura Ring */}
          <button
            type="button"
            onClick={() => setShowRankLadder(v => !v)}
            className={`px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 flex items-center gap-2 text-xs font-mono-code cursor-pointer transition-transform hover:-translate-y-0.5 ${activeRankAura.auraRingClass}`}
            title="View 4-Tier Prosecutor Rank Ladder (Base / Kaioken / Super Saiyan / Ultra Instinct)"
          >
            <Award className="w-3.5 h-3.5 shrink-0" style={{ color: rankSnapshot.rank.badgeColor }} />
            <span className="font-black text-white">{rankSnapshot.rank.tier}</span>
            <span
              className="text-[10px] font-black px-1.5 py-0.5 rounded bg-zinc-900 border border-black"
              style={{ color: rankSnapshot.rank.badgeColor }}
            >
              {activeRankAura.dbzStageLabel}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable 4-Tier Prosecutor Rank Ladder Strip (2D Manga Panel Cards with Aura Rings) */}
      <AnimatePresence>
        {showRankLadder && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-3.5 rounded-2xl bg-[#0B0F1A] anime-card grid grid-cols-2 lg:grid-cols-4 gap-3">
              {PROSECUTOR_RANK_LADDER.map(milestone => {
                const isCurrent = milestone.tier === rankSnapshot.rank.tier;
                const isCleared = rankSnapshot.currentBattleDay < milestone.minBattleDay;
                const auraMeta = getRankAuraMetadata(milestone.tier);
                return (
                  <div
                    key={milestone.tier}
                    className={`p-3 rounded-xl transition-all ${
                      isCurrent
                        ? `bg-zinc-900 ${auraMeta.auraRingClass}`
                        : isCleared
                        ? 'bg-emerald-950/30 border-2 border-black border-l-4 border-l-[#22C55E] shadow-[3px_3px_0px_#000]'
                        : 'bg-zinc-950 border-2 border-black shadow-[3px_3px_0px_#000] opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-mono-code">
                      <span className="text-zinc-300 font-bold">{milestone.dayRangeLabel}</span>
                      <span
                        className="px-1.5 py-0.5 rounded bg-zinc-950 border border-black font-black"
                        style={{ color: milestone.badgeColor }}
                      >
                        {auraMeta.dbzStageLabel}
                      </span>
                    </div>
                    <div
                      className="text-xs font-black mt-1.5"
                      style={{ color: isCurrent ? milestone.badgeColor : '#FFFFFF' }}
                    >
                      {milestone.tier}
                    </div>
                    <div className="text-[10px] text-zinc-300 mt-0.5 leading-snug">
                      {milestone.tagline}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Psychological Streak Protection Alert (1 Missed Day = Senzu Buffer Absorbed | 2+ Missed Days = Hard Reset) */}
      <AnimatePresence>
        {shouldShowAlert && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`p-4 rounded-xl flex flex-wrap items-center justify-between gap-3 ${
              bufferState.alertMode === 'hard_reset'
                ? 'anime-red-cue text-red-50'
                : 'anime-yellow-cue text-amber-50'
            }`}
          >
            <div className="flex items-start gap-2.5 text-xs leading-relaxed max-w-3xl">
              {bufferState.alertMode === 'hard_reset' ? (
                <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
              ) : (
                <SenzuBeanIcon className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-mono-code font-black uppercase text-[10px] tracking-wider mb-0.5">
                  {bufferState.alertMode === 'hard_reset'
                    ? 'HARD RESET PROTOCOL (2+ DAYS MISSED — BATTLE CHAIN PRESERVED)'
                    : 'SENZU BUFFER CONSUMED (ZERO BATTLE PROGRESS LOST)'}
                </div>
                <p className="font-semibold text-white">
                  {bufferState.alertMode === 'hard_reset'
                    ? "Stop negotiating with guilt. Open today's Room, run the 30-MCQ drill FIRST, and log every miss."
                    : `Buffer absorbed. You have ${bufferState.bufferRemaining} friction days left—do not spiral. Execute today's 165-minute mission and push missed drills to Sunday's Red Trap purge.`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onJumpToDrill && (
                <button
                  type="button"
                  onClick={() => {
                    handleDismissAlert();
                    onJumpToDrill();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#EF4444] hover:bg-red-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer anime-btn-sm"
                >
                  {bufferState.alertMode === 'hard_reset' ? (
                    <>
                      <Swords className="w-3.5 h-3.5" />
                      <span>Run Drill First</span>
                    </>
                  ) : (
                    <>
                      <Compass className="w-3.5 h-3.5" />
                      <span>Execute Today&apos;s Mission</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={handleDismissAlert}
                className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 cursor-pointer anime-btn-sm"
                title="Dismiss notice for today"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StreakProtectionBanner;
