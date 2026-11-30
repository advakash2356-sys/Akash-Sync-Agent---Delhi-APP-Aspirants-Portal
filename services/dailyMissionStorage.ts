/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DailyMissionConcept, DAILY_MISSION_CONCEPTS, getDailyMissionForDate } from './dailyMissionData';
import { getUserArcProgress } from './aspirantStorage';

const DAILY_MISSION_KEY_PREFIX = 'akash_sync_daily_missions_';
const USER_XP_KEY_PREFIX = 'akash_sync_user_xp_';

export interface DailyMissionRecord {
  missionId: string;
  conceptTitle: string;
  statute: string;
  section: string;
  dateCompleted: string; // YYYY-MM-DD
  timestamp: string;
  xpEarned: number;
}

export interface UserXPState {
  totalXP: number;
  level: number;
  levelTitle: string;
  nextLevelXP: number;
  currentLevelXP: number;
  progressPercent: number;
  dailyMissionsCompletedCount: number;
  completedToday: boolean;
  todayMission: DailyMissionConcept;
  todayCompletedRecord?: DailyMissionRecord;
  history: DailyMissionRecord[];
}

const formatDateYMD = (d: Date = new Date()): string => {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const getLevelTitleForXP = (xp: number): { level: number; title: string; nextLevelXP: number; currentLevelFloor: number } => {
  if (xp >= 15000) return { level: 6, title: 'Supreme Ultra Jurist', nextLevelXP: 25000, currentLevelFloor: 15000 };
  if (xp >= 8000) return { level: 5, title: 'Super Saiyan God Advocate', nextLevelXP: 15000, currentLevelFloor: 8000 };
  if (xp >= 4000) return { level: 4, title: 'Special Jonin Prosecutor', nextLevelXP: 8000, currentLevelFloor: 4000 };
  if (xp >= 2000) return { level: 3, title: 'Chunin Senior Pleader', nextLevelXP: 4000, currentLevelFloor: 2000 };
  if (xp >= 750) return { level: 2, title: 'Genin Bar Scholar', nextLevelXP: 2000, currentLevelFloor: 750 };
  return { level: 1, title: 'Academy Novice Jurist', nextLevelXP: 750, currentLevelFloor: 0 };
};

export const getUserXPState = (userEmail?: string, dateOffset: number = 0): UserXPState => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  const todayStr = formatDateYMD(new Date());

  // 1. Load Daily Missions History
  let history: DailyMissionRecord[] = [];
  try {
    const raw = localStorage.getItem(`${DAILY_MISSION_KEY_PREFIX}${cleanEmail}`);
    if (raw) history = JSON.parse(raw);
  } catch {}

  const todayCompletedRecord = history.find(r => r.dateCompleted === todayStr);
  const completedToday = Boolean(todayCompletedRecord);

  // 2. Base XP from completed curriculum levels
  const arcScores = getUserArcProgress(cleanEmail);
  let levelXP = 0;
  Object.values(arcScores).forEach(arc => {
    if (arc.passed) {
      levelXP += 500; // Base completion
      if (arc.scorePercent >= 90) levelXP += 250; // High distinction
      else if (arc.scorePercent >= 80) levelXP += 100;
    }
  });

  // 3. Missions XP
  const missionsXP = history.reduce((sum, h) => sum + (h.xpEarned || 250), 0);

  // 4. Stored custom bonus XP (from QuickFire or bonus drills)
  let bonusXP = 0;
  try {
    const rawBonus = localStorage.getItem(`${USER_XP_KEY_PREFIX}${cleanEmail}`);
    if (rawBonus) bonusXP = Number(rawBonus) || 0;
  } catch {}

  const totalXP = levelXP + missionsXP + bonusXP;
  const levelInfo = getLevelTitleForXP(totalXP);
  const span = Math.max(1, levelInfo.nextLevelXP - levelInfo.currentLevelFloor);
  const progressPercent = Math.min(100, Math.round(((totalXP - levelInfo.currentLevelFloor) / span) * 100));

  const todayMission = getDailyMissionForDate(todayStr, dateOffset);

  return {
    totalXP,
    level: levelInfo.level,
    levelTitle: levelInfo.title,
    nextLevelXP: levelInfo.nextLevelXP,
    currentLevelXP: totalXP - levelInfo.currentLevelFloor,
    progressPercent,
    dailyMissionsCompletedCount: history.length,
    completedToday,
    todayMission,
    todayCompletedRecord,
    history
  };
};

