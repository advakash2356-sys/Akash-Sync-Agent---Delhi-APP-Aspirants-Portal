/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActId, FifteenActCoverageState } from '../types';
import { FIFTEEN_ACTS_CATALOG, THIRTY_DAY_BATTLE_PLAN, UPSC_DELHI_APP_V2_META } from './battlePlan30Data';
import { UserArcScores } from './aspirantStorage';
import { addBonusXP, UserXPState } from './dailyMissionStorage';

const COVERAGE_KEY_PREFIX = 'akash_sync_v2_coverage_';
export const COVERAGE_UPDATED_EVENT = 'akash_v2_coverage_updated';

const getStorageKey = (userEmail?: string): string => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  return `${COVERAGE_KEY_PREFIX}${cleanEmail}`;
};

const createDefaultCoverageState = (userArcScores?: UserArcScores): FifteenActCoverageState => {
  const hydratedActIds: ActId[] = [];

  // Non-destructive migration: if an aspirant already cleared all linked v1 arcs for an Act,
  // carry that mastery forward into v2.0 defaults without modifying any legacy storage keys.
  if (userArcScores) {
    for (const act of FIFTEEN_ACTS_CATALOG) {
      if (act.linkedArcIds && act.linkedArcIds.length > 0) {
        const allLinkedPassed = act.linkedArcIds.every(arcId => userArcScores[arcId]?.passed);
        if (allLinkedPassed && !hydratedActIds.includes(act.id)) {
          hydratedActIds.push(act.id);
        }
      }
    }
  }

  return {
    schemaVersion: 2,
    completedActIds: hydratedActIds,
    completedBattleDays: [],
    mcqAttemptedIds: [],
    mcqCorrectIds: [],
    lockedMindPalaceRooms: [],
    lastUpdated: new Date().toISOString(),
  };
};

/**
 * Safely reads and migrates v2.0 15-Act coverage state from localStorage.
 * Always preserves legacy v1 localStorage keys untouched.
 */
export const getCoverageState = (
  userEmail?: string,
  userArcScores?: UserArcScores
): FifteenActCoverageState => {
  const key = getStorageKey(userEmail);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const migrated = createDefaultCoverageState(userArcScores);
      localStorage.setItem(key, JSON.stringify(migrated));
      return migrated;
    }

    const parsed = JSON.parse(raw);
    const defaults = createDefaultCoverageState(userArcScores);

    // Clean schema migration with safe defaults for any missing fields
    const normalized: FifteenActCoverageState = {
      schemaVersion: 2,
      completedActIds: Array.isArray(parsed.completedActIds)
        ? parsed.completedActIds
        : defaults.completedActIds,
      completedBattleDays: Array.isArray(parsed.completedBattleDays)
        ? parsed.completedBattleDays
        : defaults.completedBattleDays,
      mcqAttemptedIds: Array.isArray(parsed.mcqAttemptedIds)
        ? parsed.mcqAttemptedIds
        : defaults.mcqAttemptedIds,
      mcqCorrectIds: Array.isArray(parsed.mcqCorrectIds)
        ? parsed.mcqCorrectIds
        : defaults.mcqCorrectIds,
      lockedMindPalaceRooms: Array.isArray(parsed.lockedMindPalaceRooms)
        ? parsed.lockedMindPalaceRooms
        : defaults.lockedMindPalaceRooms,
      lastUpdated: typeof parsed.lastUpdated === 'string'
        ? parsed.lastUpdated
        : new Date().toISOString(),
    };

    return normalized;
  } catch {
    return createDefaultCoverageState(userArcScores);
  }
};

const saveCoverageState = (
  userEmail: string | undefined,
  state: FifteenActCoverageState
): FifteenActCoverageState => {
  const key = getStorageKey(userEmail);
  const nextState: FifteenActCoverageState = {
    ...state,
    schemaVersion: 2,
    lastUpdated: new Date().toISOString(),
  };
  try {
    localStorage.setItem(key, JSON.stringify(nextState));
  } catch (err) {
    console.error('Failed to persist v2 coverage state', err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COVERAGE_UPDATED_EVENT, { detail: nextState }));
  }
  return nextState;
};

export const toggleActCoverage = (
  userEmail: string | undefined,
  actId: ActId,
  userArcScores?: UserArcScores
): FifteenActCoverageState => {
  const current = getCoverageState(userEmail, userArcScores);
  const exists = current.completedActIds.includes(actId);
  const completedActIds = exists
    ? current.completedActIds.filter(id => id !== actId)
    : [...current.completedActIds, actId];

  return saveCoverageState(userEmail, {
    ...current,
    completedActIds,
  });
};

