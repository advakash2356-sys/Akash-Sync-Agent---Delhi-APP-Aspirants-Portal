/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VivaBoardQuestion, VivaRating } from '../types';

export const VIVA_FRAMING_CHECKLIST = [
  { step: 1, label: '1. Issue', hint: 'Frame the crisp legal or prosecutorial controversy in 10 seconds.' },
  { step: 2, label: '2. Exact Section', hint: 'Cite the exact BNS/BNSS/BSA/Special Act provision + legacy IPC/CrPC/IEA bridge.' },
  { step: 3, label: '3. Proviso/Precedent', hint: 'Anchor with the controlling proviso, statutory bar, or Supreme Court ratio.' },
  { step: 4, label: "4. Prosecutor's Stance", hint: 'Close with your balanced officer-of-court action as Delhi APP.' },
] as const;

export const PROSECUTOR_VIVA_QUESTIONS: VivaBoardQuestion[] = [
  {
    id: 'viva-01',
    number: 1,
    category: 'Prosecutorial Independence',
    statuteRef: 'BNSS s. 19 / CrPC s. 25',
    question: 'An Investigating Officer pressures you to oppose bail on weak facts to "protect police prestige." How do you respond as an Assistant Public Prosecutor?',
    modelAnswerPoints: [
      'Clarify that under BNSS s. 19 (CrPC s. 25), an APP is an independent officer of the Court under the Directorate of Prosecution—not a mouthpiece of the police.',
      'Cite Shiv Kumar v. Hukam Chand & Hitendra Vishnu Thakur: a prosecutor owes primary fidelity to fairness, truth, and justice, not conviction at any cost.',
      'Evaluate objective bail factors: prima facie material, flight risk, witness tampering, and statutory compliance under BNSS s. 35 / Arnesh Kumar.',
      'Document legal infirmities in writing for the Directorate/IO while making candid, legally sustainable submissions before the Magistrate.',
    ],
    prosecutorStance: 'Firmly decline untenable factual claims; assist the Court candidly while guiding the IO to cure evidentiary gaps lawfully.',
    trapWarning: 'Never say "I always blindly support the police" or "I concede bail unilaterally without checking the case diary."',
  },
  {
    id: 'viva-02',
    number: 2,
    category: 'Withdrawal from Prosecution',
    statuteRef: 'BNSS s. 360 / CrPC s. 321',
    question: 'The State Government directs you in writing to withdraw a politically sensitive prosecution. Can you file the withdrawal application automatically?',
    modelAnswerPoints: [
      'Under BNSS s. 360 (CrPC s. 321), withdrawal requires the independent application of mind by the Public Prosecutor AND consent of the Court.',
      'Note the critical BNSS s. 360 proviso: no Court shall allow withdrawal without giving an opportunity of being heard to the victim.',
      'Cite Sheonandan Paswan v. State of Bihar & State of Kerala v. K. Ajith: executive instructions cannot override the prosecutor’s statutory discretion; withdrawal must serve public justice.',
      'Also check Central/DSPE sanction proviso where the offence relates to Central law/property or was investigated by Delhi Special Police Establishment.',
    ],
    prosecutorStance: 'Independently scrutinize the record for bona fide public interest; refuse mechanical filing and ensure victim hearing compliance.',
    trapWarning: 'Do not miss the brand-new BNSS s. 360 mandatory victim right-to-be-heard proviso.',
  },
  {
    id: 'viva-03',
    number: 3,
    category: 'Digital & Electronic Evidence',
    statuteRef: 'BSA s. 63 / IEA s. 65B',
    question: 'A key CCTV clip of an assault is produced in a pen drive without a Section 63 BSA certificate. How will you salvage admissibility during trial?',
    modelAnswerPoints: [
      'Under BSA s. 63 (IEA s. 65B) and Arjun Panditrao Khotkar (2020), a certificate is a mandatory condition precedent for secondary electronic records.',
      'Highlight the BSA s. 63(4)(c) upgrade: the certificate now requires dual sign-off—the person in charge of the computer/device AND an expert, alongside hash value verification (Schedule format).',
      'Distinguish primary electronic evidence (BSA s. 57 Explanations): if the original DVR/device itself is produced, no s. 63 certificate is required.',
      'Remedial strategy: seek leave of Court before trial closes to summon the lawful custodian/expert under BNSS s. 94/348 (CrPC s. 91/311) to supply the s. 63 certificate.',
    ],
    prosecutorStance: 'Move promptly to summon the original DVR or cure the s. 63(4) certificate with hash value before prosecution evidence closes.',
    trapWarning: 'Avoid claiming s. 63 is needed even when the original device is produced, or forgetting the BSA Schedule expert signature.',
  },
  {
    id: 'viva-04',
    number: 4,
    category: 'Anti-Corruption & Sanction',
    statuteRef: 'PC Act s. 17A & s. 19',
    question: 'Defense argues a trap case against a municipal officer is void because prior approval under Section 17A PC Act was not taken before laying the trap. How will you counter?',
    modelAnswerPoints: [
      'Quote the express Proviso to Section 17A(1) of the Prevention of Corruption Act, 1988 (2018 Amendment).',
      'Prior approval is NOT required in cases involving arrest of a person on the spot on the charge of accepting or attempting to accept any undue advantage (trap cases).',
      'Distinguish Section 17A (pre-enquiry/investigation bar for decisions/recommendations) from Section 19 (pre-cognizance sanction bar for trial, mandatory even for retired public servants post-2018).',
      'Verify that valid Section 19 prosecution sanction was obtained prior to cognizance and preserve the statutory presumption under Section 20 once demand and acceptance are proved.',
    ],
    prosecutorStance: 'Invoke the s. 17A spot-arrest proviso cleanly while establishing conscious demand + acceptance (Neeraj Dutta 2022) to trigger s. 20 presumption.',
    trapWarning: 'Do not confuse Section 17A (investigation stage) with Section 19 (cognizance stage), or forget Neeraj Dutta on circumstantial proof of demand.',
  },
  {
    id: 'viva-05',
    number: 5,
    category: 'FIR & Preliminary Enquiry',
    statuteRef: 'BNSS s. 173 / CrPC s. 154',
    question: 'When is a Preliminary Enquiry permissible under BNSS Section 173, and how does it codify or modify Lalita Kumari?',
    modelAnswerPoints: [
      'BNSS s. 173(1) mandates registration of cognizable FIRs (including Zero FIR & e-FIR signed within 3 days).',
      'BNSS s. 173(3) statutorily codifies Preliminary Enquiry for offences punishable with 3 years or more but less than 7 years, with prior permission of an officer not below DSP rank, completed within 14 days.',
      'Contrast with Lalita Kumari (2014): Lalita Kumari carved out category-based PE (matrimonial, commercial, corruption, medical negligence, abnormal delay); BNSS s. 173(3) introduces a punishment-slab gate (3 to <7 years).',
      'For offences punishable with 7+ years, mandatory immediate FIR registration applies without preliminary enquiry.',
    ],
    prosecutorStance: 'Scrutinize DSP permission and the strict 14-day clock under s. 173(3) so defense cannot exploit procedural delay.',
    trapWarning: 'Do not quote the old 7-day Lalita Kumari window instead of the statutory 14-day BNSS s. 173(3) timeline.',
  },
  {
    id: 'viva-06',
    number: 6,
    category: 'Hostile Witness Salvage',
    statuteRef: 'BSA s. 157 / IEA s. 154',
    question: 'Your star eyewitness turns hostile during examination-in-chief in a robbery trial. Does the prosecution case collapse?',
    modelAnswerPoints: [
      'No—under BSA s. 157(2) (IEA s. 154(2)), the testimony of a hostile witness is NOT effaced in toto; the credible portion corroborated by other evidence remains admissible.',
      'Seek Court permission under BSA s. 157(1) to put leading questions akin to cross-examination and confront the witness with prior s. 180/183 BNSS (161/164 CrPC) statements under BSA s. 148.',
      'Cite State of U.P. v. Ramesh Prasad Misra & Rajesh Yadav (2022): Courts can rely on parts of hostile testimony corroborated by forensic, CCTV, recovery (BSA s. 23 proviso), or medical evidence.',
      'Consider moving for witness protection or perjury proceedings (BNSS s. 379) only where deliberate fabrication is established.',
    ],
    prosecutorStance: 'Methodically salvage admitted facts (presence, time, identity) and corroborate via electronic/forensic evidence rather than abandoning the trial.',
    trapWarning: 'Remember s. 180 BNSS (161 CrPC) statements are ONLY for contradiction, never substantive evidence.',
  },
  {
    id: 'viva-07',
    number: 7,
    category: 'Search, Seizure & Forensics',
    statuteRef: 'BNSS s. 105, s. 176(3) & s. 185',
    question: 'What mandatory safeguards under BNSS apply to search/seizure and crime-scene forensics, and what happens if the IO skips audio-video recording?',
    modelAnswerPoints: [
      'BNSS s. 105 mandates audio-video recording (preferably via mobile phone) of search and seizure processes and preparation of seizure lists, forwarded without delay to the Magistrate.',
      'BNSS s. 185(2) requires audio-video recording of search without warrant and forwarding copies to the Magistrate within 48 hours.',
      'BNSS s. 176(3) mandates forensic expert visit and videography at crime scenes for all offences punishable with 7 years or more.',
      'At trial, omission raises credibility/tampering challenges; prosecutor must lead independent panch witnesses, chain-of-custody seals, and explain bona fide technical constraints.',
    ],
    prosecutorStance: 'Audit s. 105/176(3)/185 compliance at charge-sheet scrutiny stage so remedial documentation and witness explanations are prepared before trial.',
    trapWarning: 'Recall the exact 48-hour forwarding deadline in BNSS s. 185(5) and the 7-year threshold in s. 176(3).',
  },
  {
    id: 'viva-08',
    number: 8,
    category: 'PMLA & Economic Offences',
    statuteRef: 'PMLA s. 3, s. 24 & s. 45',
    question: 'Explain the constitutional validity of the "twin conditions" for bail under Section 45 PMLA and what happens if the accused is acquitted in the scheduled offence.',
    modelAnswerPoints: [
      'Section 45(1) PMLA imposes twin bail bars: (i) opportunity to Public Prosecutor to oppose, and (ii) reasonable grounds to believe accused is not guilty and not likely to commit any offence while on bail.',
      'In Vijay Madanlal Choudhary (2022), the Supreme Court upheld the amended s. 45 twin conditions and reverse burden of proof under s. 24, noting the proviso relaxation for women, sick, infirm, or <₹1 crore.',
      'Crucially, money laundering (s. 3) is parasitic on a scheduled/predicate offence: if the accused is finally discharged or acquitted in the predicate offence, PMLA prosecution cannot survive.',
      'Note Manish Sisodia (2024) / Article 21 balance: prolonged incarceration without trial progress can override statutory bail rigor.',
    ],
    prosecutorStance: 'Press twin conditions rigorously on financial trail & proceeds of crime, while ensuring timely trial progress to avoid Article 21 bail dilution.',
    trapWarning: 'Do not forget the <₹1 crore / woman / sick / infirm proviso exception inside Section 45(1) PMLA.',
  },
  {
    id: 'viva-09',
    number: 9,
    category: 'Dying Declaration',
    statuteRef: 'BSA s. 26(a) / IEA s. 32(1)',
    question: 'Defense challenges a dying declaration because it lacks a doctor’s fitness certification and was recorded by a police officer instead of a Magistrate. How will you defend it?',
    modelAnswerPoints: [
      'Under BSA s. 26(a) (IEA s. 32(1)), a dying declaration is substantive evidence based on nemo moriturus praesumitur mentiri; corroboration is a rule of prudence, not law (Khushal Rao).',
      'Cite Laxman v. State of Maharashtra (5-Judge Bench, 2002): a doctor’s certificate of mental fitness is a rule of caution, NOT a mandatory legal requirement if the recorder proves the declarant was conscious and fit.',
      'No statutory bar prevents a police officer from recording a dying declaration when a Magistrate is unavailable, though Courts scrutinize it with greater care.',
      'If multiple dying declarations exist, prove consistency on material particulars (who caused the fatal injury) rather than minor discrepancies.',
    ],
    prosecutorStance: 'Lead testimony of the recorder + treating staff on conscious state of mind and corroborate with medical/scene evidence.',
    trapWarning: 'Never state that a Magistrate or doctor certificate is strictly mandatory by statute—Laxman (2002) settled the opposite.',
  },
  {
    id: 'viva-10',
    number: 10,
    category: 'Defective Investigation vs Fair Trial',
    statuteRef: 'BNSS s. 193(9) & s. 348',
    question: 'You notice glaring gaps in the police charge-sheet—missing CDRs and unexamined independent witnesses—right before framing of charge. What is your legal course?',
    modelAnswerPoints: [
      'Under BNSS s. 193(9) (CrPC s. 173(8)), further investigation is permissible; crucially, BNSS s. 193(9) proviso requires permission of the Court once trial has commenced, completed within 90 days (extendable by Court).',
      'Before charge, highlight evidentiary gaps to the Directorate/IO for supplementary report under s. 193(9) rather than rushing into a doomed trial.',
      'During trial, invoke BNSS s. 348 (CrPC s. 311) to summon essential witnesses/documents necessary for a just decision of the case.',
      'Cite Karnel Singh & C. Muniappan: defective investigation alone cannot automatically entitle an accused to acquittal if independent credible evidence proves guilt.',
    ],
    prosecutorStance: 'Proactively audit the brief pre-charge, move for time-bound s. 193(9) further investigation where needed, and protect victim justice.',
    trapWarning: 'Do not forget the new BNSS s. 193(9) 90-day timeline + Court-permission requirement for post-commencement further investigation.',
  },
  {
    id: 'viva-11',
    number: 11,
    category: 'Sanction & Deemed Sanction',
    statuteRef: 'BNSS s. 218 / CrPC s. 197',
    question: 'A public servant is accused of custodial torture and claims immunity for lack of prosecution sanction under BNSS s. 218. How do you argue against the bar, and what is new in BNSS s. 218?',
    modelAnswerPoints: [
      'BNSS s. 218 (CrPC s. 197) protects only acts having a "reasonable nexus" with discharge of official duty (Matajog Dobey / D. Devaraja).',
      'Custodial torture, extortion, or fabrication of false records bears ZERO nexus to official duty—therefore s. 218 sanction is NOT required.',
      'Highlight the major BNSS s. 218(1) Proviso reform: the Government must decide sanction requests within 120 days of receipt; failure triggers DEEMED SANCTION.',
      'Also cite the statutory exclusion: no sanction is needed for specified sexual/trafficking offences listed in the Explanation to s. 218.',
    ],
    prosecutorStance: 'Attack the "nexus with official duty" test first, and in borderline cases invoke the 120-day deemed sanction proviso cleanly.',
    trapWarning: 'Do not miss the brand-new 120-day Deemed Sanction rule in BNSS s. 218(1) Proviso (absent in legacy CrPC s. 197).',
  },
  {
    id: 'viva-12',
    number: 12,
    category: 'Cyber Crime & Special Laws',
    statuteRef: 'IT Act s. 66D, s. 79 & BNS s. 318',
    question: 'In an online phishing scam, can you charge the accused under both BNS s. 318 (Cheating) and IT Act s. 66D, or does the special law override BNS?',
    modelAnswerPoints: [
      'Cite Sharat Babu Digumarti v. Govt. of NCT of Delhi (2017): where an act is specifically covered by the IT Act (a special law with an overriding s. 81 clause), general IPC/BNS offences with identical ingredients cannot be invoked to bypass IT Act safeguards.',
      'However, distinct offences with non-overlapping ingredients (e.g., criminal conspiracy BNS s. 61, organized cyber fraud BNS s. 111, or separate forgery elements) can be prosecuted alongside IT Act charges (State of Maharashtra v. Sayyed Hassan).',
      'Preserve intermediary logs promptly under IT Act s. 67C & BNSS s. 94 notices, keeping s. 79 safe-harbour limits in mind.',
      'Ensure s. 63 BSA hash-verified certificates accompany all IP logs, bank trails, and server headers.',
    ],
    prosecutorStance: 'Frame distinct, non-duplicative charges respecting s. 81 IT Act supremacy while locking down intermediary & banking digital trails early.',
    trapWarning: 'Always distinguish Sharat Babu Digumarti (overlapping ingredients barred) from Sayyed Hassan (distinct ingredients permissible).',
  },
];

