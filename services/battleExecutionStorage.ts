/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BattleBlockId,
  DailyBattleTimerState,
  FrictionBufferState,
  ProsecutorRankInfo,
} from '../types';
import { getCoverageState, markBattleDayCompleted } from './coverageStorage';
import { addBonusXP, UserXPState } from './dailyMissionStorage';
import { postDayCompleteToGoogleSheet } from './googleSyncService';

const BATTLE_TIMER_KEY_PREFIX = 'akash_sync_v2_battle_timer_';
const FRICTION_BUFFER_KEY_PREFIX = 'akash_sync_v2_friction_buffer_';

export const BATTLE_TIMER_UPDATED_EVENT = 'akash_v2_battle_timer_updated';
export const FRICTION_BUFFER_UPDATED_EVENT = 'akash_v2_friction_buffer_updated';

export interface BattleTimerBlockMeta {
  id: BattleBlockId;
  stageNumber: number;
  label: string;
  shortLabel: string;
  durationMinutes: number;
  colorAccent: string;
}

export const DAILY_BATTLE_BLOCKS: BattleTimerBlockMeta[] = [
  {
    id: 'block1',
    stageNumber: 1,
    label: '55m Concept & Trap Extraction',
    shortLabel: 'Concept & Trap',
    durationMinutes: 55,
    colorAccent: '#EF4444',
  },
  {
    id: 'block2',
    stageNumber: 2,
    label: '25m Mind Palace + Red/Yellow Lock',
    shortLabel: 'Mind Palace',
    durationMinutes: 25,
    colorAccent: '#FACC15',
  },
  {
    id: 'block3',
    stageNumber: 3,
    label: '55m Timed MCQ Drill + Mistake Autopsy',
    shortLabel: 'MCQ & Autopsy',
    durationMinutes: 55,
    colorAccent: '#38BDF8',
  },
  {
    id: 'block4',
    stageNumber: 4,
    label: '20m Interview / Viva Edge',
    shortLabel: 'Viva Edge',
    durationMinutes: 20,
    colorAccent: '#10B981',
  },
];

export interface DBZPhaseAuraInfo {
  phaseKey: 'phase1' | 'phase2' | 'phase3';
  phaseNumber: 1 | 2 | 3;
  formName: 'Base Form' | 'Super Saiyan' | 'Ultra Instinct';
  arcTitle: string;
  dayRange: string;
  primaryColor: string;
  secondaryColor: string;
  shortLabel: string;
}

/**
 * 3-Phase DBZ Psychological Aura Progression across the 30-day arc:
 * - Phase 1 (Days 30-21 | Base Form — "100x Gravity Reconstruction"): Cerulean Ki-Blue (#38BDF8)
 * - Phase 2 (Days 20-9  | Super Saiyan — "Statutory Trap Warfare"): Gold (#FACC15) + Crimson (#EF4444)
 * - Phase 3 (Days 8-1   | Ultra Instinct — "OMR Simulation & Courtroom Ready"): Silver-White (#E2E8F0) + Gold (#FACC15)
 */
export const getDBZPhaseAura = (currentBattleDay: number): DBZPhaseAuraInfo => {
  const clamped = Math.max(1, Math.min(30, currentBattleDay));
  if (clamped >= 21) {
    return {
      phaseKey: 'phase1',
      phaseNumber: 1,
      formName: 'Base Form',
      arcTitle: '100x Gravity Reconstruction',
      dayRange: 'Days 30–21',
      primaryColor: '#38BDF8',
      secondaryColor: '#0284C7',
      shortLabel: 'BASE FORM · 100x GRAVITY',
    };
  }
  if (clamped >= 9) {
    return {
      phaseKey: 'phase2',
      phaseNumber: 2,
      formName: 'Super Saiyan',
      arcTitle: 'Statutory Trap Warfare',
      dayRange: 'Days 20–9',
      primaryColor: '#FACC15',
      secondaryColor: '#EF4444',
      shortLabel: 'SUPER SAIYAN · TRAP WARFARE',
    };
  }
  return {
    phaseKey: 'phase3',
    phaseNumber: 3,
    formName: 'Ultra Instinct',
    arcTitle: 'OMR Simulation & Courtroom Ready',
    dayRange: 'Days 8–1',
    primaryColor: '#E2E8F0',
    secondaryColor: '#FACC15',
    shortLabel: 'ULTRA INSTINCT · COURTROOM READY',
  };
};

