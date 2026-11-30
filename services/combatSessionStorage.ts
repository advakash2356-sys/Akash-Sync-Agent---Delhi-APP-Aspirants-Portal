/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Combat Session Performance History Storage
 * Tracks last 5+ combat sessions for Recharts Performance Trend visualization,
 * highlighting where the user's INT (Legal Precision) and AGI (Exam Speed) grew most.
 */

export interface CombatSessionRecord {
  id: string;
  sessionLabel: string;
  sourceTitle: string;
  timestamp: string;
  accuracy: number; // 0-100
  netScore: number;
  correctCount: number;
  answeredCount: number;
  skippedCount: number;
  avgTimeRemainingSec: number; // Out of 45s-50s budget
  intGain: number; // Intelligence growth delta (precision + difficult hits)
  agiGain: number; // Agility growth delta (fast solves + disciplined skips)
}

export const COMBAT_SESSIONS_UPDATED_EVENT = 'appix_combat_sessions_updated';

function getStorageKey(userEmail?: string): string {
  const safe = (userEmail || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `appix_combat_sessions_v1_${safe}`;
}

/**
 * Calibrated starter baseline sessions so the 5-session Performance Trend
 * immediately renders meaningful progression before new drills append live.
 */
function getSeedSessions(): CombatSessionRecord[] {
  return [
    {
      id: 'seed-s1',
      sessionLabel: 'S1 · BNS',
      sourceTitle: 'Baseline: BNS General Exceptions',
      timestamp: new Date(Date.now() - 4 * 86400000).toISOString(),
      accuracy: 58,
      netScore: 4.17,
      correctCount: 3,
      answeredCount: 5,
      skippedCount: 1,
      avgTimeRemainingSec: 12,
      intGain: 3,
      agiGain: 2,
    },
    {
      id: 'seed-s2',
      sessionLabel: 'S2 · BNSS',
      sourceTitle: 'BNSS Arrest & §187 Remand Sprint',
      timestamp: new Date(Date.now() - 3 * 86400000).toISOString(),
      accuracy: 67,
      netScore: 6.67,
      correctCount: 4,
      answeredCount: 6,
      skippedCount: 1,
      avgTimeRemainingSec: 19,
      intGain: 5,
      agiGain: 6,
    },
    {
      id: 'seed-s3',
      sessionLabel: 'S3 · BSA',
      sourceTitle: 'BSA §63 Electronic Certificate',
      timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
      accuracy: 75,
      netScore: 8.33,
      correctCount: 6,
      answeredCount: 8,
      skippedCount: 0,
      avgTimeRemainingSec: 26,
      intGain: 7,
      agiGain: 9,
    },
    {
      id: 'seed-s4',
      sessionLabel: 'S4 · PoCA',
      sourceTitle: 'PC Act §17A & §19 Sanction Traps',
      timestamp: new Date(Date.now() - 1 * 86400000).toISOString(),
      accuracy: 83,
      netScore: 11.67,
      correctCount: 5,
      answeredCount: 6,
      skippedCount: 2,
      avgTimeRemainingSec: 24,
      intGain: 10,
      agiGain: 7,
    },
    {
      id: 'seed-s5',
      sessionLabel: 'S5 · Trial',
      sourceTitle: 'BNSS §531 Transition & Bail',
      timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
      accuracy: 88,
      netScore: 14.17,
      correctCount: 7,
      answeredCount: 8,
      skippedCount: 1,
      avgTimeRemainingSec: 31,
      intGain: 9,
      agiGain: 11,
    },
  ];
}

export function getCombatSessionHistory(userEmail?: string): CombatSessionRecord[] {
  if (typeof window === 'undefined') return getSeedSessions();
  try {
    const raw = localStorage.getItem(getStorageKey(userEmail));
    if (!raw) {
      const seeded = getSeedSessions();
      localStorage.setItem(getStorageKey(userEmail), JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return getSeedSessions();
    }
    return parsed as CombatSessionRecord[];
  } catch {
    return getSeedSessions();
  }
}

export function getLastFiveCombatSessions(userEmail?: string): CombatSessionRecord[] {
  const all = getCombatSessionHistory(userEmail);
  return all.slice(-5);
}

export function recordCombatSessionResult(
  userEmail: string | undefined,
  params: {
    sourceTitle: string;
    shortTag?: string;
    accuracy: number;
    netScore: number;
    correctCount: number;
    answeredCount: number;
    skippedCount: number;
    avgTimeRemainingSec: number;
  }
): CombatSessionRecord[] {
  const existing = getCombatSessionHistory(userEmail);
  const nextNumber = existing.length + 1;

  // Compute INT growth (driven by legal precision & net accuracy)
  const intGain = Math.max(
    1,
    Math.round((params.accuracy / 10) + params.correctCount * 0.8)
  );
  // Compute AGI growth (driven by average speed surplus + disciplined folds avoiding stalls)
  const agiGain = Math.max(
    1,
    Math.round((params.avgTimeRemainingSec / 4) + params.skippedCount * 1.2 + (params.accuracy >= 75 ? 2 : 0))
  );

  const labelSuffix = params.shortTag || params.sourceTitle.split(/[:•-]/)[0].trim().slice(0, 8);
  const newRecord: CombatSessionRecord = {
    id: `cs-${Date.now()}`,
    sessionLabel: `S${nextNumber} · ${labelSuffix}`,
    sourceTitle: params.sourceTitle,
    timestamp: new Date().toISOString(),
    accuracy: Math.max(0, Math.min(100, Math.round(params.accuracy))),
    netScore: Number(params.netScore.toFixed(2)),
    correctCount: params.correctCount,
    answeredCount: params.answeredCount,
    skippedCount: params.skippedCount,
    avgTimeRemainingSec: Math.max(0, Math.round(params.avgTimeRemainingSec)),
    intGain,
    agiGain,
  };

  const updated = [...existing, newRecord].slice(-20);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getStorageKey(userEmail), JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
    window.dispatchEvent(
      new CustomEvent(COMBAT_SESSIONS_UPDATED_EVENT, { detail: updated })
    );
  }
  return updated;
}
