/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DayMission, GoogleSyncSettings, MCQItem, RedTrapEntry } from '../types';
import { BATTLE_MCQ_BANK, THIRTY_DAY_BATTLE_PLAN } from './battlePlan30Data';

const SYNC_SETTINGS_KEY_PREFIX = 'akash_sync_v2_google_sync_';
const SYNCED_CACHE_KEY_PREFIX = 'akash_sync_v2_remote_cache_';
export const GOOGLE_SYNC_UPDATED_EVENT = 'akash_v2_google_sync_updated';

const getSettingsKey = (userEmail?: string): string => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  return `${SYNC_SETTINGS_KEY_PREFIX}${cleanEmail}`;
};

const getCacheKey = (userEmail?: string): string => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  return `${SYNCED_CACHE_KEY_PREFIX}${cleanEmail}`;
};

const DEFAULT_SYNC_SETTINGS: GoogleSyncSettings = {
  webAppUrl: '',
  apiKey: '',
  autoSyncTraps: true,
  autoSyncDayComplete: true,
  lastSyncStatus: 'idle',
  lastSyncMessage: 'Local offline mode active (bundled 30-day seed JSON ready).',
};

export const getGoogleSyncSettings = (userEmail?: string): GoogleSyncSettings => {
  if (typeof window === 'undefined') return DEFAULT_SYNC_SETTINGS;
  try {
    const raw = localStorage.getItem(getSettingsKey(userEmail));
    if (!raw) return DEFAULT_SYNC_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      webAppUrl: typeof parsed.webAppUrl === 'string' ? parsed.webAppUrl : '',
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      autoSyncTraps: typeof parsed.autoSyncTraps === 'boolean' ? parsed.autoSyncTraps : true,
      autoSyncDayComplete: typeof parsed.autoSyncDayComplete === 'boolean' ? parsed.autoSyncDayComplete : true,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : undefined,
      lastSyncStatus: parsed.lastSyncStatus || 'idle',
      lastSyncMessage: typeof parsed.lastSyncMessage === 'string' ? parsed.lastSyncMessage : DEFAULT_SYNC_SETTINGS.lastSyncMessage,
    };
  } catch {
    return DEFAULT_SYNC_SETTINGS;
  }
};

export const saveGoogleSyncSettings = (
  userEmail: string | undefined,
  updates: Partial<GoogleSyncSettings>
): GoogleSyncSettings => {
  const current = getGoogleSyncSettings(userEmail);
  const next: GoogleSyncSettings = {
    ...current,
    ...updates,
  };
  try {
    localStorage.setItem(getSettingsKey(userEmail), JSON.stringify(next));
  } catch (err) {
    console.error('Failed to save Google Sync settings', err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GOOGLE_SYNC_UPDATED_EVENT, { detail: next }));
  }
  return next;
};

export interface SyncedMissionCache {
  day: number;
  mission: DayMission | null;
  mcqs: MCQItem[];
  source: 'remote_sheet' | 'bundled_seed';
  syncedAt: string;
}

export const getCachedSyncedMission = (userEmail?: string): SyncedMissionCache | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getCacheKey(userEmail));
    if (!raw) return null;
    return JSON.parse(raw) as SyncedMissionCache;
  } catch {
    return null;
  }
};

/**
 * Fetches GET ?action=mission&day=X from user's Apps Script Web App endpoint
 * into localStorage, falling back silently to bundled seed JSON if offline or unconfigured.
 */
export const syncMissionAndMCQs = async (
  userEmail: string | undefined,
  day: number
): Promise<{
  cache: SyncedMissionCache;
  settings: GoogleSyncSettings;
  usedFallback: boolean;
}> => {
  const settings = getGoogleSyncSettings(userEmail);
  const seedMission = THIRTY_DAY_BATTLE_PLAN.find(m => m.day === day) || THIRTY_DAY_BATTLE_PLAN[0] || null;
  const seedMcqs = BATTLE_MCQ_BANK.filter(q => q.day === day);
  const fallbackMcqs = seedMcqs.length > 0 ? seedMcqs : BATTLE_MCQ_BANK.slice(0, 5);

  const buildFallback = (message: string) => {
    const cache: SyncedMissionCache = {
      day,
      mission: seedMission,
      mcqs: fallbackMcqs,
      source: 'bundled_seed',
      syncedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(getCacheKey(userEmail), JSON.stringify(cache));
    } catch {}
    const updatedSettings = saveGoogleSyncSettings(userEmail, {
      lastSyncedAt: cache.syncedAt,
      lastSyncStatus: 'offline_fallback',
      lastSyncMessage: message,
    });
    return { cache, settings: updatedSettings, usedFallback: true };
  };

  const trimmedUrl = settings.webAppUrl.trim();
  if (!trimmedUrl) {
    return buildFallback(`Loaded Day T-${day} from bundled offline seed JSON (configure Apps Script URL to enable live Sheet sync).`);
  }

  try {
    const url = new URL(trimmedUrl);
    url.searchParams.set('action', 'mission');
    url.searchParams.set('day', String(day));
    if (settings.apiKey.trim()) {
      url.searchParams.set('apiKey', settings.apiKey.trim());
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6500);
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return buildFallback(`Apps Script returned HTTP ${response.status} — silently fell back to bundled Day T-${day} seed JSON.`);
    }

    const data = await response.json();
    const remoteMission: DayMission | null = data?.mission || seedMission;
    const remoteMcqs: MCQItem[] = Array.isArray(data?.mcqs) && data.mcqs.length > 0 ? data.mcqs : fallbackMcqs;

    const cache: SyncedMissionCache = {
      day,
      mission: remoteMission,
      mcqs: remoteMcqs,
      source: 'remote_sheet',
      syncedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(getCacheKey(userEmail), JSON.stringify(cache));
    } catch {}

    const updatedSettings = saveGoogleSyncSettings(userEmail, {
      lastSyncedAt: cache.syncedAt,
      lastSyncStatus: 'synced',
      lastSyncMessage: `Live synced Day T-${day} (${remoteMcqs.length} MCQs) from Google Sheets into localStorage.`,
    });

    return { cache, settings: updatedSettings, usedFallback: false };
  } catch {
    return buildFallback(`Offline or endpoint unreachable — silently loaded bundled Day T-${day} seed JSON into localStorage.`);
  }
};