export interface RankAuraMetadata {
  auraRingClass: string;
  dbzStageLabel: string;
}

export const getRankAuraMetadata = (tier: ProsecutorRankInfo['tier']): RankAuraMetadata => {
  switch (tier) {
    case 'Rust Breaker':
      return { auraRingClass: 'aura-ring-base', dbzStageLabel: 'Base Ki' };
    case 'Statute Hunter':
      return { auraRingClass: 'aura-ring-kaioken', dbzStageLabel: 'Kaioken' };
    case 'Trap Neutralizer':
      return { auraRingClass: 'aura-ring-ssj', dbzStageLabel: 'Super Saiyan' };
    case 'Courtroom Ready':
      return { auraRingClass: 'aura-ring-ui', dbzStageLabel: 'Ultra Instinct' };
  }
};

export const PROSECUTOR_RANK_LADDER: ProsecutorRankInfo[] = [
  {
    tier: 'Rust Breaker',
    dayRangeLabel: 'Days 30–25',
    minBattleDay: 25,
    maxBattleDay: 30,
    badgeColor: '#38BDF8',
    tagline: 'Base Ki · Legacy-to-New Triage & 100x Gravity Ignition',
  },
  {
    tier: 'Statute Hunter',
    dayRangeLabel: 'Days 24–16',
    minBattleDay: 16,
    maxBattleDay: 24,
    badgeColor: '#EF4444',
    tagline: 'Kaioken · Heavy Statutory Traps & Special Act Sweep',
  },
  {
    tier: 'Trap Neutralizer',
    dayRangeLabel: 'Days 15–6',
    minBattleDay: 6,
    maxBattleDay: 15,
    badgeColor: '#FACC15',
    tagline: 'Super Saiyan · Negative-Marking Shield & Red Trap Purge',
  },
  {
    tier: 'Courtroom Ready',
    dayRangeLabel: 'Days 5–1',
    minBattleDay: 1,
    maxBattleDay: 5,
    badgeColor: '#E2E8F0',
    tagline: 'Ultra Instinct · OMR Simulation & 25% Viva Dominance',
  },
];

const formatDateYMD = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const diffCalendarDays = (fromYMD: string, toYMD: string): number => {
  const a = new Date(`${fromYMD}T00:00:00`);
  const b = new Date(`${toYMD}T00:00:00`);
  if (isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)));
};

/**
 * Maps current active Battle Day (30 down to 1) to the 4-Tier Prosecutor Rank Ladder.
 */
export const getProsecutorRankForBattleDay = (currentBattleDay: number): ProsecutorRankInfo => {
  const clampedDay = Math.max(1, Math.min(30, currentBattleDay));
  if (clampedDay >= 25) return PROSECUTOR_RANK_LADDER[0]; // Rust Breaker (30-25)
  if (clampedDay >= 16) return PROSECUTOR_RANK_LADDER[1]; // Statute Hunter (24-16)
  if (clampedDay >= 6) return PROSECUTOR_RANK_LADDER[2]; // Trap Neutralizer (15-6)
  return PROSECUTOR_RANK_LADDER[3]; // Courtroom Ready (5-1)
};

export const getProsecutorRankForUser = (userEmail?: string): {
  rank: ProsecutorRankInfo;
  currentBattleDay: number;
  battleDaysDone: number;
} => {
  const coverage = getCoverageState(userEmail);
  const battleDaysDone = Math.min(30, coverage.completedBattleDays.length);
  const currentBattleDay = Math.max(1, 30 - battleDaysDone);
  return {
    rank: getProsecutorRankForBattleDay(currentBattleDay),
    currentBattleDay,
    battleDaysDone,
  };
};

// ============================================================================
// PHASE 4: 165-MINUTE 4-BLOCK DAILY BATTLE TIMER STORAGE
// ============================================================================

const getTimerKey = (userEmail?: string): string => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  return `${BATTLE_TIMER_KEY_PREFIX}${cleanEmail}`;
};

