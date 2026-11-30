/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RedTrapEntry, RedTrapReason } from '../types';
import { getCoverageState } from './coverageStorage';
import { addBonusXP } from './dailyMissionStorage';
import { postTrapToGoogleSheet } from './googleSyncService';

const RED_TRAP_VAULT_KEY_PREFIX = 'akash_sync_v2_red_trap_vault_';
export const RED_TRAP_VAULT_UPDATED_EVENT = 'akash_v2_red_trap_updated';

const getStorageKey = (userEmail?: string): string => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  return `${RED_TRAP_VAULT_KEY_PREFIX}${cleanEmail}`;
};

/**
 * Computes current active battle day (30 down to 1) from completedBattleDays
 * in v2.0 coverage storage, defaulting to T-30 if none completed yet.
 */
export const getCurrentBattleDay = (userEmail?: string): number => {
  try {
    const coverage = getCoverageState(userEmail);
    const completedCount = coverage.completedBattleDays.length;
    return Math.max(1, 30 - completedCount);
  } catch {
    return 30;
  }
};

const normalizeEntry = (raw: any): RedTrapEntry | null => {
  if (!raw || typeof raw.id !== 'string' || typeof raw.question !== 'string' || !Array.isArray(raw.options)) {
    return null;
  }
  const loggedAt = typeof raw.loggedAt === 'string' ? raw.loggedAt : new Date().toISOString();
  const loggedBattleDay = typeof raw.loggedBattleDay === 'number' ? raw.loggedBattleDay : 30;
  const retestTargetDay =
    typeof raw.retestTargetDay === 'number'
      ? raw.retestTargetDay
      : Math.max(1, loggedBattleDay - 3);
  const defaultDue = new Date(new Date(loggedAt).getTime() + 3 * 24 * 60 * 60 * 1000).toISOString();

  return {
    id: raw.id,
    question: raw.question,
    options: raw.options,
    correctIndex: typeof raw.correctIndex === 'number' ? raw.correctIndex : 0,
    explanation: typeof raw.explanation === 'string' ? raw.explanation : '',
    statutoryReference: typeof raw.statutoryReference === 'string' ? raw.statutoryReference : 'Criminal Law Statute',
    sourceArcTitle: typeof raw.sourceArcTitle === 'string' ? raw.sourceArcTitle : undefined,
    reason: raw.reason === 'lucky_guess' ? 'lucky_guess' : 'wrong_answer',
    selectedWrongIndex: typeof raw.selectedWrongIndex === 'number' ? raw.selectedWrongIndex : undefined,
    loggedAt,
    loggedBattleDay,
    retestTargetDay,
    retestDueAt: typeof raw.retestDueAt === 'string' ? raw.retestDueAt : defaultDue,
    consecutiveCorrectRecalls: typeof raw.consecutiveCorrectRecalls === 'number' ? raw.consecutiveCorrectRecalls : 0,
    cleared: Boolean(raw.cleared),
    clearedAt: typeof raw.clearedAt === 'string' ? raw.clearedAt : undefined,
    attemptsCount: typeof raw.attemptsCount === 'number' ? raw.attemptsCount : 1,
  };
};

export const getRedTrapVault = (userEmail?: string): RedTrapEntry[] => {
  if (typeof window === 'undefined') return [];
  const key = getStorageKey(userEmail);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeEntry).filter((item): item is RedTrapEntry => item !== null);
  } catch {
    return [];
  }
};

const saveRedTrapVault = (userEmail: string | undefined, entries: RedTrapEntry[]): RedTrapEntry[] => {
  const key = getStorageKey(userEmail);
  try {
    localStorage.setItem(key, JSON.stringify(entries));
  } catch (err) {
    console.error('Failed to persist Red Trap Vault', err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(RED_TRAP_VAULT_UPDATED_EVENT, { detail: entries }));
  }
  return entries;
};

export interface LogRedTrapPayload {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  statutoryReference: string;
  sourceArcTitle?: string;
  reason: RedTrapReason;
  selectedWrongIndex?: number;
}

/**
 * Logs a wrong answer or flagged lucky guess into the Red Trap Vault
 * scheduled for mandatory T-3 battle-day retest (cleared only after 2 consecutive correct recalls).
 */
