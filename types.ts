/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ExperienceLevel = 'Under 3 Years' | '3–5 Years' | '5+ Years';

export type StudyBand = '1–2 Hours/Day' | '3–4 Hours/Day' | 'Full-Time';

export type OutreachStatus = 'New' | 'Contacted' | 'Study Group Added';

export interface Aspirant {
  candidateId: string;
  timestamp: string;
  name: string;
  email: string;
  phone: string;
  experience: ExperienceLevel;
  studyBand: StudyBand;
  consentConfirmed: boolean;
  outreachStatus: OutreachStatus;
  focusArea: string;
  barCouncilNumber?: string;
  targetYear?: string;
}

export interface AuthUser {
  name: string;
  email: string;
  role: 'admin' | 'aspirant';
  candidateId?: string;
  phone?: string;
  experience?: ExperienceLevel;
  studyBand?: StudyBand;
  googleVerified?: boolean;
}

export interface KPIStats {
  totalRegistered: number;
  eligibleBarCandidates: number; // 3+ years
  fullTimeScholars: number;
  leadsPendingContact: number;
}

export interface StudyChapter {
  id: string;
  subject: string;
  code: string;
  title: string;
  keySections: string;
  description: string;
  importance: 'High' | 'Critical' | 'Fundamental';
  notebookNote: string;
}

export interface DrillQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  statutoryReference: string;
}

export interface KeySectionItem {
  section: string;
  title: string;
  ingredients: string[];
  punishment?: string;
}

export interface CurriculumArc {
  id: string;
  arcNumber: number;
  title: string;
  subtitle: string;
  subjectBadge: string;
  readStage: {
    overview: string;
    keySections: KeySectionItem[];
    numericalThresholds: string[];
  };
  understandStage: {
    animeModelTitle: string;
    animeConcept: string;
    doctrine: string;
    visualBreakdown: string;
    tacticalProsecutionTip: string;
  };
  listenStage: {
    voiceSummary: string;
    audioTranscript: string;
  };
  testStage: {
    drillTitle: string;
    passRequirement: string; // e.g. "Score >= 80% (+2.5 / -0.833 scoring)"
    questions: DrillQuestion[];
  };
}

export interface ArcProgress {
  unlocked: boolean;
  score?: number;
  passed?: boolean;
  completedStages: {
    read: boolean;
    understand: boolean;
    listen: boolean;
    test: boolean;
  };
}

export interface StatutoryTransition {
  id: string;
  domain: 'Substantive' | 'Procedural' | 'Evidence';
  oldAct: string;
  oldSection: string;
  oldTitle: string;
  newAct: string;
  newSection: string;
  newTitle: string;
  prosecutionImpact: string;
  tacticalNote: string;
}

export interface AnimeMentalModel {
  id: string;
  title: string;
  animeConcept: string;
  legalDoctrine: string;
  badge: string;
  quote: string;
  color: string;
  explanation: string;
  proceduralSteps: string[];
  examRelevance: string;
}

export interface ShinobiRank {
  name: string;
  icon: string;
  powerKi: number;
  level: string;
  fillPercent: string;
}

export type ChampionId = 'vidyut' | 'astra' | 'nyaya' | 'sannin';

export interface ChampionArchetype {
  id: ChampionId;
  name: string;
  gender: 'Male' | 'Female';
  inspiration: string;
  icon: string;
  signatureHit: string;
  tacticalSkip: string;
  skipAnimationName: string;
  themeColor: string;
}

export interface WhisMatrixItem {
  id: string;
  category: 'Ages & Capacity' | 'Custody, Remand & Bail' | 'Trial & Procedure' | 'Corruption & Vigilance' | 'Economic & Special Laws';
  statute: string;
  section: string;
  keyMetric: string;
  operativeRule: string;
  prosecutionTrap: string;
}

// ============================================================================
// v2.0 DATA MODEL: UPSC DELHI APP (9 JAN 2027) 15-ACT & 30-DAY BATTLE PLAN
// ============================================================================

export type BattlePhase =
  | 'Phase 1: Foundation & Legacy-to-New Triage'
  | 'Phase 2: Heavy Trap & Special Acts'
  | 'Phase 3: Simulation & Viva';

export type PriorityTier =
  | 'Tier 1: Core Criminal & Evidence'
  | 'Tier 2: Constitution & Anti-Corruption'
  | 'Tier 3: Cyber, Corporate & Regulatory';

export type ActId =
  | 'bns-2023'
  | 'bnss-2023'
  | 'bsa-2023'
  | 'constitution'
  | 'pc-act-1988'
  | 'pmla-2002'
  | 'dspe-1946'
  | 'cvc-2003'
  | 'it-act-2000'
  | 'companies-2013'
  | 'competition-2002'
  | 'ep-act-1986'
  | 'contract-1872'
  | 'trademarks-1999'
  | 'gi-act-1999';

export interface TargetProvision {
  statute: string;
  provisions: string;
  legacy_mapping?: string;
}

export interface MissionTimeSplit {
  concept_and_trap: '55m Concept & Trap';
  mind_palace: '25m Mind Palace';
  mcq_drill_and_autopsy: '55m MCQ Drill & Autopsy';
  viva_edge: '15-30m Viva Edge';
}