export const getDailyBattleTimerState = (userEmail?: string): DailyBattleTimerState => {
  const todayKey = formatDateYMD();
  const { currentBattleDay } = getProsecutorRankForUser(userEmail);

  const fallback: DailyBattleTimerState = {
    dateKey: todayKey,
    completedBlocks: [],
    dailySignedIn: false,
    fullDayBonusAwarded: false,
    battleDayNumber: currentBattleDay,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = localStorage.getItem(getTimerKey(userEmail));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed.dateKey !== todayKey) {
      // Fresh day starts cleanly while preserving prior battle day completion in coverageStorage
      return fallback;
    }
    return {
      dateKey: todayKey,
      completedBlocks: Array.isArray(parsed.completedBlocks) ? parsed.completedBlocks : [],
      dailySignedIn: Boolean(parsed.dailySignedIn),
      fullDayBonusAwarded: Boolean(parsed.fullDayBonusAwarded),
      battleDayNumber: typeof parsed.battleDayNumber === 'number' ? parsed.battleDayNumber : currentBattleDay,
    };
  } catch {
    return fallback;
  }
};

const saveDailyBattleTimerState = (
  userEmail: string | undefined,
  state: DailyBattleTimerState
): DailyBattleTimerState => {
  try {
    localStorage.setItem(getTimerKey(userEmail), JSON.stringify(state));
  } catch (err) {
    console.error('Failed to persist daily battle timer state', err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(BATTLE_TIMER_UPDATED_EVENT, { detail: state }));
  }
  return state;
};

const evaluateFullBattleDayBonus = (
  userEmail: string,
  state: DailyBattleTimerState
): {
  state: DailyBattleTimerState;
  bonusAwardedNow: boolean;
  updatedXPState?: UserXPState;
} => {
  const allFourDone = DAILY_BATTLE_BLOCKS.every(b => state.completedBlocks.includes(b.id));
  if (allFourDone && state.dailySignedIn && !state.fullDayBonusAwarded) {
    const completedState: DailyBattleTimerState = {
      ...state,
      fullDayBonusAwarded: true,
    };
    saveDailyBattleTimerState(userEmail, completedState);
    markBattleDayCompleted(userEmail, completedState.battleDayNumber);
    const updatedXPState = addBonusXP(userEmail, 100);
    // Optional background Google Sheet sync (silent fallback if offline/unconfigured)
    void postDayCompleteToGoogleSheet(userEmail, completedState.battleDayNumber, {
      completedBlocks: 4,
      xpAwarded: 100,
      completedAt: new Date().toISOString(),
    });
    return {
      state: completedState,
      bonusAwardedNow: true,
      updatedXPState,
    };
  }

  saveDailyBattleTimerState(userEmail, state);
  return {
    state,
    bonusAwardedNow: false,
  };
};

export const toggleDailyBattleBlock = (
  userEmail: string,
  blockId: BattleBlockId
): {
  state: DailyBattleTimerState;
  bonusAwardedNow: boolean;
  updatedXPState?: UserXPState;
} => {
  const current = getDailyBattleTimerState(userEmail);
  const exists = current.completedBlocks.includes(blockId);
  const nextBlocks = exists
    ? current.completedBlocks.filter(id => id !== blockId)
    : [...current.completedBlocks, blockId];

  // Checking off any block also registers today's presence for friction buffer protection
  recordTodayPresenceForBuffer(userEmail);

  return evaluateFullBattleDayBonus(userEmail, {
    ...current,
    completedBlocks: nextBlocks,
  });
};

export const toggleDailyBattleSignIn = (
  userEmail: string
): {
  state: DailyBattleTimerState;
  bonusAwardedNow: boolean;
  updatedXPState?: UserXPState;
} => {
  const current = getDailyBattleTimerState(userEmail);
  const nextSignedIn = !current.dailySignedIn;
  if (nextSignedIn) {
    recordTodayPresenceForBuffer(userEmail);
  }
  return evaluateFullBattleDayBonus(userEmail, {
    ...current,
    dailySignedIn: nextSignedIn,
  });
};

// ============================================================================
// PHASE 5: PSYCHOLOGICAL STREAK PROTECTION (30 BATTLE / 11 BUFFER DAYS)
// ============================================================================

const getBufferKey = (userEmail?: string): string => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  return `${FRICTION_BUFFER_KEY_PREFIX}${cleanEmail}`;
};

