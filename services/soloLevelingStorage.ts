/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type TierStatus = 'LOCKED' | 'ACTIVE' | 'MASTERED' | 'DUNGEON_BREAK';
export type StatuteTierId =
  | 'TIER_1_BNSS'
  | 'TIER_2_BNS'
  | 'TIER_3_BSA'
  | 'TIER_4_SPECIAL'
  | 'TIER_5_VIVA';

export interface StatuteTier {
  id: StatuteTierId;
  label: string;
  legacyStatute: string;
  unlockLevel: number;
  status: TierStatus;
  accuracy: number;
  lastRevisedISO: string | null;
}

export interface AppixHunterState {
  level: number;                        // Default: 1
  xp: number;                           // Default: 0
  rank: HunterRank;                     // Default: 'E'
  stats: {
    INT: number;
    AGI: number;
    SEN: number;
    VIT: number;
  };
  dailyBraziers: [boolean, boolean, boolean]; // Lights 3D pedestal braziers
  streakDays: number;
  shadowArmyCount: number;              // Controls orbiting violet wisps
  tiers: StatuteTier[];
  // Extended local persistence fields (non-breaking)
  passedGates?: {
    gate15: boolean;
    gate40: boolean;
    gate80: boolean;
  };
  ariseStreaks?: Record<string, { missedOnce: boolean; consecutiveCorrect: number; extracted: boolean }>;
  lastCheckInDate?: string | null;
}

export interface SoloMCQ {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  statuteRef: string;
  legacyBridge: string;
  explanation: string;
  timeBudgetSec: number;
}

export interface TierRevisionContent {
  tierId: StatuteTierId;
  stageNumber: 2 | 3 | 4;
  shortCode: string;
  title: string;
  legacyLabel: string;
  summary: string;
  sectionBridges: Array<{ oldRef: string; newRef: string; coreShift: string }>;
  sprintQuestions: SoloMCQ[];
}

export interface QualifyingGateConfig {
  id: 'gate15' | 'gate40' | 'gate80';
  unlockLevel: 15 | 40 | 80;
  title: string;
  subtitle: string;
  targetRank: HunterRank;
  rewardText: string;
  timeLimitSec: number;
  passThresholdPercent: number;
  questions: SoloMCQ[];
}

export const APPIX_HUNTER_STORAGE_KEY = 'appix_hunter_state_v1';
export const APPIX_HUNTER_UPDATED_EVENT = 'appix_hunter_state_updated';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const CARTENON_DAILY_QUESTS: Array<{
  index: 0 | 1 | 2;
  title: string;
  detail: string;
  xpReward: number;
}> = [
  {
    index: 0,
    title: '10 Bare-Act MCQs',
    detail: 'Complete 10 procedural or penal drill questions',
    xpReward: 120,
  },
  {
    index: 1,
    title: '1 Old-vs-New Mapping',
    detail: 'Verify an IPC/CrPC/IEA → BNS/BNSS/BSA bridge',
    xpReward: 100,
  },
  {
    index: 2,
    title: '1 Landmark Case Law',
    detail: 'Lock ratio decidendi for Delhi APP prosecution',
    xpReward: 100,
  },
];

export function getDefaultTiers(): StatuteTier[] {
  return [
    {
      id: 'TIER_1_BNSS',
      label: 'BNSS / CrPC',
      legacyStatute: 'CrPC, 1973 → BNSS, 2023',
      unlockLevel: 15,
      status: 'LOCKED',
      accuracy: 0,
      lastRevisedISO: null,
    },
    {
      id: 'TIER_2_BNS',
      label: 'BNS / IPC',
      legacyStatute: 'IPC, 1860 → BNS, 2023',
      unlockLevel: 15,
      status: 'LOCKED',
      accuracy: 0,
      lastRevisedISO: null,
    },
    {
      id: 'TIER_3_BSA',
      label: 'BSA / Evidence',
      legacyStatute: 'IEA, 1872 → BSA, 2023',
      unlockLevel: 40,
      status: 'LOCKED',
      accuracy: 0,
      lastRevisedISO: null,
    },
    {
      id: 'TIER_4_SPECIAL',
      label: 'Special Acts',
      legacyStatute: 'POCSO · NDPS · Arms · PC Act',
      unlockLevel: 40,
      status: 'LOCKED',
      accuracy: 0,
      lastRevisedISO: null,
    },
    {
      id: 'TIER_5_VIVA',
      label: 'Prosecution Viva',
      legacyStatute: 'Courtroom Argument & Trial Advocacy',
      unlockLevel: 80,
      status: 'LOCKED',
      accuracy: 0,
      lastRevisedISO: null,
    },
  ];
}

