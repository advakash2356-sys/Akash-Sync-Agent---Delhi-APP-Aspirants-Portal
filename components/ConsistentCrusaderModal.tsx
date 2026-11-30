/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Flame, 
  Award, 
  ShieldCheck, 
  Calendar, 
  Sparkles, 
  Zap, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  Star,
  Swords
} from 'lucide-react';
import { CrusaderStreakState } from '../services/aspirantStorage';

interface ConsistentCrusaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  streakData: CrusaderStreakState;
  onStartQuickFire: () => void;
  onStartCombatArena: () => void;
}

export const ConsistentCrusaderModal: React.FC<ConsistentCrusaderModalProps> = ({
  isOpen,
  onClose,
  streakData,
  onStartQuickFire,
  onStartCombatArena
}) => {
  if (!isOpen) return null;

  const tiersList = [
    { name: 'Bronze Crusader', icon: '🛡️', days: '1–2 Days', aura: '#d97706', flair: 'Bronze Aegis Seal', desc: 'Courtroom Novice: First steps into statutory discipline.' },
    { name: 'Silver Crusader', icon: '⚡', days: '3–6 Days', aura: '#38bdf8', flair: 'Silver Thunder Crest', desc: 'Statutory Adept: Reflexive recall of core criminal procedures.' },
    { name: 'Golden Crusader', icon: '🔥', days: '7–13 Days', aura: '#f59e0b', flair: 'Golden Solar Ki Halo', desc: 'Shinobi Master: One full week of unbroken prosecutorial focus.' },
    { name: 'Diamond Crusader', icon: '💎', days: '14–29 Days', aura: '#06b6d4', flair: 'Diamond Jurist Prism', desc: 'Jurist Titan: Fortified mental palace immune to examiner traps.' },
    { name: 'Ultra Instinct Crusader', icon: '👑', days: '30+ Days', aura: '#c084fc', flair: 'Crown of Supreme Justice', desc: 'Supreme Magistrate: Complete cognitive mastery of BNS, BNSS & CrPC.' }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          className="relative w-full max-w-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border border-amber-500/40 rounded-3xl shadow-2xl shadow-amber-500/10 overflow-hidden z-10 flex flex-col max-h-[92vh]"
        >
          {/* Header Banner */}
          <div className="relative p-6 border-b border-slate-800 bg-slate-900/60 overflow-hidden">
            {/* Ambient Background Aura */}
            <div 
              className="absolute -top-12 -right-12 w-44 h-44 rounded-full blur-3xl opacity-30 pointer-events-none"
              style={{ backgroundColor: streakData.auraColor }}
            />

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-3.5">
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-xl ring-2"
                  style={{ 
                    backgroundColor: `${streakData.auraColor}20`,
                    borderColor: streakData.auraColor
                  }}
                >
                  {streakData.badgeIcon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold font-serif-legal text-white">
                      Consistent Crusader Streak
                    </h2>
                    <span 
                      className="text-xs px-2.5 py-0.5 rounded-full font-bold font-mono-code border"
                      style={{ 
                        backgroundColor: `${streakData.auraColor}25`,
                        color: streakData.auraColor,
                        borderColor: `${streakData.auraColor}50`
                      }}
                    >
                      {streakData.badgeTitle}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Consecutive daily combat drill sessions reward you with custom badge flair and prosecutor status.
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Content Scrollable Area */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-200 text-sm">
            {/* 1. Main Streak Highlight Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-slate-900/80 to-slate-900/90 border border-amber-500/30 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 relative">
                  <Flame className="w-8 h-8 animate-pulse text-amber-400 fill-amber-500" />
                  <span className="absolute -bottom-1 -right-1 text-xs px-1.5 py-0.2 bg-amber-500 text-slate-950 font-bold rounded-full font-mono-code">
                    🔥
                  </span>
                </div>
                <div>
                  <div className="text-3xl font-extrabold font-mono-code text-white flex items-center gap-2">
                    <span>{streakData.currentStreak}</span>
                    <span className="text-lg font-bold text-amber-400 font-sans">
                      {streakData.currentStreak === 1 ? 'Day Streak' : 'Days Streak'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                    <span>Longest Record: <strong className="text-white">{streakData.longestStreak} Days</strong></span>
                    <span>•</span>
                    <span>Total Combat Sessions: <strong className="text-white">{streakData.totalSessions}</strong></span>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="text-right">
                {streakData.activeToday ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Streak Active Today!</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-semibold animate-pulse">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>Combat Needed Today</span>
                  </div>
                )}
                <div className="text-[11px] text-slate-400 mt-1">
                  Flair: <span className="font-semibold text-amber-300">{streakData.badgeFlair}</span>
                </div>
              </div>
            </div>

            {/* 2. Past 7-Day Activity Calendar */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  Last 7 Days Combat Log
                </span>
                <span className="text-[11px] text-slate-400 font-mono-code">
                  Practice daily to keep your multiplier burning
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {streakData.last7Days.map((d, i) => (
                  <div 
                    key={d.date}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      d.completed 
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-md shadow-amber-500/5'
                        : 'bg-slate-900/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span className="text-[10px] font-mono-code font-bold uppercase">{d.dayName}</span>
                    <span className="text-base my-1">
                      {d.completed ? '🔥' : '⚪'}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono-code">
                      {d.date.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Next Milestone Banner */}
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Next Crusader Milestone</div>
                  <div className="text-sm font-bold text-white">
                    {streakData.nextMilestone.title} ({streakData.nextMilestone.days} Days)
                  </div>
                  <div className="text-[11px] text-purple-300">
                    Unlocks: {streakData.nextMilestone.reward}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono-code text-slate-400">
                  {Math.max(0, streakData.nextMilestone.days - streakData.currentStreak)} days to unlock
                </span>
              </div>
            </div>

            {/* 4. Full Crusader Tier Flair Ladder */}
            <div>
              <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                Crusader Badge Flair Ladder
              </div>

              <div className="space-y-2">
                {tiersList.map(t => {
                  const isCurrent = streakData.badgeTitle.toLowerCase().includes(t.name.split(' ')[0].toLowerCase());
                  return (
                    <div
                      key={t.name}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                        isCurrent 
                          ? 'bg-slate-800/90 border-amber-400/60 ring-1 ring-amber-400/40' 
                          : 'bg-slate-900/50 border-slate-800/80 opacity-80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{t.icon}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-white">{t.name}</span>
                            <span className="text-[10px] font-mono-code text-amber-400 font-semibold">{t.days}</span>
                            {isCurrent && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 font-bold uppercase font-mono-code">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400">{t.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono-code text-slate-300 font-medium whitespace-nowrap">
                        {t.flair}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Modal Footer Quick Actions */}
          <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Practicing cards or duels immediately logs today's combat session!</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => {
                  onClose();
                  onStartQuickFire();
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-amber-500/20 transition-all"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Statutory Quick-Fire</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onStartCombatArena();
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700 transition-colors"
              >
                <Swords className="w-3.5 h-3.5 text-amber-400" />
                <span>Enter Boss Duel</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
