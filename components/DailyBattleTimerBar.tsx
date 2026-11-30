/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Sparkles,
  UserCheck,
  Award,
} from 'lucide-react';
import { BattleBlockId, DailyBattleTimerState } from '../types';
import {
  DAILY_BATTLE_BLOCKS,
  getDailyBattleTimerState,
  toggleDailyBattleBlock,
  toggleDailyBattleSignIn,
  BATTLE_TIMER_UPDATED_EVENT,
} from '../services/battleExecutionStorage';
import { UserXPState } from '../services/dailyMissionStorage';
import { animeSoundFX } from '../services/soundFX';

interface DailyBattleTimerBarProps {
  userEmail: string;
  onXPUpdated: (newState: UserXPState) => void;
}

export const DailyBattleTimerBar: React.FC<DailyBattleTimerBarProps> = ({
  userEmail,
  onXPUpdated,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [timerState, setTimerState] = useState<DailyBattleTimerState>(() =>
    getDailyBattleTimerState(userEmail)
  );
  const [activeBlockIndex, setActiveBlockIndex] = useState<number>(() => {
    const initial = getDailyBattleTimerState(userEmail);
    const firstIncomplete = DAILY_BATTLE_BLOCKS.findIndex(
      b => !initial.completedBlocks.includes(b.id)
    );
    return firstIncomplete >= 0 ? firstIncomplete : 0;
  });

  const activeBlock = DAILY_BATTLE_BLOCKS[activeBlockIndex] || DAILY_BATTLE_BLOCKS[0];
  const [secondsLeft, setSecondsLeft] = useState<number>(activeBlock.durationMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [bonusToast, setBonusToast] = useState<string | null>(null);

  useEffect(() => {
    setTimerState(getDailyBattleTimerState(userEmail));
    const handleSync = () => setTimerState(getDailyBattleTimerState(userEmail));
    window.addEventListener(BATTLE_TIMER_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(BATTLE_TIMER_UPDATED_EVENT, handleSync);
  }, [userEmail]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          // Auto-check off the completed block when its countdown hits 0
          const current = getDailyBattleTimerState(userEmail);
          if (!current.completedBlocks.includes(activeBlock.id)) {
            const res = toggleDailyBattleBlock(userEmail, activeBlock.id);
            setTimerState(res.state);
            if (res.bonusAwardedNow && res.updatedXPState) {
              animeSoundFX.playBattleDayChime();
              onXPUpdated(res.updatedXPState);
              setBonusToast('Full Battle Day Complete (+100 XP) credited!');
              setTimeout(() => setBonusToast(null), 5000);
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, activeBlock.id, userEmail, onXPUpdated]);

  const handleSelectBlock = (idx: number) => {
    setIsRunning(false);
    setActiveBlockIndex(idx);
    setSecondsLeft(DAILY_BATTLE_BLOCKS[idx].durationMinutes * 60);
  };

  const handleToggleBlockCheck = (blockId: BattleBlockId) => {
    const res = toggleDailyBattleBlock(userEmail, blockId);
    setTimerState(res.state);
    if (res.bonusAwardedNow && res.updatedXPState) {
      animeSoundFX.playBattleDayChime();
      onXPUpdated(res.updatedXPState);
      setBonusToast('Full Battle Day Complete (+100 XP) credited!');
      setTimeout(() => setBonusToast(null), 5000);
    }
  };

  const handleToggleSignIn = () => {
    const res = toggleDailyBattleSignIn(userEmail);
    setTimerState(res.state);
    if (res.bonusAwardedNow && res.updatedXPState) {
      animeSoundFX.playBattleDayChime();
      onXPUpdated(res.updatedXPState);
      setBonusToast('Full Battle Day Complete (+100 XP) credited!');
      setTimeout(() => setBonusToast(null), 5000);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const completedCount = timerState.completedBlocks.length;

  return (
    <div className="mb-4 rounded-2xl bg-zinc-950/90 border border-zinc-800/90 overflow-hidden transition-all">
      {/* Compact Collapsible Summary Bar */}
      <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => setExpanded(prev => !prev)}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <span
            className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
              isRunning
                ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
                : 'bg-zinc-900 border-zinc-700 text-[#FACC15]'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
          </span>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-white font-mono-code tracking-tight">
                165m Daily Battle Timer
              </span>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300">
                {completedCount}/4 Blocks
              </span>
              {timerState.fullDayBonusAwarded ? (
                <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 flex items-center gap-1">
                  <Award className="w-3 h-3" /> Full Battle Day Complete (+100 XP)
                </span>
              ) : (
                <span className="text-[10px] font-mono-code text-[#FACC15]">
                  4 Blocks + Sign-in = +100 XP
                </span>
              )}
            </div>
            <div className="text-[10px] font-mono-code text-zinc-400 mt-0.5">
              Active Stage {activeBlock.stageNumber}: <span className="text-zinc-200">{activeBlock.label}</span>
            </div>
          </div>
        </button>

        {/* Quick Mini Clock & Expand Toggle */}
        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 font-mono-code text-xs font-black text-white">
            {formattedClock}
          </div>

          <button
            type="button"
            onClick={() => setIsRunning(r => !r)}
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold font-mono-code flex items-center gap-1 cursor-pointer transition-colors ${
              isRunning
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-red-600 hover:bg-red-500 border-red-500 text-white'
            }`}
          >
            {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isRunning ? 'Pause' : 'Start'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(activeBlock.durationMinutes * 60);
            }}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
            title="Reset current block timer"
          >
            <RotateCcw className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
            title={expanded ? 'Collapse 4-block execution bar' : 'Expand 4-block execution bar'}
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expanded 4 Sequential Blocks + Daily Sign-In Bonus Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-zinc-800/80 overflow-hidden"
          >
            <div className="p-3.5 space-y-3 bg-zinc-950/60">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {DAILY_BATTLE_BLOCKS.map((block, idx) => {
                  const isDone = timerState.completedBlocks.includes(block.id);
                  const isSelected = idx === activeBlockIndex;
                  return (
                    <div
                      key={block.id}
                      onClick={() => handleSelectBlock(idx)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'bg-zinc-900 border-red-500/60 shadow-md'
                          : isDone
                          ? 'bg-emerald-950/20 border-emerald-500/35'
                          : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-mono-code font-bold uppercase text-zinc-400">
                          Block {block.stageNumber}
                        </span>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            handleToggleBlockCheck(block.id);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isDone ? 'text-emerald-400' : 'text-zinc-500 hover:text-white'
                          }`}
                          title={isDone ? 'Uncheck block' : 'Check off block as completed'}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <div className="text-xs font-bold text-white leading-snug">
                        {block.label}
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono-code">
                        <span style={{ color: block.colorAccent }}>{block.durationMinutes} min</span>
                        <span className={isSelected ? 'text-red-400 font-bold' : 'text-zinc-500'}>
                          {isSelected ? 'ACTIVE' : isDone ? 'DONE' : 'LOAD'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Daily Sign-In & Full Battle Day Complete (+100 XP) Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-zinc-800/80">
                <button
                  type="button"
                  onClick={handleToggleSignIn}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold font-mono-code flex items-center gap-1.5 cursor-pointer transition-all ${
                    timerState.dailySignedIn
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-300'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>
                    {timerState.dailySignedIn ? 'Daily Sign-In Checked ✓' : 'Check Off Daily Sign-In'}
                  </span>
                </button>

                <div className="text-[11px] font-mono-code text-zinc-400">
                  {timerState.fullDayBonusAwarded ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Full Battle Day Complete (+100 XP) Sealed for T-{timerState.battleDayNumber}
                    </span>
                  ) : (
                    <span>
                      Complete all 4 blocks + Daily Sign-In to unlock{' '}
                      <strong className="text-[#FACC15]">Full Battle Day Complete (+100 XP)</strong>
                    </span>
                  )}
                </div>
              </div>

              {bonusToast && (
                <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs font-bold font-mono-code flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>{bonusToast}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DailyBattleTimerBar;