export function getDefaultHunterState(): AppixHunterState {
  return {
    level: 1,
    xp: 0,
    rank: 'E',
    stats: {
      INT: 10,
      AGI: 10,
      SEN: 10,
      VIT: 10,
    },
    dailyBraziers: [false, false, false],
    streakDays: 1,
    shadowArmyCount: 0,
    tiers: getDefaultTiers(),
    passedGates: {
      gate15: false,
      gate40: false,
      gate80: false,
    },
    ariseStreaks: {},
    lastCheckInDate: null,
  };
}

export function getXpForNextLevel(level: number): number {
  return 200 + Math.max(0, level - 1) * 45;
}

export function computeHunterRank(
  level: number,
  passedGates?: { gate15: boolean; gate40: boolean; gate80: boolean }
): HunterRank {
  const g15 = passedGates?.gate15 ?? level >= 15;
  const g40 = passedGates?.gate40 ?? level >= 40;
  const g80 = passedGates?.gate80 ?? level >= 80;

  if (level >= 80 && g80) return 'S';
  if (level >= 60 && g40) return 'A';
  if (level >= 40 && g40) return 'B';
  if (level >= 25 && g15) return 'C';
  if (level >= 15 && g15) return 'D';
  return 'E';
}

export function getArchitecturalStage(
  level: number,
  passedGates?: { gate15: boolean; gate40: boolean; gate80: boolean },
  isPreview = false
): 1 | 2 | 3 | 4 {
  if (isPreview) {
    if (level >= 80) return 4;
    if (level >= 40) return 3;
    if (level >= 15) return 2;
    return 1;
  }
  const g15 = passedGates?.gate15 ?? false;
  const g40 = passedGates?.gate40 ?? false;
  const g80 = passedGates?.gate80 ?? false;
  if (level >= 80 && g80) return 4;
  if (level >= 40 && g40) return 3;
  if (level >= 15 && g15) return 2;
  return 1;
}

export function getRankTitle(rank: HunterRank): string {
  switch (rank) {
    case 'S':
      return 'S-RANK / SHADOW MONARCH';
    case 'A':
      return 'A-RANK PROSECUTOR';
    case 'B':
      return 'B-RANK CITADEL HUNTER';
    case 'C':
      return 'C-RANK SPIRE VANGUARD';
    case 'D':
      return 'D-RANK GATE BREAKER';
    default:
      return 'E-RANK HUNTER';
  }
}

export function applyRetentionDecay(state: AppixHunterState): AppixHunterState {
  const now = Date.now();
  const updatedTiers = state.tiers.map((tier) => {
    if (tier.status === 'LOCKED' || !tier.lastRevisedISO) return tier;
    const elapsed = now - new Date(tier.lastRevisedISO).getTime();
    if (elapsed > SEVEN_DAYS_MS && tier.status !== 'DUNGEON_BREAK') {
      return { ...tier, status: 'DUNGEON_BREAK' as TierStatus };
    }
    return tier;
  });
  return { ...state, tiers: updatedTiers };
}

