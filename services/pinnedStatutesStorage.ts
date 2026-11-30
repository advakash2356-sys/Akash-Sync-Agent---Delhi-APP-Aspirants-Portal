/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pinned Statutory Arsenal Storage
 * Persists user-starred BNS/BNSS/BSA/Special Act provisions from the Statute Matrix
 * for instant sidebar recall.
 */

import { WHIS_STATUTORY_NUMBER_MATRIX } from './arcCurriculumData';
import { WhisMatrixItem } from '../types';

export const PINNED_STATUTES_UPDATED_EVENT = 'appix_pinned_statutes_updated';

// High-yield default BNS/BNSS starter pins so the Arsenal sidebar is immediately actionable
const DEFAULT_PINNED_IDS = ['mat-4', 'mat-6', 'mat-16'];

function getStorageKey(userEmail?: string): string {
  const safe = (userEmail || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `appix_pinned_statutes_v1_${safe}`;
}

export function getPinnedStatuteIds(userEmail?: string): string[] {
  if (typeof window === 'undefined') return DEFAULT_PINNED_IDS;
  try {
    const raw = localStorage.getItem(getStorageKey(userEmail));
    if (!raw) {
      localStorage.setItem(getStorageKey(userEmail), JSON.stringify(DEFAULT_PINNED_IDS));
      return [...DEFAULT_PINNED_IDS];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_PINNED_IDS];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [...DEFAULT_PINNED_IDS];
  }
}

export function togglePinnedStatute(
  userEmail: string | undefined,
  statuteId: string
): { ids: string[]; pinned: boolean } {
  const current = getPinnedStatuteIds(userEmail);
  const exists = current.includes(statuteId);
  const next = exists
    ? current.filter((id) => id !== statuteId)
    : [statuteId, ...current];

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(getStorageKey(userEmail), JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    window.dispatchEvent(
      new CustomEvent(PINNED_STATUTES_UPDATED_EVENT, { detail: { ids: next } })
    );
  }
  return { ids: next, pinned: !exists };
}

export function getPinnedStatuteItems(userEmail?: string): WhisMatrixItem[] {
  const ids = getPinnedStatuteIds(userEmail);
  const byId = new Map(WHIS_STATUTORY_NUMBER_MATRIX.map((item) => [item.id, item]));
  return ids
    .map((id) => byId.get(id))
    .filter((item): item is WhisMatrixItem => Boolean(item));
}