/**
 * Optional fire-and-forget POST (action: 'log_trap') to Google Sheet Apps Script endpoint.
 * Never throws or blocks offline localStorage flow.
 */
export const postTrapToGoogleSheet = async (
  userEmail: string | undefined,
  trap: RedTrapEntry
): Promise<boolean> => {
  const settings = getGoogleSyncSettings(userEmail);
  const trimmedUrl = settings.webAppUrl.trim();
  if (!trimmedUrl || !settings.autoSyncTraps) return false;

  try {
    await fetch(trimmedUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'log_trap',
        apiKey: settings.apiKey.trim(),
        userEmail: userEmail || 'guest',
        trap: {
          id: trap.id,
          statutoryReference: trap.statutoryReference,
          reason: trap.reason,
          question: trap.question,
          loggedBattleDay: trap.loggedBattleDay,
          retestTargetDay: trap.retestTargetDay,
          loggedAt: trap.loggedAt,
        },
      }),
    });
    return true;
  } catch {
    return false;
  }
};

/**
 * Optional fire-and-forget POST (action: 'complete_day') to Google Sheet Apps Script endpoint.
 * Never throws or blocks offline localStorage flow.
 */
export const postDayCompleteToGoogleSheet = async (
  userEmail: string | undefined,
  dayNumber: number,
  summary: { completedBlocks: number; xpAwarded: number; completedAt: string }
): Promise<boolean> => {
  const settings = getGoogleSyncSettings(userEmail);
  const trimmedUrl = settings.webAppUrl.trim();
  if (!trimmedUrl || !settings.autoSyncDayComplete) return false;

  try {
    await fetch(trimmedUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'complete_day',
        apiKey: settings.apiKey.trim(),
        userEmail: userEmail || 'guest',
        day: dayNumber,
        countdown: `T-${dayNumber}`,
        ...summary,
      }),
    });
    return true;
  } catch {
    return false;
  }
};

/**
 * Generates a pre-filled Gemini Notebook prompt containing today's mission_title
 * and target_provisions for one-click Audio Overview or 1-page T-Minus Recap generation.
 */
export const buildGeminiNotebookPrompt = (params: {
  missionTitle: string;
  targetProvisions: string[];
  countdown?: string;
  yellowRule?: string;
  redTrap?: string;
}): string => {
  const provisionsText = params.targetProvisions.map((p, idx) => `${idx + 1}. ${p}`).join('\n');
  return [
    `UPSC Delhi APP (9 Jan 2027) — Gemini Notebook Rapid Synthesis Request`,
    `Mission Title: ${params.missionTitle}${params.countdown ? ` (${params.countdown})` : ''}`,
    ``,
    `Target Provisions (New BNS/BNSS/BSA + Legacy IPC/CrPC/IEA & Special Acts):`,
    provisionsText,
    params.yellowRule ? `\nCore Rule / Legacy Shift [YELLOW]: ${params.yellowRule}` : '',
    params.redTrap ? `Statutory Trap / Proviso Bar [RED]: ${params.redTrap}` : '',
    ``,
    `Deliverables Needed:`,
    `1) A 10-minute Prosecutor's Audio Overview script contrasting legacy sections against the new statutory triggers, timelines, and sanction gates.`,
    `2) A crisp 1-page T-Minus Recap Sheet formatted into: [YELLOW: Core Rules & Legacy Bridge] | [RED: Exact Provisos, Numerical Deadlines & UPSC Decoys] | [VIVA: 2 Crisp Board Angles with Leading SC Cases].`,
  ]
    .filter(Boolean)
    .join('\n');
};