export function loadHunterState(): AppixHunterState {
  if (typeof window === 'undefined') return getDefaultHunterState();
  try {
    const raw = localStorage.getItem(APPIX_HUNTER_STORAGE_KEY);
    if (!raw) {
      const fresh = getDefaultHunterState();
      localStorage.setItem(APPIX_HUNTER_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<AppixHunterState>;
    const defaults = getDefaultHunterState();
    const mergedTiers = defaults.tiers.map((defTier) => {
      const existing = parsed.tiers?.find((t) => t.id === defTier.id);
      return existing ? { ...defTier, ...existing } : defTier;
    });
    const hydrated: AppixHunterState = {
      level: typeof parsed.level === 'number' ? Math.max(1, Math.min(100, parsed.level)) : 1,
      xp: typeof parsed.xp === 'number' ? Math.max(0, parsed.xp) : 0,
      rank: parsed.rank || 'E',
      stats: {
        INT: parsed.stats?.INT ?? 10,
        AGI: parsed.stats?.AGI ?? 10,
        SEN: parsed.stats?.SEN ?? 10,
        VIT: parsed.stats?.VIT ?? 10,
      },
      dailyBraziers:
        Array.isArray(parsed.dailyBraziers) && parsed.dailyBraziers.length === 3
          ? [Boolean(parsed.dailyBraziers[0]), Boolean(parsed.dailyBraziers[1]), Boolean(parsed.dailyBraziers[2])]
          : [false, false, false],
      streakDays: typeof parsed.streakDays === 'number' ? Math.max(1, parsed.streakDays) : 1,
      shadowArmyCount: typeof parsed.shadowArmyCount === 'number' ? Math.max(0, parsed.shadowArmyCount) : 0,
      tiers: mergedTiers,
      passedGates: {
        gate15: Boolean(parsed.passedGates?.gate15),
        gate40: Boolean(parsed.passedGates?.gate40),
        gate80: Boolean(parsed.passedGates?.gate80),
      },
      ariseStreaks: parsed.ariseStreaks || {},
      lastCheckInDate: parsed.lastCheckInDate || null,
    };
    return applyRetentionDecay(hydrated);
  } catch {
    return getDefaultHunterState();
  }
}

export function saveHunterState(state: AppixHunterState): AppixHunterState {
  const normalized: AppixHunterState = {
    ...state,
    rank: computeHunterRank(state.level, state.passedGates),
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(APPIX_HUNTER_STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent(APPIX_HUNTER_UPDATED_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function awardHunterXP(
  state: AppixHunterState,
  deltaXP: number,
  statDeltas?: Partial<AppixHunterState['stats']>
): AppixHunterState {
  let level = state.level;
  let xp = state.xp + Math.max(0, deltaXP);
  while (level < 100 && xp >= getXpForNextLevel(level)) {
    xp -= getXpForNextLevel(level);
    level += 1;
  }
  const next: AppixHunterState = {
    ...state,
    level,
    xp,
    stats: {
      INT: state.stats.INT + (statDeltas?.INT ?? 0),
      AGI: state.stats.AGI + (statDeltas?.AGI ?? 0),
      SEN: state.stats.SEN + (statDeltas?.SEN ?? 0),
      VIT: state.stats.VIT + (statDeltas?.VIT ?? 0),
    },
  };
  return saveHunterState(next);
}

export function toggleDailyBrazier(state: AppixHunterState, index: 0 | 1 | 2): AppixHunterState {
  const nextBraziers: [boolean, boolean, boolean] = [...state.dailyBraziers] as [boolean, boolean, boolean];
  const wasLit = nextBraziers[index];
  nextBraziers[index] = !wasLit;

  const today = new Date().toISOString().slice(0, 10);
  const allLitNow = nextBraziers[0] && nextBraziers[1] && nextBraziers[2];
  const shouldIncrementStreak = allLitNow && state.lastCheckInDate !== today;

  const quest = CARTENON_DAILY_QUESTS[index];
  let updated: AppixHunterState = {
    ...state,
    dailyBraziers: nextBraziers,
    streakDays: shouldIncrementStreak ? state.streakDays + 1 : state.streakDays,
    lastCheckInDate: shouldIncrementStreak ? today : state.lastCheckInDate,
  };

  if (!wasLit) {
    updated = awardHunterXP(updated, quest.xpReward, {
      VIT: shouldIncrementStreak ? 2 : 1,
      SEN: index === 1 ? 1 : 0,
      INT: index === 0 ? 1 : 0,
    });
  } else {
    updated = saveHunterState(updated);
  }
  return updated;
}

export function getNextPendingGate(state: AppixHunterState): QualifyingGateConfig | null {
  const g = state.passedGates || { gate15: false, gate40: false, gate80: false };
  if (!g.gate15) return QUALIFYING_GATES[0];
  if (!g.gate40) return QUALIFYING_GATES[1];
  if (!g.gate80) return QUALIFYING_GATES[2];
  return null;
}

export function completeQualifyingGate(
  state: AppixHunterState,
  gateId: 'gate15' | 'gate40' | 'gate80',
  accuracyPercent: number
): AppixHunterState {
  const nowISO = new Date().toISOString();
  const nextGates = {
    gate15: state.passedGates?.gate15 || gateId === 'gate15',
    gate40: state.passedGates?.gate40 || gateId === 'gate40',
    gate80: state.passedGates?.gate80 || gateId === 'gate80',
  };

  const minLevel = gateId === 'gate80' ? 80 : gateId === 'gate40' ? 40 : 15;
  const unlockedTierIds: StatuteTierId[] =
    gateId === 'gate15'
      ? ['TIER_1_BNSS', 'TIER_2_BNS']
      : gateId === 'gate40'
      ? ['TIER_1_BNSS', 'TIER_2_BNS', 'TIER_3_BSA', 'TIER_4_SPECIAL']
      : ['TIER_1_BNSS', 'TIER_2_BNS', 'TIER_3_BSA', 'TIER_4_SPECIAL', 'TIER_5_VIVA'];

  const updatedTiers = state.tiers.map((tier) => {
    if (unlockedTierIds.includes(tier.id) && tier.status === 'LOCKED') {
      return {
        ...tier,
        status: 'ACTIVE' as TierStatus,
        accuracy: Math.max(tier.accuracy, accuracyPercent),
        lastRevisedISO: nowISO,
      };
    }
    return tier;
  });

  const nextState: AppixHunterState = {
    ...state,
    level: Math.max(state.level, minLevel),
    passedGates: nextGates,
    shadowArmyCount: state.shadowArmyCount + (gateId === 'gate40' ? 3 : gateId === 'gate80' ? 4 : 1),
    tiers: updatedTiers,
  };

  return awardHunterXP(nextState, 350, { INT: 3, AGI: 2, SEN: 3, VIT: 2 });
}

export function recordTierSprintOutcome(
  state: AppixHunterState,
  tierId: StatuteTierId,
  accuracyPercent: number,
  fastClearsCount: number,
  questionResults: Array<{ id: string; correct: boolean }>
): { updatedState: AppixHunterState; newlyExtractedShadows: number } {
  const nowISO = new Date().toISOString();
  const ariseStreaks = { ...(state.ariseStreaks || {}) };
  let newlyExtractedShadows = 0;

  questionResults.forEach((res) => {
    const prev = ariseStreaks[res.id] || {
      missedOnce: false,
      consecutiveCorrect: 0,
      extracted: false,
    };
    if (!res.correct) {
      ariseStreaks[res.id] = {
        missedOnce: true,
        consecutiveCorrect: 0,
        extracted: prev.extracted,
      };
    } else if (prev.missedOnce && !prev.extracted) {
      const nextCount = prev.consecutiveCorrect + 1;
      if (nextCount >= 3) {
        ariseStreaks[res.id] = {
          missedOnce: true,
          consecutiveCorrect: 3,
          extracted: true,
        };
        newlyExtractedShadows += 1;
      } else {
        ariseStreaks[res.id] = {
          missedOnce: true,
          consecutiveCorrect: nextCount,
          extracted: false,
        };
      }
    }
  });

  const updatedTiers = state.tiers.map((tier) => {
    if (tier.id !== tierId) return tier;
    const mastered = accuracyPercent >= 75;
    return {
      ...tier,
      status: (mastered ? 'MASTERED' : 'ACTIVE') as TierStatus,
      accuracy: Math.max(tier.accuracy, accuracyPercent),
      lastRevisedISO: nowISO,
    };
  });

  const baseState: AppixHunterState = {
    ...state,
    tiers: updatedTiers,
    ariseStreaks,
    shadowArmyCount: state.shadowArmyCount + newlyExtractedShadows,
  };

  const xpEarned = Math.round(80 + accuracyPercent * 1.4 + newlyExtractedShadows * 60);
  const updatedState = awardHunterXP(baseState, xpEarned, {
    INT: accuracyPercent >= 75 ? 2 : 1,
    AGI: fastClearsCount > 0 ? 2 : 1,
    SEN: 1,
  });

  return { updatedState, newlyExtractedShadows };
}

export function exportHunterStateJSON(state: AppixHunterState): string {
  return JSON.stringify(state, null, 2);
}

export function importHunterStateJSON(jsonText: string): AppixHunterState | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<AppixHunterState>;
    if (typeof parsed.level !== 'number' || !parsed.stats) return null;
    localStorage.setItem(APPIX_HUNTER_STORAGE_KEY, JSON.stringify(parsed));
    return loadHunterState();
  } catch {
    return null;
  }
}

export const TIER_REVISION_LIBRARY: Record<StatuteTierId, TierRevisionContent> = {
  TIER_1_BNSS: {
    tierId: 'TIER_1_BNSS',
    stageNumber: 2,
    shortCode: 'TIER 01',
    title: 'BNSS / CrPC — Procedure & Investigation',
    legacyLabel: 'CrPC, 1973 → BNSS, 2023',
    summary:
      'High-yield procedural triggers tested heavily in UPSC Delhi APP: Zero FIR & e-FIR, mandatory forensic videography for offences ≥ 7 years, staggered 15-day police custody across 40/60 days, and undertrial bail timelines.',
    sectionBridges: [
      {
        oldRef: 'Sec. 154 CrPC',
        newRef: 'Sec. 173 BNSS',
        coreShift: 'Codifies Zero FIR & e-FIR (must be signed within 3 days to be taken on record).',
      },
      {
        oldRef: 'Sec. 167 CrPC',
        newRef: 'Sec. 187 BNSS',
        coreShift: 'Allows staggered 15-day police remand in parts during initial 40 or 60 days.',
      },
      {
        oldRef: 'Sec. 436A CrPC',
        newRef: 'Sec. 479 BNSS',
        coreShift: 'First-time offenders eligible for bail after completing 1/3rd of maximum sentence.',
      },
    ],
    sprintQuestions: [
      {
        id: 'sl-bnss-1',
        question:
          'Under Section 173(1)(ii) BNSS, 2023, an FIR lodged via electronic communication (e-FIR) must be signed by the informant within how many days to be formally taken on record?',
        options: ['24 hours', '3 days', '7 days', '14 days'],
        correctIndex: 1,
        statuteRef: 'Sec. 173(1)(ii) BNSS',
        legacyBridge: 'Sec. 154 CrPC → Sec. 173 BNSS',
        explanation:
          'Electronic information under Sec. 173(1)(ii) BNSS is taken on record once signed by the informant within 3 days.',
        timeBudgetSec: 45,
      },
      {
        id: 'sl-bnss-2',
        question:
          'Under Section 176(3) BNSS, mandatory forensic team visit and videography of the crime scene applies to offences punishable with imprisonment of:',
        options: ['3 years or more', '5 years or more', '7 years or more', '10 years or more'],
        correctIndex: 2,
        statuteRef: 'Sec. 176(3) BNSS',
        legacyBridge: 'Sec. 157 CrPC → Sec. 176 BNSS',
        explanation:
          'Section 176(3) BNSS mandates forensic expert collection and videography for every offence carrying 7 years or more.',
        timeBudgetSec: 45,
      },
      {
        id: 'sl-bnss-3',
        question:
          'Under Section 187(2) BNSS, 2023, 15 days of police custody can be authorized in whole or in parts during which initial window of the 60/90-day detention period?',
        options: [
          'Only the first 15 days (Anupam Kulkarni rule)',
          'Initial 40 days (of 60) or 60 days (of 90)',
          'Any time prior to charge-sheet filing',
          'Only after 30 days of judicial custody',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 187(2) BNSS',
        legacyBridge: 'Sec. 167 CrPC → Sec. 187 BNSS',
        explanation:
          'BNSS Sec. 187 departs from CBI v. Anupam Kulkarni by permitting staggered 15-day police custody across the first 40 or 60 days.',
        timeBudgetSec: 45,
      },
      {
        id: 'sl-bnss-4',
        question:
          'Under Section 479(1) proviso BNSS, a first-time offender undertrial (not facing death/life imprisonment) is entitled to bail after undergoing detention for:',
        options: [
          'One-fourth of maximum imprisonment',
          'One-third of maximum imprisonment',
          'One-half of maximum imprisonment',
          'Two-thirds of maximum imprisonment',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 479(1) BNSS',
        legacyBridge: 'Sec. 436A CrPC → Sec. 479 BNSS',
        explanation:
          'Sec. 479 BNSS introduces the 1/3rd maximum sentence bail entitlement exclusively for first-time undertrial offenders.',
        timeBudgetSec: 45,
      },
    ],
  },

  TIER_2_BNS: {
    tierId: 'TIER_2_BNS',
    stageNumber: 2,
    shortCode: 'TIER 02',
    title: 'BNS / IPC — Substantive Penal Offences',
    legacyLabel: 'IPC, 1860 → BNS, 2023',
    summary:
      'Focus on newly codified BNS provisions: Community Service (Sec. 4(f)), Mob Lynching (Sec. 103(2)), Organised Crime (Sec. 111), Snatching (Sec. 304), and numeric shifts from IPC to BNS.',
    sectionBridges: [
      {
        oldRef: 'Sec. 53 IPC',
        newRef: 'Sec. 4(f) BNS',
        coreShift: 'Adds Community Service as the 6th codified form of punishment for minor offences.',
      },
      {
        oldRef: 'Sec. 302 IPC',
        newRef: 'Sec. 103(1) & (2) BNS',
        coreShift: 'Sec. 103(2) explicitly codifies mob lynching by 5 or more persons on protected grounds.',
      },
      {
        oldRef: 'Sec. 420 IPC',
        newRef: 'Sec. 318(4) BNS',
        coreShift: 'Cheating and dishonestly inducing delivery of property shifts from iconic 420 to 318(4).',
      },
    ],
    sprintQuestions: [
      {
        id: 'sl-bns-1',
        question:
          'Under Section 103(2) of the Bharatiya Nyaya Sanhita, 2023, murder committed by a group on grounds of race, caste, community, sex, or place of birth requires a minimum group size of:',
        options: ['3 or more persons', '5 or more persons', '7 or more persons', '10 or more persons'],
        correctIndex: 1,
        statuteRef: 'Sec. 103(2) BNS',
        legacyBridge: 'New Provision (Linked to Sec. 302 IPC)',
        explanation:
          'Section 103(2) BNS specifies a group of five or more persons acting in concert for aggravated mob lynching murder.',
        timeBudgetSec: 40,
      },
      {
        id: 'sl-bns-2',
        question:
          'Which section of BNS, 2023 introduces "Community Service" as a statutory punishment for the first time in Indian general penal law?',
        options: ['Section 4(f) BNS', 'Section 8(2) BNS', 'Section 14 BNS', 'Section 53(a) BNS'],
        correctIndex: 0,
        statuteRef: 'Sec. 4(f) BNS',
        legacyBridge: 'Sec. 53 IPC → Sec. 4 BNS',
        explanation:
          'Section 4(f) BNS adds Community Service alongside death, life imprisonment, imprisonment, forfeiture, and fine.',
        timeBudgetSec: 40,
      },
      {
        id: 'sl-bns-3',
        question:
          'The offence of "Snatching" (sudden, quick, or forcible seizure of movable property) is newly codified as a standalone offence under which BNS section?',
        options: ['Section 303 BNS', 'Section 304 BNS', 'Section 309 BNS', 'Section 316 BNS'],
        correctIndex: 1,
        statuteRef: 'Sec. 304 BNS',
        legacyBridge: 'New Standalone Offence (Between Theft & Robbery)',
        explanation:
          'Section 304 BNS defines and punishes Snatching separately with imprisonment up to 3 years and fine.',
        timeBudgetSec: 40,
      },
      {
        id: 'sl-bns-4',
        question:
          'Under BNS, 2023, the legacy IPC Section 420 (Cheating and dishonestly inducing delivery of property) now corresponds to:',
        options: ['Section 316(2) BNS', 'Section 318(4) BNS', 'Section 336(3) BNS', 'Section 351(2) BNS'],
        correctIndex: 1,
        statuteRef: 'Sec. 318(4) BNS',
        legacyBridge: 'Sec. 420 IPC → Sec. 318(4) BNS',
        explanation:
          'Cheating and dishonestly inducing delivery of property is now punished under Section 318(4) BNS (up to 7 years + fine).',
        timeBudgetSec: 40,
      },
    ],
  },

  TIER_3_BSA: {
    tierId: 'TIER_3_BSA',
    stageNumber: 3,
    shortCode: 'TIER 03',
    title: 'BSA / Indian Evidence Act — Electronic & Proof',
    legacyLabel: 'IEA, 1872 → BSA, 2023',
    summary:
      'Master electronic record admissibility (Sec. 61–63 BSA + Schedule Hash Certificate), primary electronic evidence expansions (Sec. 57 Explanations 4–7), and Confession/Discovery bars (Sec. 22–23 BSA).',
    sectionBridges: [
      {
        oldRef: 'Sec. 65B IEA',
        newRef: 'Sec. 63 BSA',
        coreShift: 'Requires Schedule Certificate signed by BOTH person-in-charge AND an expert with hash value.',
      },
      {
        oldRef: 'Sec. 62 IEA',
        newRef: 'Sec. 57 BSA (Expl. 4–7)',
        coreShift: 'Classifies multi-file/stored/video electronic records directly as primary evidence.',
      },
      {
        oldRef: 'Sec. 25–27 IEA',
        newRef: 'Sec. 23 BSA (Proviso)',
        coreShift: 'Consolidates police confession bar & discovery proviso into a single unified Section 23.',
      },
    ],
    sprintQuestions: [
      {
        id: 'sl-bsa-1',
        question:
          'Under Section 63(4) of the Bharatiya Sakshya Adhiniyam, 2023, the mandatory Schedule certificate for secondary electronic evidence must be signed by:',
        options: [
          'Only the investigating police officer',
          'Only the Magistrate taking cognizance',
          'Person in charge of the computer/device AND an expert (Part A & Part B)',
          'Any two panch witnesses',
        ],
        correctIndex: 2,
        statuteRef: 'Sec. 63(4) BSA + Schedule',
        legacyBridge: 'Sec. 65B(4) IEA → Sec. 63(4) BSA',
        explanation:
          'BSA Schedule splits the certificate into Part A (person in charge) and Part B (expert verifying hash algorithm/value).',
        timeBudgetSec: 45,
      },
      {
        id: 'sl-bsa-2',
        question:
          'Which section of BSA, 2023 consolidates legacy IEA Sections 25, 26, and 27 (Confession to police & discovery proviso) into one section?',
        options: ['Section 21 BSA', 'Section 22 BSA', 'Section 23 BSA', 'Section 26 BSA'],
        correctIndex: 2,
        statuteRef: 'Sec. 23 BSA',
        legacyBridge: 'Sec. 25–27 IEA → Sec. 23 BSA',
        explanation:
          'Section 23(1) bars confessions to police, 23(2) bars custody confessions without Magistrate, and its proviso codifies discovery of fact.',
        timeBudgetSec: 40,
      },
      {
        id: 'sl-bsa-3',
        question:
          'Under Section 57 BSA, 2023 (Explanations 4–7), a video recording simultaneously stored in electronic form and transmitted to another device is treated as:',
        options: [
          'Inadmissible hearsay',
          'Primary evidence',
          'Secondary evidence requiring Section 63 certificate',
          'Corroborative oral evidence',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 57 Expl. 5 BSA',
        legacyBridge: 'Sec. 62 IEA → Sec. 57 BSA',
        explanation:
          'Explanations 4 to 7 of Section 57 BSA elevate specified simultaneous/automated electronic records to Primary Evidence.',
        timeBudgetSec: 45,
      },
    ],
  },

  TIER_4_SPECIAL: {
    tierId: 'TIER_4_SPECIAL',
    stageNumber: 3,
    shortCode: 'TIER 04',
    title: 'Special Acts — POCSO · NDPS · Arms · PC Act',
    legacyLabel: 'High-Trap Statutory Bars & Sanction Gates',
    summary:
      'High-penalty Delhi APP trap zone: Sec. 17A & 19 PC Act prior sanction gates, Sec. 45 PMLA twin bail conditions, Sec. 37 NDPS commercial quantity bail bar, and Sec. 29 POCSO reverse presumption.',
    sectionBridges: [
      {
        oldRef: 'PC Act, 1988',
        newRef: 'Sec. 17A Proviso PC Act',
        coreShift: 'No prior approval needed for red-handed arrest on the spot for accepting undue advantage.',
      },
      {
        oldRef: 'NDPS Act, 1985',
        newRef: 'Sec. 37 NDPS Act',
        coreShift: 'Commercial quantity bail requires Public Prosecutor opportunity + twin satisfaction.',
      },
      {
        oldRef: 'POCSO Act, 2012',
        newRef: 'Sec. 29 & 30 POCSO',
        coreShift: 'Statutory presumption of guilt & culpable mental state once foundational facts are proved.',
      },
    ],
    sprintQuestions: [
      {
        id: 'sl-spec-1',
        question:
          'Under Section 17A of the Prevention of Corruption Act, 1988, prior approval of the competent authority is NOT required when:',
        options: [
          'The public servant has retired 2 years ago',
          'The accused is arrested on the spot for accepting or attempting to accept undue advantage',
          'The alleged amount is below ₹1 lakh',
          'The complainant is a private citizen',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 17A Proviso PC Act',
        legacyBridge: '2018 Amendment Trap Gate',
        explanation:
          'The proviso to Sec. 17A explicitly exempts on-the-spot red-handed trap arrests from prior approval.',
        timeBudgetSec: 40,
      },
      {
        id: 'sl-spec-2',
        question:
          'Under Section 37(1)(b) of the NDPS Act, 1985, twin rigors for granting bail apply to offences under Sec. 19, 24, 27A AND offences involving:',
        options: [
          'Small quantity only',
          'Intermediate quantity',
          'Commercial quantity',
          'All bailable offences under NDPS',
        ],
        correctIndex: 2,
        statuteRef: 'Sec. 37(1)(b) NDPS Act',
        legacyBridge: 'Twin Bail Conditions + PP Hearing',
        explanation:
          'Sec. 37(1)(b) mandates PP opportunity + twin judicial satisfaction for Sec. 19, 24, 27A and commercial quantity cases.',
        timeBudgetSec: 40,
      },
      {
        id: 'sl-spec-3',
        question:
          'Under Section 29 of the POCSO Act, 2012, the Special Court "shall presume" that the accused committed the offence under Sec. 3, 5, 7, or 9 unless:',
        options: [
          'The prosecution proves motive beyond doubt',
          'The contrary is proved by the accused (rebuttable statutory presumption)',
          'The child witness is corroborated by two adults',
          'Medical evidence independently confirms injury',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 29 POCSO Act',
        legacyBridge: 'Reverse Burden After Foundational Facts',
        explanation:
          'Sec. 29 creates a mandatory rebuttable presumption ("shall presume") once prosecution establishes foundational facts.',
        timeBudgetSec: 45,
      },
    ],
  },

  TIER_5_VIVA: {
    tierId: 'TIER_5_VIVA',
    stageNumber: 4,
    shortCode: 'TIER 05',
    title: 'Prosecution Viva & Courtroom Argument',
    legacyLabel: '25% UPSC Interview Merit & Trial Craft',
    summary:
      'Master the Assistant Public Prosecutor’s role as Minister of Justice: independent scrutiny of police reports, Sec. 360 BNSS withdrawal from prosecution, remand opposition, and hostile witness examination (Sec. 157 BSA).',
    sectionBridges: [
      {
        oldRef: 'Sec. 321 CrPC',
        newRef: 'Sec. 360 BNSS',
        coreShift: 'Withdrawal from prosecution now explicitly requires hearing the victim before court consent.',
      },
      {
        oldRef: 'Sec. 154 IEA',
        newRef: 'Sec. 157 BSA',
        coreShift: 'Prosecutor may cross-examine a hostile prosecution witness without discarding their entire testimony.',
      },
      {
        oldRef: 'Sec. 25 CrPC',
        newRef: 'Sec. 19 BNSS',
        coreShift: 'Defines appointment and statutory independence of Assistant Public Prosecutors in Magistrate Courts.',
      },
    ],
    sprintQuestions: [
      {
        id: 'sl-viva-1',
        question:
          'Under the proviso to Section 360 BNSS, 2023 (Withdrawal from Prosecution), a Court shall NOT allow withdrawal without first:',
        options: [
          'Obtaining High Court administrative sanction',
          'Giving an opportunity of being heard to the victim in the case',
          'Examining all defence witnesses',
          'Securing written consent from the Investigating Officer',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 360 Proviso BNSS',
        legacyBridge: 'Sec. 321 CrPC → Sec. 360 BNSS',
        explanation:
          'Section 360 BNSS inserts a vital victim-centric safeguard: the court must hear the victim before consenting to withdrawal.',
        timeBudgetSec: 45,
      },
      {
        id: 'sl-viva-2',
        question:
          'When a key prosecution eye-witness turns hostile during trial, what is the settled legal stance an APP must argue under Section 157 BSA (old Sec. 154 IEA)?',
        options: [
          'The witness testimony is automatically wiped out in full',
          'Reliable portions corroborated by other evidence can still be relied upon to convict',
          'Only the police statement under Sec. 180 BNSS becomes substantive evidence',
          'The trial must end in immediate discharge',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 157(2) BSA',
        legacyBridge: 'Sec. 154(2) IEA → Sec. 157(2) BSA',
        explanation:
          'Under Sec. 157(2) BSA and settled SC precedent, the prosecution may still rely on any trustworthy part of a hostile witness’s testimony.',
        timeBudgetSec: 45,
      },
      {
        id: 'sl-viva-3',
        question:
          'In opposing an accused’s bail application before a Judicial Magistrate, the APP’s primary constitutional duty is as:',
        options: [
          'An agent of the investigating police station seeking conviction at any cost',
          'An independent Officer of the Court assisting fair justice and presenting material facts objectively',
          'A subordinate officer of the District Magistrate',
          'A private counsel representing only the complainant',
        ],
        correctIndex: 1,
        statuteRef: 'Sec. 19 BNSS · Minister of Justice Principle',
        legacyBridge: 'Shiv Kumar v. Hukam Chand · Sec. 25 CrPC → Sec. 19 BNSS',
        explanation:
          'The Supreme Court consistently holds that a Public Prosecutor is a Minister of Justice who acts fairly, independently, and objectively.',
        timeBudgetSec: 45,
      },
    ],
  },
};

export const QUALIFYING_GATES: QualifyingGateConfig[] = [
  {
    id: 'gate15',
    unlockLevel: 15,
    title: '1st Qualifying Gate: Lower Spire Ascent',
    subtitle: 'BNSS / CrPC Rapid-Fire Trial (Pass ≥ 75% to materialize Tier 1 & Tier 2 Rings)',
    targetRank: 'D',
    rewardText: 'Constructs Tier 1 (BNSS/CrPC) & Tier 2 (BNS/IPC) 3D Stone Rings + D-Rank Promotion',
    timeLimitSec: 180,
    passThresholdPercent: 75,
    questions: [
      ...TIER_REVISION_LIBRARY.TIER_1_BNSS.sprintQuestions,
      TIER_REVISION_LIBRARY.TIER_2_BNS.sprintQuestions[0],
    ],
  },
  {
    id: 'gate40',
    unlockLevel: 40,
    title: '2nd Qualifying Gate: Citadel Crown Trial',
    subtitle: 'BNS + BNSS Combined Timed Sprint (Pass ≥ 75% to shift Aura to Royal Shadow Violet)',
    targetRank: 'B',
    rewardText: 'Constructs Tier 3 (BSA) & Tier 4 (Special Acts) + Royal Violet Lighting + Shadow Wisps',
    timeLimitSec: 210,
    passThresholdPercent: 75,
    questions: [
      TIER_REVISION_LIBRARY.TIER_1_BNSS.sprintQuestions[1],
      TIER_REVISION_LIBRARY.TIER_1_BNSS.sprintQuestions[2],
      TIER_REVISION_LIBRARY.TIER_2_BNS.sprintQuestions[1],
      TIER_REVISION_LIBRARY.TIER_2_BNS.sprintQuestions[2],
      TIER_REVISION_LIBRARY.TIER_3_BSA.sprintQuestions[0],
    ],
  },
  {
    id: 'gate80',
    unlockLevel: 80,
    title: 'Final Qualifying Gate: Shadow Monarch Trial',
    subtitle: 'Full Delhi APP Cross-Statute Mock (Pass ≥ 75% to unlock Monarch’s Domain)',
    targetRank: 'S',
    rewardText: 'Constructs Tier 5 Summit Crown, Sovereign Beacon & Expanding Monarch’s Domain Ring',
    timeLimitSec: 240,
    passThresholdPercent: 75,
    questions: [
      TIER_REVISION_LIBRARY.TIER_1_BNSS.sprintQuestions[3],
      TIER_REVISION_LIBRARY.TIER_2_BNS.sprintQuestions[3],
      TIER_REVISION_LIBRARY.TIER_3_BSA.sprintQuestions[1],
      TIER_REVISION_LIBRARY.TIER_4_SPECIAL.sprintQuestions[0],
      TIER_REVISION_LIBRARY.TIER_4_SPECIAL.sprintQuestions[1],
      TIER_REVISION_LIBRARY.TIER_5_VIVA.sprintQuestions[0],
    ],
  },
];
