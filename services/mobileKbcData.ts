/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * AppiX Mobile-First Spatial KBC Engine — Data & Local Persistence
 * Storage key: appix_mobile_kbc_v1
 * 20 authentic Delhi APP exam MCQs across 5 Floors (including Floor 5 Rose-Crimson Boss Ring).
 */

export type KbcHunterRank = 'E-RANK' | 'D-RANK' | 'C-RANK' | 'B-RANK' | 'A-RANK' | 'S-RANK';

export interface MobileKbcQuestion {
  id: string;
  floorNumber: number;
  sectionTag: string;
  oldVsNewBridge: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  oneLineRule: string;
}

export interface MobileKbcFloor {
  floorNumber: number;
  codeName: string;
  shortTitle: string;
  subtitle: string;
  isBossFloor: boolean;
  sprintMinutes: number;
  questions: MobileKbcQuestion[];
}

export interface MobileKbcState {
  level: number;
  xp: number;
  rank: KbcHunterRank;
  streakDays: number;
  unlockedFloor: number;
  shadowMistakes: string[]; // Array of MobileKbcQuestion IDs
  completedFloors: number[];
  lastPlayedDate: string;
}

export const APPIX_MOBILE_KBC_STORAGE_KEY = 'appix_mobile_kbc_v1';
export const MOBILE_KBC_UPDATED_EVENT = 'appix_mobile_kbc_updated';