export const logRedTrap = (userEmail: string | undefined, payload: LogRedTrapPayload): RedTrapEntry[] => {
  const current = getRedTrapVault(userEmail);
  const now = new Date();
  const loggedBattleDay = getCurrentBattleDay(userEmail);
  const retestTargetDay = Math.max(1, loggedBattleDay - 3);
  const retestDueAt = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString();

  const existingIdx = current.findIndex(e => e.id === payload.id);
  const nextEntry: RedTrapEntry = {
    id: payload.id,
    question: payload.question,
    options: payload.options,
    correctIndex: payload.correctIndex,
    explanation: payload.explanation,
    statutoryReference: payload.statutoryReference,
    sourceArcTitle: payload.sourceArcTitle,
    reason: payload.reason,
    selectedWrongIndex: payload.selectedWrongIndex,
    loggedAt: now.toISOString(),
    loggedBattleDay,
    retestTargetDay,
    retestDueAt,
    consecutiveCorrectRecalls: 0,
    cleared: false,
    clearedAt: undefined,
    attemptsCount: existingIdx >= 0 ? current[existingIdx].attemptsCount + 1 : 1,
  };

  let nextList: RedTrapEntry[];
  if (existingIdx >= 0) {
    nextList = [...current];
    nextList[existingIdx] = nextEntry;
  } else {
    nextList = [nextEntry, ...current];
  }

  const saved = saveRedTrapVault(userEmail, nextList);
  void postTrapToGoogleSheet(userEmail, nextEntry);
  return saved;
};

/**
 * Unflags a Lucky Guess entry if the user toggles off "Flag Lucky Guess".
 */
export const removeLuckyGuessFlag = (userEmail: string | undefined, questionId: string): RedTrapEntry[] => {
  const current = getRedTrapVault(userEmail);
  const target = current.find(e => e.id === questionId);
  if (!target || target.reason !== 'lucky_guess') return current;
  const nextList = current.filter(e => e.id !== questionId);
  return saveRedTrapVault(userEmail, nextList);
};

export const isQuestionInRedTrapVault = (userEmail: string | undefined, questionId: string): RedTrapEntry | undefined => {
  return getRedTrapVault(userEmail).find(e => e.id === questionId && !e.cleared);
};

/**
 * Evaluates whether a Red Trap is due for T-3 mandatory retest
 * (either 3 battle days have elapsed OR 72 real hours have passed).
 */
export const isRedTrapDueForRetest = (entry: RedTrapEntry, currentBattleDay: number): boolean => {
  if (entry.cleared) return false;
  const battleDayReached = currentBattleDay <= entry.retestTargetDay;
  const calendarTimeReached = Date.now() >= new Date(entry.retestDueAt).getTime();
  return battleDayReached || calendarTimeReached;
};

/**
 * Records a mandatory retest attempt on a Red Trap entry.
 * Clears the trap ONLY after 2 consecutive correct recalls.
 * Any wrong recall resets streak to 0 and reschedules T-3 Retest.
 */
export const recordRedTrapRetestAttempt = (
  userEmail: string | undefined,
  questionId: string,
  isCorrect: boolean
): {
  entries: RedTrapEntry[];
  clearedNow: boolean;
  newStreak: number;
  xpAwarded: number;
} => {
  const current = getRedTrapVault(userEmail);
  const idx = current.findIndex(e => e.id === questionId);
  if (idx < 0) {
    return { entries: current, clearedNow: false, newStreak: 0, xpAwarded: 0 };
  }

  const target = current[idx];
  const now = new Date();
  const currentBattleDay = getCurrentBattleDay(userEmail);

  let newStreak = 0;
  let clearedNow = false;
  let xpAwarded = 0;
  let updated: RedTrapEntry;

  if (isCorrect) {
    newStreak = target.consecutiveCorrectRecalls + 1;
    clearedNow = newStreak >= 2;
    updated = {
      ...target,
      consecutiveCorrectRecalls: newStreak,
      cleared: clearedNow,
      clearedAt: clearedNow ? now.toISOString() : undefined,
      attemptsCount: target.attemptsCount + 1,
    };
    if (clearedNow && userEmail) {
      xpAwarded = 20;
      addBonusXP(userEmail, xpAwarded);
    }
  } else {
    newStreak = 0;
    clearedNow = false;
    updated = {
      ...target,
      consecutiveCorrectRecalls: 0,
      cleared: false,
      clearedAt: undefined,
      loggedBattleDay: currentBattleDay,
      retestTargetDay: Math.max(1, currentBattleDay - 3),
      retestDueAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      attemptsCount: target.attemptsCount + 1,
    };
  }

  const nextList = [...current];
  nextList[idx] = updated;
  const saved = saveRedTrapVault(userEmail, nextList);

  return {
    entries: saved,
    clearedNow,
    newStreak,
    xpAwarded,
  };
};

export const getRedTrapCounts = (entries: RedTrapEntry[], userEmail?: string) => {
  const currentBattleDay = getCurrentBattleDay(userEmail);
  const active = entries.filter(e => !e.cleared);
  const due = active.filter(e => isRedTrapDueForRetest(e, currentBattleDay));
  const cleared = entries.filter(e => e.cleared);
  return {
    total: entries.length,
    activeCount: active.length,
    dueCount: due.length,
    clearedCount: cleared.length,
    currentBattleDay,
  };
};