export const lockMindPalaceRoom = (
  userEmail: string,
  roomNumber: number,
  xpReward: number = 25
): {
  state: FifteenActCoverageState;
  newlyLocked: boolean;
  xpAwarded: number;
  updatedXPState?: UserXPState;
} => {
  const current = getCoverageState(userEmail);
  const alreadyLocked = current.lockedMindPalaceRooms.includes(roomNumber);

  if (alreadyLocked) {
    return {
      state: current,
      newlyLocked: false,
      xpAwarded: 0,
    };
  }

  const nextState = saveCoverageState(userEmail, {
    ...current,
    lockedMindPalaceRooms: [...current.lockedMindPalaceRooms, roomNumber].sort((a, b) => a - b),
  });

  const updatedXPState = addBonusXP(userEmail, xpReward);

  return {
    state: nextState,
    newlyLocked: true,
    xpAwarded: xpReward,
    updatedXPState,
  };
};

export const markBattleDayCompleted = (
  userEmail: string | undefined,
  day: number,
  userArcScores?: UserArcScores
): FifteenActCoverageState => {
  const current = getCoverageState(userEmail, userArcScores);
  const completedBattleDays = current.completedBattleDays.includes(day)
    ? current.completedBattleDays
    : [...current.completedBattleDays, day];

  // Auto-mark an Act if every Phase 1/2 primary day targeting it is completed
  const mission = THIRTY_DAY_BATTLE_PLAN.find(m => m.day === day);
  let completedActIds = [...current.completedActIds];
  if (mission) {
    for (const actId of mission.act_ids) {
      const actMeta = FIFTEEN_ACTS_CATALOG.find(a => a.id === actId);
      if (actMeta) {
        const primaryDays = actMeta.targetDays.filter(d => d >= 7);
        const targetCheck = primaryDays.length > 0 ? primaryDays : actMeta.targetDays;
        if (targetCheck.every(d => completedBattleDays.includes(d)) && !completedActIds.includes(actId)) {
          completedActIds.push(actId);
        }
      }
    }
  }

  return saveCoverageState(userEmail, {
    ...current,
    completedBattleDays,
    completedActIds,
  });
};

export interface TierSummaryItem {
  tierNumber: 1 | 2 | 3;
  shortLabel: string;
  fullLabel: string;
  completed: number;
  total: number;
  percent: number;
}

export interface CoverageSummary {
  totalCompleted: number;
  totalActs: number;
  overallPercent: number;
  battleDaysCompleted: number;
  battleDaysTotal: number;
  calendarDaysLeft: number;
  tiers: [TierSummaryItem, TierSummaryItem, TierSummaryItem];
}

export const getCoverageSummary = (state: FifteenActCoverageState): CoverageSummary => {
  const completedSet = new Set<ActId>(state.completedActIds);

  const buildTier = (tierNumber: 1 | 2 | 3, shortLabel: string, fullLabel: string): TierSummaryItem => {
    const acts = FIFTEEN_ACTS_CATALOG.filter(a => a.tierNumber === tierNumber);
    const completed = acts.filter(a => completedSet.has(a.id)).length;
    const total = acts.length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { tierNumber, shortLabel, fullLabel, completed, total, percent };
  };

  const t1 = buildTier(1, 'Tier 1', 'Tier 1: Core Criminal & Evidence');
  const t2 = buildTier(2, 'Tier 2', 'Tier 2: Constitution & Anti-Corruption');
  const t3 = buildTier(3, 'Tier 3', 'Tier 3: Cyber, Corporate & Regulatory');

  const totalCompleted = t1.completed + t2.completed + t3.completed;
  const totalActs = FIFTEEN_ACTS_CATALOG.length;
  const overallPercent = Math.round((totalCompleted / totalActs) * 100);

  // Calendar days remaining to 9 Jan 2027, 2:00 PM IST
  const examTime = new Date(UPSC_DELHI_APP_V2_META.examDateISO).getTime();
  const nowTime = Date.now();
  const diffDays = Math.max(0, Math.ceil((examTime - nowTime) / (1000 * 60 * 60 * 24)));

  return {
    totalCompleted,
    totalActs,
    overallPercent,
    battleDaysCompleted: state.completedBattleDays.length,
    battleDaysTotal: UPSC_DELHI_APP_V2_META.battleDaysCount,
    calendarDaysLeft: diffDays,
    tiers: [t1, t2, t3],
  };
};
