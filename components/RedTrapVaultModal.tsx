/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  Flag,
  Flame,
  CalendarClock,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  CheckCheck,
} from 'lucide-react';
import { RedTrapEntry } from '../types';
import {
  getRedTrapVault,
  getRedTrapCounts,
  isRedTrapDueForRetest,
  recordRedTrapRetestAttempt,
  RED_TRAP_VAULT_UPDATED_EVENT,
} from '../services/redTrapVaultStorage';
import RedYellowConditioningCues, { deriveConditioningCues } from './RedYellowConditioningCues';
import { animeSoundFX } from '../services/soundFX';

interface RedTrapVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
}

type VaultTab = 'active' | 'due' | 'cleared';

export const RedTrapVaultModal: React.FC<RedTrapVaultModalProps> = ({
  isOpen,
  onClose,
  userEmail,
}) => {
  const [entries, setEntries] = useState<RedTrapEntry[]>(() => getRedTrapVault(userEmail));
  const [activeTab, setActiveTab] = useState<VaultTab>('active');
  const [retestingEntryId, setRetestingEntryId] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [retestResult, setRetestResult] = useState<{
    isCorrect: boolean;
    clearedNow: boolean;
    newStreak: number;
    xpAwarded: number;
  } | null>(null);

  useEffect(() => {
    setEntries(getRedTrapVault(userEmail));
    const handleSync = () => {
      setEntries(getRedTrapVault(userEmail));
    };
    window.addEventListener(RED_TRAP_VAULT_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(RED_TRAP_VAULT_UPDATED_EVENT, handleSync);
  }, [userEmail, isOpen]);

  const counts = useMemo(() => getRedTrapCounts(entries, userEmail), [entries, userEmail]);

  const filteredEntries = useMemo(() => {
    if (activeTab === 'cleared') {
      return entries.filter(e => e.cleared);
    }
    if (activeTab === 'due') {
      return entries.filter(e => isRedTrapDueForRetest(e, counts.currentBattleDay));
    }
    return entries.filter(e => !e.cleared);
  }, [entries, activeTab, counts.currentBattleDay]);

  const activeRetestEntry = useMemo(
    () => entries.find(e => e.id === retestingEntryId) || null,
    [entries, retestingEntryId]
  );

  const startRetest = (entryId: string) => {
    setRetestingEntryId(entryId);
    setSelectedOption(null);
    setRetestResult(null);
  };

  const handleSubmitRetest = () => {
    if (!activeRetestEntry || selectedOption === null || retestResult) return;
    const isCorrect = selectedOption === activeRetestEntry.correctIndex;
    if (isCorrect) {
      animeSoundFX.playMetallicClash();
    } else {
      animeSoundFX.playTrapHitThud();
    }
    const result = recordRedTrapRetestAttempt(userEmail, activeRetestEntry.id, isCorrect);
    setEntries(result.entries);
    setRetestResult({
      isCorrect,
      clearedNow: result.clearedNow,
      newStreak: result.newStreak,
      xpAwarded: result.xpAwarded,
    });
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.18 }}
        className="anime-card-phase w-full max-w-4xl max-h-[88vh] rounded-2xl bg-zinc-950 flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="scouter-scanline-bar px-6 py-4 bg-zinc-900 border-b-2 border-black flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EF4444]/20 border-2 border-black shadow-[3px_3px_0px_#000000] flex items-center justify-center text-[#EF4444]">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base md:text-lg font-black text-white tracking-tight">
                  Red Trap Error Vault
                </h2>
                <span className="anime-red-trap-tag text-[10px] font-mono-code font-black px-2 py-0.5 rounded bg-[#EF4444] text-white border-2 border-black">
                  T-3 MANDATORY RETEST QUEUE
                </span>
              </div>
              <p className="text-xs text-zinc-300 font-mono-code mt-0.5">
                Auto-logged wrong answers &amp; flagged lucky guesses &bull; Cleared only after 2 consecutive correct recalls
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="anime-btn-sm p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white cursor-pointer"
            title="Close Red Trap Vault"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="px-6 py-3 bg-zinc-900/60 border-b border-zinc-800/80 grid grid-cols-3 gap-3">
          <div className="p-2.5 rounded-xl bg-zinc-950 border border-[#EF4444]/30 flex items-center justify-between">
            <span className="text-[11px] font-mono-code text-zinc-400">Active Red Traps</span>
            <span className="text-sm font-black font-mono-code text-[#EF4444]">{counts.activeCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-zinc-950 border border-[#FACC15]/30 flex items-center justify-between">
            <span className="text-[11px] font-mono-code text-zinc-400">Due for T-3 Retest</span>
            <span className="text-sm font-black font-mono-code text-[#FACC15]">{counts.dueCount}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-zinc-950 border border-emerald-500/30 flex items-center justify-between">
            <span className="text-[11px] font-mono-code text-zinc-400">Cleared (2/2 Lock)</span>
            <span className="text-sm font-black font-mono-code text-emerald-400">{counts.clearedCount}</span>
          </div>
        </div>

        {/* Filter Tabs (hidden while actively retesting a card) */}
        {!activeRetestEntry && (
          <div className="px-6 pt-4 pb-3 flex items-center gap-2 border-b-2 border-black bg-zinc-950">
            <button
              type="button"
              onClick={() => setActiveTab('active')}
              className={`anime-btn-sm px-3.5 py-1.5 rounded-lg text-xs font-extrabold font-mono-code cursor-pointer ${
                activeTab === 'active'
                  ? 'bg-[#EF4444] text-white'
                  : 'bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              Active Traps ({counts.activeCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('due')}
              className={`anime-btn-sm px-3.5 py-1.5 rounded-lg text-xs font-extrabold font-mono-code cursor-pointer ${
                activeTab === 'due'
                  ? 'bg-[#FACC15] text-black'
                  : 'bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              T-3 Due Now ({counts.dueCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cleared')}
              className={`anime-btn-sm px-3.5 py-1.5 rounded-lg text-xs font-extrabold font-mono-code cursor-pointer ${
                activeTab === 'cleared'
                  ? 'bg-emerald-500 text-black'
                  : 'bg-zinc-900 text-zinc-300 hover:text-white'
              }`}
            >
              Cleared Mastery ({counts.clearedCount})
            </button>

            <div className="ml-auto text-[11px] font-mono-code text-zinc-400 hidden sm:block">
              Current Battle Clock: <strong className="text-white">T-{counts.currentBattleDay}</strong>
            </div>
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeRetestEntry ? (
            <div className="space-y-4">
              {/* Retest Top Nav */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setRetestingEntryId(null);
                    setSelectedOption(null);
                    setRetestResult(null);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-mono-code text-zinc-300 hover:text-white cursor-pointer"
                >
                  &larr; Back to Red Trap Queue
                </button>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] font-bold">
                    T-3 Retest Target: T-{activeRetestEntry.retestTargetDay}
                  </span>
                  <span className="text-[11px] font-mono-code px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-[#FACC15] font-bold">
                    Consecutive Recall Lock: {activeRetestEntry.consecutiveCorrectRecalls} / 2
                  </span>
                </div>
              </div>

              {/* Question Prompt */}
              <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-code">
                  <span className="text-[#FACC15] font-bold">{activeRetestEntry.statutoryReference}</span>
                  <span className="text-zinc-500">
                    {activeRetestEntry.reason === 'lucky_guess' ? 'Flagged Lucky Guess' : 'Missed Statutory Trap'}
                  </span>
                </div>
                <p className="text-sm md:text-base font-semibold text-white leading-relaxed">
                  {activeRetestEntry.question}
                </p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeRetestEntry.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrectOpt = idx === activeRetestEntry.correctIndex;

                  let style =
                    'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-900';
                  if (retestResult) {
                    if (isCorrectOpt) {
                      style = 'bg-emerald-950/60 border-emerald-500 text-emerald-100 font-bold';
                    } else if (isSelected && !isCorrectOpt) {
                      style = 'bg-red-950/60 border-[#EF4444] text-red-100';
                    }
                  } else if (isSelected) {
                    style = 'bg-[#FACC15]/15 border-[#FACC15] text-white font-semibold';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(retestResult)}
                      onClick={() => setSelectedOption(idx)}
                      className={`p-3.5 rounded-2xl border text-left text-xs transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="font-mono-code font-bold text-zinc-400 text-xs shrink-0 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-relaxed pt-0.5">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Submit Retest Button */}
              {!retestResult && (
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={handleSubmitRetest}
                    className="anime-btn px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                  >
                    <span>Verify Statutory Recall</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Retest Result Banner & Red/Yellow Conditioning Autopsy */}
              <AnimatePresence>
                {retestResult && (() => {
                  const cues = deriveConditioningCues(
                    activeRetestEntry.explanation,
                    activeRetestEntry.statutoryReference
                  );
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                    >
                      <div
                        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                          retestResult.isCorrect
                            ? 'bg-[#FACC15]/10 border-[#FACC15]/50 text-[#FEF08A]'
                            : 'bg-[#EF4444]/15 border-[#EF4444]/60 text-red-100'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 text-xs">
                          {retestResult.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1">
                            <p className="font-bold">
                              {retestResult.isCorrect
                                ? retestResult.clearedNow
                                  ? 'TRAP CLEARED (2/2 CONSECUTIVE RECALLS)! LOCKED [YELLOW]. Exact statutory trigger spotted.'
                                  : 'LOCKED [YELLOW] (1/2 RECALLS). Exact statutory trigger spotted. One more consecutive recall clears this Red Trap.'
                                : 'TRAP HIT [RED] (-0.833). Consecutive streak reset to 0/2 and rescheduled for T-3 retest.'}
                            </p>
                            {retestResult.xpAwarded > 0 && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono-code font-bold text-emerald-300">
                                <Sparkles className="w-3 h-3" /> +{retestResult.xpAwarded} Mastery XP Awarded
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (retestResult.clearedNow) {
                              setRetestingEntryId(null);
                              setSelectedOption(null);
                              setRetestResult(null);
                            } else {
                              setSelectedOption(null);
                              setRetestResult(null);
                            }
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{retestResult.clearedNow ? 'Return to Vault' : 'Recall Again (Lock 2/2)'}</span>
                        </button>
                      </div>

                      <RedYellowConditioningCues
                        yellowRule={cues.yellowRule}
                        redTrap={cues.redTrap}
                        legacyBridge={cues.legacyBridge}
                        compact
                      />
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-3 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30">
              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 mx-auto flex items-center justify-center text-zinc-500">
                {activeTab === 'cleared' ? <CheckCheck className="w-6 h-6 text-emerald-400" /> : <Flame className="w-6 h-6 text-[#EF4444]" />}
              </div>
              <div className="text-sm font-bold text-white">
                {activeTab === 'active'
                  ? 'Zero Active Red Traps Logged'
                  : activeTab === 'due'
                  ? 'No Traps Currently Due for T-3 Retest'
                  : 'No Traps Cleared Yet'}
              </div>
              <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                {activeTab === 'active'
                  ? 'Every wrong MCQ answer (-0.833) is automatically logged here, and you can also click "Flag Lucky Guess" on any correct answer to enforce a mandatory T-3 retest.'
                  : activeTab === 'due'
                  ? 'Active traps automatically unlock for mandatory retesting 3 battle days after logging (or practice any active trap early from the Active Traps tab).'
                  : 'Score 2 consecutive correct recalls on any logged Red Trap to permanently clear it into Mastery.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map(entry => {
                const isDue = isRedTrapDueForRetest(entry, counts.currentBattleDay);
                return (
                  <div
                    key={entry.id}
                    className={`anime-card p-4 rounded-xl space-y-3 ${
                      entry.cleared
                        ? 'bg-emerald-950/20 border-l-4 border-l-emerald-500'
                        : isDue
                        ? 'bg-[#EF4444]/10 border-l-4 border-l-[#EF4444]'
                        : 'bg-zinc-900 border-l-4 border-l-zinc-700'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-mono-code font-black px-2 py-0.5 rounded border-2 border-black flex items-center gap-1 ${
                            entry.reason === 'lucky_guess'
                              ? 'bg-[#FACC15] text-black'
                              : 'anime-red-trap-tag bg-[#EF4444] text-white'
                          }`}
                        >
                          {entry.reason === 'lucky_guess' ? (
                            <>
                              <Flag className="w-3 h-3" /> LUCKY GUESS FLAGGED
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="w-3 h-3" /> TRAP HIT (-0.833)
                            </>
                          )}
                        </span>

                        <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-zinc-950 border border-zinc-700 text-zinc-200">
                          {entry.statutoryReference}
                        </span>

                        {!entry.cleared && (
                          <span
                            className={`text-[10px] font-mono-code font-bold px-2 py-0.5 rounded border flex items-center gap-1 ${
                              isDue
                                ? 'bg-[#FACC15]/20 border-[#FACC15] text-[#FACC15]'
                                : 'bg-zinc-950 border-zinc-700 text-zinc-300'
                            }`}
                          >
                            <CalendarClock className="w-3 h-3" />
                            {isDue ? `T-3 RETEST DUE (T-${entry.retestTargetDay})` : `T-3 Retest: Day T-${entry.retestTargetDay}`}
                          </span>
                        )}
                      </div>

                      {/* 2-Consecutive Recall Lock Indicator */}
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1" title="Requires 2 consecutive correct recalls to clear">
                          {[0, 1].map(step => {
                            const locked = entry.cleared || entry.consecutiveCorrectRecalls > step;
                            return (
                              <span
                                key={step}
                                className={`w-5 h-5 rounded border-2 border-black text-[10px] font-mono-code font-black flex items-center justify-center ${
                                  locked
                                    ? 'bg-emerald-500 text-black'
                                    : 'bg-zinc-950 text-zinc-400'
                                }`}
                              >
                                {locked ? '✓' : step + 1}
                              </span>
                            );
                          })}
                        </div>

                        {!entry.cleared ? (
                          <button
                            type="button"
                            onClick={() => startRetest(entry.id)}
                            className="anime-btn-sm px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black cursor-pointer flex items-center gap-1"
                          >
                            <span>{isDue ? 'Mandatory Retest' : 'Retest Now'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <span className="text-[11px] font-mono-code font-black text-emerald-300 px-2.5 py-1 rounded-lg bg-emerald-950 border-2 border-emerald-500">
                            CLEARED (2/2)
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs md:text-sm font-semibold text-white leading-relaxed">
                      {entry.question}
                    </p>

                    {entry.sourceArcTitle && (
                      <div className="text-[10px] font-mono-code text-zinc-500">
                        Source Module: {entry.sourceArcTitle} &bull; Logged T-{entry.loggedBattleDay} &bull; Attempts: {entry.attemptsCount}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default RedTrapVaultModal;