export interface VivaAngle {
  question: string;
  key_prosecutorial_point: string;
}

export interface DayMission {
  id: string;
  day: number; // 30 down to 1
  countdown: string; // 'T-30' down to 'T-1'
  title: string;
  phase: BattlePhase;
  priority_tier: PriorityTier;
  act_ids: ActId[];
  target_provisions: TargetProvision[];
  time_split: MissionTimeSplit;
  mind_palace_room: number; // Room 1-10
  mind_palace_room_name: string;
  mind_palace_scene: string;
  yellow_rule: string; // Core Rule / Legacy-to-New Shift
  red_trap: string; // Proviso / Bar / Deadline / Exception
  viva_angle: VivaAngle; // Question + Key Prosecutorial Point
  xpReward: number;
  suggestedLevelIndex?: number;
}

export type MCQOptionKey = 'A' | 'B' | 'C' | 'D';

export interface MCQItem {
  id: string;
  day: number;
  countdown: string;
  topic: string;
  statute_ref: string;
  act_id?: ActId;
  question: string;
  options: Record<MCQOptionKey, string>;
  answer: MCQOptionKey;
  red_trap_analysis: string;
  yellow_memory_hook: string;
}

export interface SyllabusActMeta {
  id: ActId;
  shortName: string;
  fullName: string;
  legacyEquiv?: string;
  tier: PriorityTier;
  tierNumber: 1 | 2 | 3;
  targetDays: number[]; // Battle days (30 down to 1) covering this Act
  linkedArcIds?: string[]; // Legacy 8-Arc linkage for backward-compatible hydration
}

export interface FifteenActCoverageState {
  schemaVersion: 2;
  completedActIds: ActId[];
  completedBattleDays: number[]; // e.g., [30, 29]
  mcqAttemptedIds: string[];
  mcqCorrectIds: string[];
  lockedMindPalaceRooms: number[]; // Room 1-10 locked via 3-2-1 Recall Check
  lastUpdated: string;
}

export interface MindPalaceRoomData {
  roomNumber: number; // 1 to 10
  shortName: string;
  title: string;
  courtyardLocation: string;
  actsCovered: string[];
  sensoryScene: string;
  yellowRules: [string, string, string]; // 3 Core Rules / Legacy Shifts (#FACC15)
  redTraps: [string, string]; // 2 Statutory Traps / Bars (#EF4444)
  vivaPoint: {
    question: string;
    keyPoint: string;
  };
  suggestedLevelIndex: number;
}

export type RedTrapReason = 'wrong_answer' | 'lucky_guess';

export interface RedTrapEntry {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  statutoryReference: string;
  sourceArcTitle?: string;
  reason: RedTrapReason;
  selectedWrongIndex?: number;
  loggedAt: string; // ISO timestamp
  loggedBattleDay: number; // Battle day when logged (30 down to 1)
  retestTargetDay: number; // T-3 battle day target (Math.max(1, loggedBattleDay - 3))
  retestDueAt: string; // ISO timestamp (loggedAt + 3 days)
  consecutiveCorrectRecalls: number; // 0, 1, or 2; cleared only at >= 2
  cleared: boolean;
  clearedAt?: string;
  attemptsCount: number;
}

// ============================================================================
// v2.0 PHASES 4, 5 & 6: BATTLE TIMER, VIVA DOJO, STREAK BUFFER & SYNC
// ============================================================================

export type BattleBlockId = 'block1' | 'block2' | 'block3' | 'block4';

export interface DailyBattleTimerState {
  dateKey: string; // YYYY-MM-DD
  completedBlocks: BattleBlockId[];
  dailySignedIn: boolean;
  fullDayBonusAwarded: boolean;
  battleDayNumber: number;
}

export type VivaRating = 'crisp' | 'needs_sharpening';

export interface VivaBoardQuestion {
  id: string;
  number: number;
  category: string;
  statuteRef: string;
  question: string;
  modelAnswerPoints: string[];
  prosecutorStance: string;
  trapWarning: string;
}

export type ProsecutorRankTier =
  | 'Rust Breaker'
  | 'Statute Hunter'
  | 'Trap Neutralizer'
  | 'Courtroom Ready';

export interface ProsecutorRankInfo {
  tier: ProsecutorRankTier;
  dayRangeLabel: string;
  minBattleDay: number;
  maxBattleDay: number;
  badgeColor: string;
  tagline: string;
}

export interface FrictionBufferState {
  schemaVersion: 2;
  totalBufferDays: number; // 11
  bufferRemaining: number; // starts at 11
  lastActiveDate: string; // YYYY-MM-DD
  missedDaysStreak: number; // 0, 1, or >=2
  totalMissedCalendarDays: number;
  alertMode: 'none' | 'buffer_absorbed' | 'hard_reset';
  alertDismissedForDate?: string;
}

export interface GoogleSyncSettings {
  webAppUrl: string;
  apiKey: string;
  autoSyncTraps: boolean;
  autoSyncDayComplete: boolean;
  lastSyncedAt?: string;
  lastSyncStatus: 'idle' | 'synced' | 'offline_fallback' | 'error';
  lastSyncMessage?: string;
}