export const markDailyMissionAsStudied = (
  userEmail: string,
  mission: DailyMissionConcept
): { success: boolean; xpEarned: number; updatedState: UserXPState; alreadyCompleted: boolean } => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  const todayStr = formatDateYMD(new Date());
  const now = new Date();
  const timestamp = `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;

  let history: DailyMissionRecord[] = [];
  try {
    const raw = localStorage.getItem(`${DAILY_MISSION_KEY_PREFIX}${cleanEmail}`);
    if (raw) history = JSON.parse(raw);
  } catch {}

  const existingToday = history.find(r => r.dateCompleted === todayStr);
  if (existingToday) {
    return {
      success: true,
      xpEarned: 0,
      updatedState: getUserXPState(cleanEmail),
      alreadyCompleted: true
    };
  }

  const newRecord: DailyMissionRecord = {
    missionId: mission.id,
    conceptTitle: mission.title,
    statute: mission.statute,
    section: mission.section,
    dateCompleted: todayStr,
    timestamp,
    xpEarned: mission.xpReward || 250
  };

  const updatedHistory = [newRecord, ...history];
  try {
    localStorage.setItem(`${DAILY_MISSION_KEY_PREFIX}${cleanEmail}`, JSON.stringify(updatedHistory));
  } catch {}

  const updatedState = getUserXPState(cleanEmail);

  // Dispatch custom event for real-time reactive sync across all open tabs/components
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('akash_xp_updated', { detail: updatedState }));
  }

  return {
    success: true,
    xpEarned: newRecord.xpEarned,
    updatedState,
    alreadyCompleted: false
  };
};

export const addBonusXP = (userEmail: string, amount: number): UserXPState => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  let currentBonus = 0;
  try {
    const raw = localStorage.getItem(`${USER_XP_KEY_PREFIX}${cleanEmail}`);
    if (raw) currentBonus = Number(raw) || 0;
  } catch {}

  const newBonus = currentBonus + amount;
  try {
    localStorage.setItem(`${USER_XP_KEY_PREFIX}${cleanEmail}`, String(newBonus));
  } catch {}

  const state = getUserXPState(cleanEmail);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('akash_xp_updated', { detail: state }));
  }
  return state;
};

// ==========================================
// POMODORO DEEP FOCUS STATS & XP INTEGRATION
// ==========================================

const FOCUS_STORAGE_KEY_PREFIX = 'akash_sync_focus_blocks_';

export interface FocusSessionStats {
  totalBlocksCompleted: number;
  totalFocusMinutes: number;
  totalFocusXPEarned: number;
  todayBlocksCompleted: number;
  lastSessionTimestamp?: string;
}

export const getFocusSessionStats = (userEmail?: string): FocusSessionStats => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  const todayStr = formatDateYMD(new Date());

  try {
    const raw = localStorage.getItem(`${FOCUS_STORAGE_KEY_PREFIX}${cleanEmail}`);
    if (raw) {
      const data = JSON.parse(raw);
      const todayCount = (data.dailyRecords && data.dailyRecords[todayStr]) || 0;
      return {
        totalBlocksCompleted: data.totalBlocksCompleted || 0,
        totalFocusMinutes: data.totalFocusMinutes || 0,
        totalFocusXPEarned: data.totalFocusXPEarned || 0,
        todayBlocksCompleted: todayCount,
        lastSessionTimestamp: data.lastSessionTimestamp
      };
    }
  } catch {}

  return {
    totalBlocksCompleted: 0,
    totalFocusMinutes: 0,
    totalFocusXPEarned: 0,
    todayBlocksCompleted: 0
  };
};

export const recordCompletedFocusBlock = (
  userEmail: string,
  durationMinutes: number = 25,
  focusXPReward: number = 150
): { stats: FocusSessionStats; updatedState: UserXPState } => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  const todayStr = formatDateYMD(new Date());
  const now = new Date();
  const timestamp = `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;

  let data: any = {
    totalBlocksCompleted: 0,
    totalFocusMinutes: 0,
    totalFocusXPEarned: 0,
    dailyRecords: {}
  };

  try {
    const raw = localStorage.getItem(`${FOCUS_STORAGE_KEY_PREFIX}${cleanEmail}`);
    if (raw) data = JSON.parse(raw);
  } catch {}

  data.totalBlocksCompleted = (data.totalBlocksCompleted || 0) + 1;
  data.totalFocusMinutes = (data.totalFocusMinutes || 0) + durationMinutes;
  data.totalFocusXPEarned = (data.totalFocusXPEarned || 0) + focusXPReward;
  data.lastSessionTimestamp = timestamp;

  if (!data.dailyRecords) data.dailyRecords = {};
  data.dailyRecords[todayStr] = (data.dailyRecords[todayStr] || 0) + 1;

  try {
    localStorage.setItem(`${FOCUS_STORAGE_KEY_PREFIX}${cleanEmail}`, JSON.stringify(data));
  } catch {}

  // Credit Focus XP to user's total XP pool
  const updatedState = addBonusXP(cleanEmail, focusXPReward);

  const stats: FocusSessionStats = {
    totalBlocksCompleted: data.totalBlocksCompleted,
    totalFocusMinutes: data.totalFocusMinutes,
    totalFocusXPEarned: data.totalFocusXPEarned,
    todayBlocksCompleted: data.dailyRecords[todayStr],
    lastSessionTimestamp: timestamp
  };

  return { stats, updatedState };
};