export const MOBILE_KBC_FLOORS: MobileKbcFloor[] = [
  {
    floorNumber: 1,
    codeName: 'FLOOR 1 • BNSS ARREST',
    shortTitle: 'BNSS Arrest & Remand',
    subtitle: '4 Questions • 2 Min Sprint',
    isBossFloor: false,
    sprintMinutes: 2,
    questions: [
      {
        id: 'kbc-f1-q1',
        floorNumber: 1,
        sectionTag: 'BNSS §35(7)',
        oldVsNewBridge: 'CrPC §41 (No age/infirmity DySP bar) ↔ BNSS §35(7) (Mandatory DySP prior permission)',
        question: 'Under BNSS Sec. 35(7), prior DySP permission is mandatory to arrest an infirm person or person aged over 60 if punishment is:',
        options: [
          'Less than 3 years',
          'Less than 7 years',
          'Up to 10 years',
          'Non-cognizable only',
        ],
        correctIndex: 0,
        oneLineRule: 'BNSS §35(7) bars arrest of infirm or >60 yr persons without DySP rank permission for offences punishable < 3 years.',
      },
      {
        id: 'kbc-f1-q2',
        floorNumber: 1,
        sectionTag: 'BNSS §187(2)',
        oldVsNewBridge: 'CrPC §167 (Police remand strictly in first 15 days) ↔ BNSS §187(2) (15 days staggered in first 40/60 days)',
        question: 'Under BNSS Sec. 187(2), maximum 15 days police custody can be authorized in parts during the initial:',
        options: [
          '15 days only from arrest',
          '30 days for all offences',
          '40 days or 60 days out of 60/90-day period',
          'Full 90 days without restriction',
        ],
        correctIndex: 2,
        oneLineRule: 'BNSS §187(2) allows staggered 15-day police custody across the first 40 days (60d limit) or 60 days (90d limit).',
      },
      {
        id: 'kbc-f1-q3',
        floorNumber: 1,
        sectionTag: 'BNSS §43(3)',
        oldVsNewBridge: 'CrPC §46 (No express statutory handcuff list) ↔ BNSS §43(3) (Enumerated heinous offences allow handcuffs)',
        question: 'Under BNSS Sec. 43(3), police may use handcuffs during arrest for a habitual offender or person accused of:',
        options: [
          'Any bailable offence under BNS',
          'Organized crime, terrorist act, acid attack, or murder',
          'Defamation or simple hurt only',
          'Any non-cognizable complaint',
        ],
        correctIndex: 1,
        oneLineRule: 'BNSS §43(3) permits handcuffs considering nature/gravity for habitual offenders or listed grave crimes like terror/murder.',
      },
      {
        id: 'kbc-f1-q4',
        floorNumber: 1,
        sectionTag: 'BNSS §58',
        oldVsNewBridge: 'CrPC §57 (24-hour Magistrate production) ↔ BNSS §58 (24 hours excluding journey, regardless of jurisdiction)',
        question: 'Under BNSS Sec. 58, an arrested person without warrant must be produced before a Magistrate within 24 hours:',
        options: [
          'Including total journey time',
          'Excluding necessary journey time from place of arrest',
          'Only if arrest is for > 7 years offence',
          'Within 48 hours on court holidays',
        ],
        correctIndex: 1,
        oneLineRule: 'BNSS §58 mandates production within 24 hours excluding journey time, matching Art. 22(2) constitutional safeguard.',
      },
    ],
  },
  {
    floorNumber: 2,
    codeName: 'FLOOR 2 • BNS BODY & PROPERTY',
    shortTitle: 'BNS Offences & Penalties',
    subtitle: '4 Questions • 2 Min Sprint',
    isBossFloor: false,
    sprintMinutes: 2,
    questions: [
      {
        id: 'kbc-f2-q1',
        floorNumber: 2,
        sectionTag: 'BNS §103(2)',
        oldVsNewBridge: 'IPC §302 (No separate mob lynching sub-section) ↔ BNS §103(2) (Distinct Mob Lynching punishment)',
        question: 'Mob lynching murder under BNS Sec. 103(2) requires a group acting in concert on discriminatory grounds numbering at least:',
        options: [
          '3 or more persons',
          '5 or more persons',
          '7 or more persons',
          '10 or more persons',
        ],
        correctIndex: 1,
        oneLineRule: 'BNS §103(2) applies when 5 or more persons commit murder on race, caste, community, sex, or language grounds.',
      },
      {
        id: 'kbc-f2-q2',
        floorNumber: 2,
        sectionTag: 'BNS §304',
        oldVsNewBridge: 'IPC §379 (Snatching charged as theft) ↔ BNS §304 (Independent offence of Snatching)',
        question: 'BNS Sec. 304 introduces the standalone offence of "Snatching" (sudden forcible seizing of movable property) punishable up to:',
        options: [
          '1 year imprisonment only',
          '3 years imprisonment and fine',
          '7 years rigorous imprisonment',
          'Community service only',
        ],
        correctIndex: 1,
        oneLineRule: 'BNS §304 creates snatching as a distinct offence punishable with imprisonment up to 3 years AND fine.',
      },
      {
        id: 'kbc-f2-q3',
        floorNumber: 2,
        sectionTag: 'BNS §303(2)',
        oldVsNewBridge: 'IPC §379 (No community service for petty theft) ↔ BNS §303(2) Proviso (Community service if < ₹5,000 restored)',
        question: 'Under BNS Sec. 303(2) Proviso, first-time theft attracts community service ONLY when stolen property is restored and valued below:',
        options: [
          '₹1,000',
          '₹5,000',
          '₹10,000',
          '₹25,000',
        ],
        correctIndex: 1,
        oneLineRule: 'BNS §303(2) Proviso allows community service strictly for first conviction where property < ₹5,000 is returned/restored.',
      },
      {
        id: 'kbc-f2-q4',
        floorNumber: 2,
        sectionTag: 'BNS §106(2)',
        oldVsNewBridge: 'IPC §304A (Max 2 years for rash driving death) ↔ BNS §106(2) (Hit-and-run without reporting: up to 10 years)',
        question: 'Under BNS Sec. 106(2), escaping after causing death by rash driving without reporting to police/Magistrate carries imprisonment up to:',
        options: [
          '2 years',
          '5 years',
          '7 years',
          '10 years and fine',
        ],
        correctIndex: 3,
        oneLineRule: 'BNS §106(2) prescribes up to 10 years and fine for hit-and-run failing to report soon after the incident.',
      },
    ],
  },
  {
    floorNumber: 3,
    codeName: 'FLOOR 3 • BSA DIGITAL PROOF',
    shortTitle: 'BSA Electronic Evidence',
    subtitle: '4 Questions • 2 Min Sprint',
    isBossFloor: false,
    sprintMinutes: 2,
    questions: [
      {
        id: 'kbc-f3-q1',
        floorNumber: 3,
        sectionTag: 'BSA §63(4)',
        oldVsNewBridge: 'IEA §65B(4) (Single custodian certificate) ↔ BSA §63(4) (Schedule Part A + Part B Expert + Hash Value)',
        question: 'Under BSA Sec. 63(4), admissibility of secondary electronic records requires a Schedule certificate signed by the custodian AND:',
        options: [
          'An investigating sub-inspector',
          'An expert (Part B) with hash value verification',
          'A Judicial Magistrate First Class',
          'Two independent panch witnesses',
        ],
        correctIndex: 1,
        oneLineRule: 'BSA §63(4) mandates the prescribed Schedule certificate signed by both the person in charge (Part A) and an Expert (Part B).',
      },
      {
        id: 'kbc-f3-q2',
        floorNumber: 3,
        sectionTag: 'BSA §57 Expl. 4',
        oldVsNewBridge: 'IEA §62 (No digital primary explanations) ↔ BSA §57 Expl. 4–7 (Primary electronic records)',
        question: 'Under BSA Sec. 57 Explanation 4, when an electronic record is created or stored simultaneously in multiple files, each file is:',
        options: [
          'Secondary evidence needing §63 certificate',
          'Hearsay unless notarized',
          'Primary evidence in itself',
          'Inadmissible without server logs',
        ],
        correctIndex: 2,
        oneLineRule: 'BSA §57 Expl. 4 elevates simultaneously stored electronic files and properly produced video recordings to Primary Evidence.',
      },
      {
        id: 'kbc-f3-q3',
        floorNumber: 3,
        sectionTag: 'BSA §23(2) Proviso',
        oldVsNewBridge: 'IEA §27 (Standalone discovery proviso) ↔ BSA §23(2) Proviso (Merged with police confession bar)',
        question: 'Under BSA Sec. 23(2) Proviso, information from an accused in police custody is admissible strictly to the extent it:',
        options: [
          'Confesses motive for the crime',
          'Distinctly relates to a fact thereby discovered',
          'Implicates a co-accused on video',
          'Is signed in presence of a constable',
        ],
        correctIndex: 1,
        oneLineRule: 'BSA §23(2) Proviso preserves the IEA §27 discovery doctrine: only information distinctly leading to fact discovery is proved.',
      },
      {
        id: 'kbc-f3-q4',
        floorNumber: 3,
        sectionTag: 'BSA §39(2)',
        oldVsNewBridge: 'IEA §45A (Examiner of Electronic Evidence) ↔ BSA §39(2) (Digital forensic expert opinion)',
        question: 'Under BSA Sec. 39(2), when a court forms an opinion on information stored in any computer resource, whose opinion is relevant?',
        options: [
          'Examiner of Electronic Evidence under §79A IT Act',
          'Any software developer with a B.Tech degree',
          'The Station House Officer',
          'The complainant’s telecom agent',
        ],
        correctIndex: 0,
        oneLineRule: 'BSA §39(2) makes the opinion of a Central Govt-notified Examiner of Electronic Evidence (§79A IT Act) a relevant fact.',
      },
    ],
  },
  {
    floorNumber: 4,
    codeName: 'FLOOR 4 • SPECIAL ACTS',
    shortTitle: 'PC Act, PMLA & NDPS',
    subtitle: '4 Questions • 2 Min Sprint',
    isBossFloor: false,
    sprintMinutes: 2,
    questions: [
      {
        id: 'kbc-f4-q1',
        floorNumber: 4,
        sectionTag: 'PC Act §17A',
        oldVsNewBridge: 'PC Act 1988 (Pre-2018 no prior inquiry bar) ↔ PC Act §17A Proviso (No approval needed for live traps)',
        question: 'Prior approval under Sec. 17A of the Prevention of Corruption Act is NOT required when a public servant is:',
        options: [
          'Drafting an official tender recommendation',
          'Arrested on the spot accepting undue advantage (trap case)',
          'Retired for more than 2 years',
          'Summoned in a departmental vigilance audit',
        ],
        correctIndex: 1,
        oneLineRule: 'PC Act §17A Proviso expressly exempts on-the-spot bribery trap arrests from prior governmental approval.',
      },
      {
        id: 'kbc-f4-q2',
        floorNumber: 4,
        sectionTag: 'PC Act §19(1)',
        oldVsNewBridge: 'PC Act 1988 (No fixed sanction deadline) ↔ 2018 Amendment Proviso (3 months + 1 month max)',
        question: 'Under the Proviso to Sec. 19(1) PC Act, the sanctioning authority must endeavour to convey its decision within:',
        options: [
          '30 days flat',
          '3 months, extendable by 1 month for recorded reasons',
          '6 months non-extendable',
          '180 days from FIR',
        ],
        correctIndex: 1,
        oneLineRule: 'Sec. 19(1) PC Act Proviso fixes 3 months (plus 1 month extension for legal consultation) for prosecution sanction.',
      },
      {
        id: 'kbc-f4-q3',
        floorNumber: 4,
        sectionTag: 'PMLA §45(1)',
        oldVsNewBridge: 'Twin Bail Conditions ↔ PMLA §45(1) Proviso (4 statutory bail exemption keys)',
        question: 'Stringent twin bail conditions under PMLA Sec. 45(1) may be relaxed if the alleged money-laundering amount is below:',
        options: [
          '₹50 Lakhs',
          '₹1 Crore',
          '₹5 Crore',
          '₹10 Crore',
        ],
        correctIndex: 1,
        oneLineRule: 'PMLA §45(1) Proviso exempts accused <16 yrs, woman, sick/infirm, or accused of laundering < ₹1 Crore from twin bars.',
      },
      {
        id: 'kbc-f4-q4',
        floorNumber: 4,
        sectionTag: 'PMLA §5(1)',
        oldVsNewBridge: 'ED Attachment Window ↔ PMLA §5(1) & §8 (180-day provisional ceiling)',
        question: 'A provisional attachment order of proceeds of crime passed by the ED under PMLA Sec. 5(1) remains valid for a maximum of:',
        options: [
          '60 days',
          '90 days',
          '180 days',
          '365 days',
        ],
        correctIndex: 2,
        oneLineRule: 'PMLA §5(1) caps provisional attachment at 180 days unless confirmed by the Adjudicating Authority under §8.',
      },
    ],
  },
  {
    floorNumber: 5,
    codeName: 'BOSS FLOOR 5 • TRIAL & TRANSITION',
    shortTitle: 'Prosecutor Boss Trial',
    subtitle: '4 Boss Qs • Crimson Ring',
    isBossFloor: true,
    sprintMinutes: 2,
    questions: [
      {
        id: 'kbc-f5-q1',
        floorNumber: 5,
        sectionTag: 'BNSS §531',
        oldVsNewBridge: 'CrPC §374 Appeal ↔ BNSS §415 & §531(2)(a) (Post-July 1, 2024 filings)',
        question: 'Under BNSS Sec. 531(2)(a) & Abdul Khader (2024), a criminal appeal filed on 15 Aug 2024 against a pre-July 2024 conviction is governed by:',
        options: [
          'CrPC §374 exclusively',
          'BNSS §415 (new procedural code)',
          'Art. 136 Special Leave only',
          'High Court Inherent Writ rules',
        ],
        correctIndex: 1,
        oneLineRule: 'Pending trials stay under CrPC, but any fresh appeal filed on/after 1 July 2024 is instituted under BNSS §415.',
      },
      {
        id: 'kbc-f5-q2',
        floorNumber: 5,
        sectionTag: 'BNSS §360',
        oldVsNewBridge: 'CrPC §321 (Withdrawal without victim hearing) ↔ BNSS §360 Proviso (Mandatory victim hearing)',
        question: 'Before a Court consents to a Public Prosecutor withdrawing from prosecution under BNSS Sec. 360, it MUST:',
        options: [
          'Obtain Home Secretary approval',
          'Give the victim an opportunity of being heard',
          'Convict the complainant first',
          'Wait 60 days after charge-sheet',
        ],
        correctIndex: 1,
        oneLineRule: 'BNSS §360 Proviso adds a mandatory safeguard: no withdrawal from prosecution without giving the victim a hearing.',
      },
      {
        id: 'kbc-f5-q3',
        floorNumber: 5,
        sectionTag: 'BNSS §173(1)',
        oldVsNewBridge: 'CrPC §154 (Territorial FIR resistance) ↔ BNSS §173(1) (Zero FIR & e-FIR signed in 3 days)',
        question: 'When an e-FIR is sent electronically under BNSS Sec. 173(1)(ii), it is taken on record once signed by the informant within:',
        options: [
          '24 hours',
          '3 days',
          '7 days',
          '14 days',
        ],
        correctIndex: 1,
        oneLineRule: 'BNSS §173(1)(ii) statutorily codifies Zero FIR and requires electronic information to be signed within 3 days.',
      },
      {
        id: 'kbc-f5-q4',
        floorNumber: 5,
        sectionTag: 'BNSS §176(3)',
        oldVsNewBridge: 'CrPC §157 (Discretionary forensics) ↔ BNSS §176(3) (Mandatory forensic visit for ≥ 7 yrs offences)',
        question: 'Under BNSS Sec. 176(3), a forensic expert scene visit and videography are MANDATORY for all offences punishable with imprisonment of:',
        options: [
          '3 years or more',
          '5 years or more',
          '7 years or more',
          'Death penalty only',
        ],
        correctIndex: 2,
        oneLineRule: 'BNSS §176(3) mandates forensic team scene inspection and videography for every offence punishable with 7 years or more.',
      },
    ],
  },
];