const VIVA_RATINGS_KEY_PREFIX = 'akash_sync_v2_viva_ratings_';
export const VIVA_RATINGS_UPDATED_EVENT = 'akash_v2_viva_ratings_updated';

export type VivaRatingsMap = Record<string, { rating: VivaRating; updatedAt: string }>;

export const getVivaRatings = (userEmail?: string): VivaRatingsMap => {
  if (typeof window === 'undefined') return {};
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  try {
    const raw = localStorage.getItem(`${VIVA_RATINGS_KEY_PREFIX}${cleanEmail}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const saveVivaRating = (
  userEmail: string | undefined,
  questionId: string,
  rating: VivaRating
): VivaRatingsMap => {
  const cleanEmail = (userEmail || 'guest').toLowerCase().trim();
  const current = getVivaRatings(cleanEmail);
  const next: VivaRatingsMap = {
    ...current,
    [questionId]: {
      rating,
      updatedAt: new Date().toISOString(),
    },
  };
  try {
    localStorage.setItem(`${VIVA_RATINGS_KEY_PREFIX}${cleanEmail}`, JSON.stringify(next));
  } catch (err) {
    console.error('Failed to persist Viva rating', err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(VIVA_RATINGS_UPDATED_EVENT, { detail: next }));
  }
  return next;
};

/**
 * Deterministically maps a Daily Mission concept/category to a matching
 * Prosecutor Viva Board Question for the inline Daily Viva Edge card.
 */
export const getVivaQuestionForConcept = (conceptId: string, category: string): VivaBoardQuestion => {
  const lower = `${conceptId} ${category}`.toLowerCase();
  if (lower.includes('evid') || lower.includes('bsa') || lower.includes('65b') || lower.includes('electron')) {
    return PROSECUTOR_VIVA_QUESTIONS[2]; // BSA s. 63
  }
  if (lower.includes('corrupt') || lower.includes('pc act') || lower.includes('sanction')) {
    return PROSECUTOR_VIVA_QUESTIONS[3]; // PC Act s. 17A/19
  }
  if (lower.includes('fir') || lower.includes('investig') || lower.includes('arrest')) {
    return PROSECUTOR_VIVA_QUESTIONS[4]; // BNSS s. 173
  }
  if (lower.includes('pmla') || lower.includes('econom') || lower.includes('bail')) {
    return PROSECUTOR_VIVA_QUESTIONS[7]; // PMLA s. 45
  }
  if (lower.includes('cyber') || lower.includes('it act') || lower.includes('cheat')) {
    return PROSECUTOR_VIVA_QUESTIONS[11]; // IT Act s. 66D
  }
  if (lower.includes('dying') || lower.includes('confess')) {
    return PROSECUTOR_VIVA_QUESTIONS[8]; // Dying declaration
  }
  // Stable hash fallback across all 12 questions
  let hash = 0;
  for (let i = 0; i < conceptId.length; i++) {
    hash = (hash * 31 + conceptId.charCodeAt(i)) % PROSECUTOR_VIVA_QUESTIONS.length;
  }
  return PROSECUTOR_VIVA_QUESTIONS[Math.abs(hash) % PROSECUTOR_VIVA_QUESTIONS.length];
};