const saveFrictionBufferState = (
  userEmail: string | undefined,
  state: FrictionBufferState
): FrictionBufferState => {
  try {
    localStorage.setItem(getBufferKey(userEmail), JSON.stringify(state));
  } catch (err) {
    console.error('Failed to persist friction buffer state', err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(FRICTION_BUFFER_UPDATED_EVENT, { detail: state }));
  }
  return state;
};

/**
 * Evaluates calendar gap without EVER resetting Battle Day progress to zero.
 * - 1 missed calendar day -> deducts 1 from 11-day Friction Buffer & shows Buffer Absorbed prompt.
 * - 2+ missed calendar days -> deducts gap from Friction Buffer & shows Hard Reset prompt.
 */
export const getAndEvaluateFrictionBuffer = (userEmail?: string): FrictionBufferState => {
  const todayStr = formatDateYMD();
  const defaultState: FrictionBufferState = {
    schemaVersion: 2,
    totalBufferDays: 11,
    bufferRemaining: 11,
    lastActiveDate: todayStr,
    missedDaysStreak: 0,
    totalMissedCalendarDays: 0,
    alertMode: 'none',
  };

  if (typeof window === 'undefined') return defaultState;

  try {
    const raw = localStorage.getItem(getBufferKey(userEmail));
    if (!raw) {
      return saveFrictionBufferState(userEmail, defaultState);
    }

    const parsed = JSON.parse(raw);
    const prev: FrictionBufferState = {
      schemaVersion: 2,
      totalBufferDays: 11,
      bufferRemaining: typeof parsed.bufferRemaining === 'number' ? Math.max(0, Math.min(11, parsed.bufferRemaining)) : 11,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : todayStr,
      missedDaysStreak: typeof parsed.missedDaysStreak === 'number' ? parsed.missedDaysStreak : 0,
      totalMissedCalendarDays: typeof parsed.totalMissedCalendarDays === 'number' ? parsed.totalMissedCalendarDays : 0,
      alertMode: parsed.alertMode || 'none',
      alertDismissedForDate: parsed.alertDismissedForDate,
    };

    const daysGap = diffCalendarDays(prev.lastActiveDate, todayStr);
    // daysGap === 0 (same day) or 1 (consecutive day) -> zero missed days
    if (daysGap <= 1) {
      if (daysGap === 1) {
        return saveFrictionBufferState(userEmail, {
          ...prev,
          lastActiveDate: todayStr,
          missedDaysStreak: 0,
          alertMode: 'none',
        });
      }
      return prev;
    }

    // Missed calendar days = daysGap - 1 (e.g., last active Monday, now Wednesday => 1 missed day: Tuesday)
    const newlyMissedDays = daysGap - 1;
    const nextBufferRemaining = Math.max(0, prev.bufferRemaining - newlyMissedDays);
    const nextAlertMode: FrictionBufferState['alertMode'] =
      newlyMissedDays >= 2 ? 'hard_reset' : 'buffer_absorbed';

    return saveFrictionBufferState(userEmail, {
      ...prev,
      bufferRemaining: nextBufferRemaining,
      lastActiveDate: todayStr,
      missedDaysStreak: newlyMissedDays,
      totalMissedCalendarDays: prev.totalMissedCalendarDays + newlyMissedDays,
      alertMode: nextAlertMode,
      alertDismissedForDate: undefined,
    });
  } catch {
    return defaultState;
  }
};

export const recordTodayPresenceForBuffer = (userEmail?: string): FrictionBufferState => {
  const current = getAndEvaluateFrictionBuffer(userEmail);
  const todayStr = formatDateYMD();
  if (current.lastActiveDate === todayStr) return current;
  return saveFrictionBufferState(userEmail, {
    ...current,
    lastActiveDate: todayStr,
  });
};

export const dismissBufferAlertForToday = (userEmail?: string): FrictionBufferState => {
  const current = getAndEvaluateFrictionBuffer(userEmail);
  return saveFrictionBufferState(userEmail, {
    ...current,
    alertDismissedForDate: formatDateYMD(),
  });
};

/**
 * Computes exact countdown to UPSC Delhi APP exam date (9 Jan 2027, 14:00 IST).
 */
export const getExamCountdownDays = (): number => {
  const examDateMs = new Date('2027-01-09T14:00:00+05:30').getTime();
  const diffMs = examDateMs - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
};