export const ALL_MOBILE_KBC_QUESTIONS: MobileKbcQuestion[] = MOBILE_KBC_FLOORS.flatMap(
  (f) => f.questions
);

export function computeKbcRank(level: number): KbcHunterRank {
  if (level >= 80) return 'S-RANK';
  if (level >= 55) return 'A-RANK';
  if (level >= 35) return 'B-RANK';
  if (level >= 20) return 'C-RANK';
  if (level >= 8) return 'D-RANK';
  return 'E-RANK';
}

export function getDefaultMobileKbcState(): MobileKbcState {
  return {
    level: 1,
    xp: 0,
    rank: 'E-RANK',
    streakDays: 3,
    unlockedFloor: 1,
    // Pre-seeded with 4 iconic high-trap Delhi APP questions so [👻 4] is immediately playable
    shadowMistakes: ['kbc-f1-q1', 'kbc-f1-q2', 'kbc-f2-q1', 'kbc-f3-q1'],
    completedFloors: [],
    lastPlayedDate: new Date().toISOString().slice(0, 10),
  };
}

export function loadMobileKbcState(): MobileKbcState {
  if (typeof window === 'undefined') return getDefaultMobileKbcState();
  try {
    const raw = localStorage.getItem(APPIX_MOBILE_KBC_STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultMobileKbcState();
      localStorage.setItem(APPIX_MOBILE_KBC_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<MobileKbcState>;
    const defaults = getDefaultMobileKbcState();
    const level = Math.max(1, Math.min(100, Number(parsed.level) || defaults.level));
    return {
      level,
      xp: Math.max(0, Number(parsed.xp) || 0),
      rank: computeKbcRank(level),
      streakDays: Math.max(1, Number(parsed.streakDays) || defaults.streakDays),
      unlockedFloor: Math.max(1, Math.min(MOBILE_KBC_FLOORS.length, Number(parsed.unlockedFloor) || 1)),
      shadowMistakes: Array.isArray(parsed.shadowMistakes)
        ? parsed.shadowMistakes.filter((id): id is string => typeof id === 'string')
        : defaults.shadowMistakes,
      completedFloors: Array.isArray(parsed.completedFloors)
        ? parsed.completedFloors.filter((n): n is number => typeof n === 'number')
        : [],
      lastPlayedDate: typeof parsed.lastPlayedDate === 'string' ? parsed.lastPlayedDate : defaults.lastPlayedDate,
    };
  } catch {
    return getDefaultMobileKbcState();
  }
}

export function saveMobileKbcState(state: MobileKbcState): MobileKbcState {
  const normalized: MobileKbcState = {
    ...state,
    level: Math.max(1, Math.min(100, state.level)),
    rank: computeKbcRank(Math.max(1, Math.min(100, state.level))),
    unlockedFloor: Math.max(1, Math.min(MOBILE_KBC_FLOORS.length, state.unlockedFloor)),
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(APPIX_MOBILE_KBC_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore quota errors
    }
    window.dispatchEvent(new CustomEvent(MOBILE_KBC_UPDATED_EVENT, { detail: normalized }));
  }
  return normalized;
}
