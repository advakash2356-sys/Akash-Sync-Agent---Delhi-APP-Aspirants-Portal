/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Persistent local storage for Viva Dojo voice-to-text transcripts
 * and Mind Palace chamber voice recall notes.
 */

export interface VivaTranscriptRecord {
  questionId: string;
  transcript: string;
  updatedAt: string;
  wordCount: number;
  durationSec: number;
}

export type VivaTranscriptMap = Record<string, VivaTranscriptRecord>;

export interface MindPalaceVoiceNote {
  roomNumber: number;
  noteText: string;
  updatedAt: string;
}

export type MindPalaceNotesMap = Record<number, MindPalaceVoiceNote>;

export const VOICE_NOTES_UPDATED_EVENT = 'appix_voice_notes_updated';

function normalizeEmail(email?: string): string {
  return (email || 'guest_hunter').trim().toLowerCase();
}

function vivaKey(email?: string): string {
  return `appix_viva_transcripts_v1_${normalizeEmail(email)}`;
}

function palaceKey(email?: string): string {
  return `appix_mind_palace_notes_v1_${normalizeEmail(email)}`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/**
 * Extracts statutory references mentioned aloud by the student during Viva dictation.
 */
export function extractDetectedStatutes(text: string): string[] {
  if (!text.trim()) return [];
  const matches = new Set<string>();

  const actPatterns: Array<{ label: string; regex: RegExp }> = [
    { label: 'BNSS', regex: /\b(bnss|b\s*n\s*s\s*s|bharatiya nagarik suraksha)\b/i },
    { label: 'BNS', regex: /\b(bns|b\s*n\s*s|bharatiya nyaya sanhita)\b/i },
    { label: 'BSA', regex: /\b(bsa|b\s*s\s*a|bharatiya sakshya)\b/i },
    { label: 'CrPC', regex: /\b(crpc|c\s*r\s*p\s*c|criminal procedure)\b/i },
    { label: 'IPC', regex: /\b(ipc|i\s*p\s*c|indian penal code)\b/i },
    { label: 'IEA', regex: /\b(iea|evidence act)\b/i },
    { label: 'NDPS', regex: /\b(ndps|narcotic)\b/i },
    { label: 'POCSO', regex: /\b(pocso)\b/i },
    { label: 'PCA', regex: /\b(prevention of corruption|pca)\b/i },
    { label: 'PMLA', regex: /\b(pmla|money laundering)\b/i },
    { label: 'Proviso / Exception', regex: /\b(proviso|exception|bar|mandatory)\b/i },
  ];

  for (const p of actPatterns) {
    if (p.regex.test(text)) matches.add(p.label);
  }

  const secRegex = /\b(?:section|sec\.?|§)\s*(\d+[A-Za-z]?(?:\(\d+\))?)/gi;
  let m: RegExpExecArray | null;
  while ((m = secRegex.exec(text)) !== null) {
    matches.add(`Sec. ${m[1]}`);
    if (matches.size >= 8) break;
  }

  return Array.from(matches);
}

export function getVivaTranscripts(userEmail?: string): VivaTranscriptMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(vivaKey(userEmail));
    if (!raw) return {};
    return JSON.parse(raw) as VivaTranscriptMap;
  } catch {
    return {};
  }
}

export function saveVivaTranscript(
  userEmail: string | undefined,
  questionId: string,
  transcript: string,
  durationSec = 0
): VivaTranscriptMap {
  const current = getVivaTranscripts(userEmail);
  const next: VivaTranscriptMap = {
    ...current,
    [questionId]: {
      questionId,
      transcript,
      updatedAt: new Date().toISOString(),
      wordCount: countWords(transcript),
      durationSec: Math.max(durationSec, current[questionId]?.durationSec ?? 0),
    },
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(vivaKey(userEmail), JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(VOICE_NOTES_UPDATED_EVENT));
    } catch {
      // ignore storage quota
    }
  }
  return next;
}

export function getMindPalaceNotes(userEmail?: string): MindPalaceNotesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(palaceKey(userEmail));
    if (!raw) return {};
    return JSON.parse(raw) as MindPalaceNotesMap;
  } catch {
    return {};
  }
}

export function saveMindPalaceNote(
  userEmail: string | undefined,
  roomNumber: number,
  noteText: string
): MindPalaceNotesMap {
  const current = getMindPalaceNotes(userEmail);
  const next: MindPalaceNotesMap = {
    ...current,
    [roomNumber]: {
      roomNumber,
      noteText,
      updatedAt: new Date().toISOString(),
    },
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(palaceKey(userEmail), JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(VOICE_NOTES_UPDATED_EVENT));
    } catch {
      // ignore storage quota
    }
  }
  return next;
}
