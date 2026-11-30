/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StudyChapter } from '../types';

export const DELHI_APP_CURRICULUM: StudyChapter[] = [
  // Bharatiya Nyaya Sanhita (BNS) 2023
  {
    id: 'bns-01',
    subject: 'Bharatiya Nyaya Sanhita (BNS)',
    code: 'BNS-CH1',
    title: 'General Exceptions & Right of Private Defence',
    keySections: 'Sections 14 – 44 BNS (Old Sec 76 – 106 IPC)',
    description: 'Involuntary intoxication, infancy, insanity (McNaghten rules), necessity, and private defence of body and property up to causing death.',
    importance: 'Critical',
    notebookNote: 'Review Section 37-44 BNS limits on causing death in defence of property.'
  },
  {
    id: 'bns-02',
    subject: 'Bharatiya Nyaya Sanhita (BNS)',
    code: 'BNS-CH2',
    title: 'Offences Affecting the Human Body: Culpable Homicide & Murder',
    keySections: 'Sections 100 – 113 BNS (Old Sec 299, 300, 302 IPC)',
    description: 'Statutory ingredients of Section 100 vs Section 101 BNS. Landmark addition of Section 103(2) mob lynching and hate crimes.',
    importance: 'Critical',
    notebookNote: 'Statutory directive: analyze drafting charge under S.103(2) BNS vs S.302/149 IPC.'
  },
  {
    id: 'bns-03',
    subject: 'Bharatiya Nyaya Sanhita (BNS)',
    code: 'BNS-CH3',
    title: 'Organised Crime, Terrorist Acts & Petty Organised Crime',
    keySections: 'Sections 111, 112 & 113 BNS (Newly Codified)',
    description: 'Inclusion of syndicate crime, cyber syndicates, land grabbing, and economic offences into general substantive criminal law.',
    importance: 'Critical',
    notebookNote: 'Examine requirements of 2+ previous charge-sheets in 10-year span.'
  },
  {
    id: 'bns-04',
    subject: 'Bharatiya Nyaya Sanhita (BNS)',
    code: 'BNS-CH4',
    title: 'Sexual Offences & Protection of Women & Children',
    keySections: 'Sections 63 – 79 BNS (Old Sec 375, 376 IPC)',
    description: 'Deceitful promise of marriage criminalization under Section 69 BNS, gang rape definitions, and minimum mandatory sentencing.',
    importance: 'Critical',
    notebookNote: 'Cross-reference with POCSO Act S. 29/30 presumptions.'
  },
  {
    id: 'bns-05',
    subject: 'Bharatiya Nyaya Sanhita (BNS)',
    code: 'BNS-CH5',
    title: 'Offences Against Property: Theft, Extortion, Robbery & Cheating',
    keySections: 'Sections 303 – 323 BNS (Old Sec 378, 383, 390, 420 IPC)',
    description: 'Distinction between extortion and robbery. Restructuring of Section 420 IPC into Section 318(4) BNS aggravated cheating.',
    importance: 'High',
    notebookNote: 'Check Mens rea at inception requirement for Section 318 BNS.'
  },
  {
    id: 'bns-06',
    subject: 'Bharatiya Nyaya Sanhita (BNS)',
    code: 'BNS-CH6',
    title: 'Inchoate Crimes & Offences Against the State',
    keySections: 'Sections 45 – 62, 147 – 158 BNS (Old Sec 120B, 124A IPC)',
    description: 'Abetment, criminal conspiracy, and Section 152 BNS acts endangering sovereignty replacing colonial sedition.',
    importance: 'High',
    notebookNote: 'Study constitutional bench parameters on overt acts for S.152.'
  },

  // Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023
  {
    id: 'bnss-01',
    subject: 'Bharatiya Nagarik Suraksha (BNSS)',
    code: 'BNSS-CH1',
    title: 'Information to Police, Zero FIR & Preliminary Enquiry (PE)',
    keySections: 'Section 173 BNSS (Old Sec 154 CrPC)',
    description: 'Statutory codification of Zero FIR, e-FIR, and 14-day mandatory Preliminary Enquiry for offences punishable with 3 to 7 years.',
    importance: 'Critical',
    notebookNote: 'Evaluate Lalita Kumari compliance vs statutory PE under S.173(3).'
  },
  {
    id: 'bnss-02',
    subject: 'Bharatiya Nagarik Suraksha (BNSS)',
    code: 'BNSS-CH2',
    title: 'Arrest, Handcuffs & Remand Timelines (Police Custody)',
    keySections: 'Sections 35 – 62, 187 BNSS (Old Sec 41, 167 CrPC)',
    description: 'Use of handcuffs under Section 43(3). Breakthrough police custody period of 15 days in parts during initial 40 or 60 days under S. 187.',
    importance: 'Critical',
    notebookNote: 'Key question in Delhi APP mains: Staggered police custody mechanics.'
  },
  {
    id: 'bnss-03',
    subject: 'Bharatiya Nagarik Suraksha (BNSS)',
    code: 'BNSS-CH3',
    title: 'Search, Seizure & Mandatory Audio-Video Recording',
    keySections: 'Sections 105, 107 BNSS (Old Sec 100, 102 CrPC)',
    description: 'Compulsory electronic recording of all searches and seizures on mobile devices, forwardable to Magistrate without delay.',
    importance: 'Critical',
    notebookNote: 'Defence challenges on Section 105 non-compliance and hash logs.'
  },
  {
    id: 'bnss-04',
    subject: 'Bharatiya Nagarik Suraksha (BNSS)',
    code: 'BNSS-CH4',
    title: 'Bail, Anticipatory Bail & Section 479 First-Time Offender Relief',
    keySections: 'Sections 478 – 484 BNSS (Old Sec 436, 437, 438, 436A CrPC)',
    description: 'Liberal bail for undertrials who completed 1/3 of max sentence under Section 479 BNSS; anticipatory bail factors.',
    importance: 'Critical',
    notebookNote: 'Prosecutor opposition grounds on habitual offenders under S.479.'
  },
  {
    id: 'bnss-05',
    subject: 'Bharatiya Nagarik Suraksha (BNSS)',
    code: 'BNSS-CH5',
    title: 'Charge-sheet Scrutiny, Cognizance & Framing of Charges',
    keySections: 'Sections 193, 210, 228, 251 BNSS (Old Sec 173, 190, 211, 228 CrPC)',
    description: 'Police report submission, 90-day progress updates to victims, cognizance rules, and judicial tests for prima facie charge framing.',
    importance: 'Critical',
    notebookNote: 'Sanjay Kumar Rai v. State of UP & Union of India v. Prafulla Samal standards.'
  },
  {
    id: 'bnss-06',
    subject: 'Bharatiya Nagarik Suraksha (BNSS)',
    code: 'BNSS-CH6',
    title: 'Transitional Section 531 BNSS Saving Clauses',
    keySections: 'Section 531 BNSS (Old Sec 484 CrPC)',
    description: 'Saving of pending investigations, appeals, and trials. Delhi High Court, Punjab & Haryana HC, and Supreme Court rulings on cut-off dates.',
    importance: 'Critical',
    notebookNote: 'Master Section 531 BNSS savings for pre-July 1, 2024 offences.'
  },

  // Bharatiya Sakshya Adhiniyam (BSA) 2023
  {
    id: 'bsa-01',
    subject: 'Bharatiya Sakshya Adhiniyam (BSA)',
    code: 'BSA-CH1',
    title: 'Relevancy of Facts & Doctrine of Res Gestae',
    keySections: 'Sections 3 – 16 BSA (Old Sec 5 – 16 IEA)',
    description: 'Facts forming part of same transaction (Res Gestae), conspiracy statements, motive, preparation, and previous conduct.',
    importance: 'High',
    notebookNote: 'Distinguish admissions from confessions under BSA S. 22-26.'
  },
  {
    id: 'bsa-02',
    subject: 'Bharatiya Sakshya Adhiniyam (BSA)',
    code: 'BSA-CH2',
    title: 'Electronic Evidence & Forensic Certification Regime',
    keySections: 'Sections 57, 61 – 63 BSA (Old Sec 65A, 65B IEA)',
    description: 'Primary vs secondary electronic records. Streamlined Section 63 certificate regime for WhatsApp, CCTV, emails, and forensic hashes.',
    importance: 'Critical',
    notebookNote: 'Arjun Panditrao Khotkar principles integrated in Section 63 Schedule.'
  },
  {
    id: 'bsa-03',
    subject: 'Bharatiya Sakshya Adhiniyam (BSA)',
    code: 'BSA-CH3',
    title: 'Burden of Proof & Statutory Presumptions',
    keySections: 'Sections 104 – 120 BSA (Old Sec 101 – 114A IEA)',
    description: 'General burden on prosecution vs special burden under S.109 BSA (fact especially within knowledge). Presumption as to dowry death S.117.',
    importance: 'Critical',
    notebookNote: 'Study interaction with special criminal statutes.'
  },
  {
    id: 'bsa-04',
    subject: 'Bharatiya Sakshya Adhiniyam (BSA)',
    code: 'BSA-CH4',
    title: 'Witness Examination, Hostile Witnesses & S. 148 Contradictions',
    keySections: 'Sections 140 – 165 BSA (Old Sec 137 – 165 IEA)',
    description: 'Examination-in-chief, cross-examination, refreshing memory, handling hostile witness under S.154 BSA, and putting previous statements.',
    importance: 'Critical',
    notebookNote: 'Tactics for public prosecutors in cross-examining court witnesses.'
  },

  // Special Criminal Statutes
  {
    id: 'spec-01',
    subject: 'Special Criminal Statutes',
    code: 'SPEC-CH1',
    title: 'POCSO Act 2012 & Presumptions of Guilt',
    keySections: 'Sections 3 – 12, 29, 30, 33 – 35 POCSO',
    description: 'Aggravated penetrative sexual assault, child-friendly court procedures, and mandatory statutory presumptions of culpable mental state.',
    importance: 'Critical',
    notebookNote: 'Prosecutor proof of foundational recovery prior to presumption.'
  },
  {
    id: 'spec-02',
    subject: 'Special Criminal Statutes',
    code: 'SPEC-CH2',
    title: 'NDPS Act 1985 & Search/Seizure Rigors',
    keySections: 'Sections 21, 22, 35, 37, 42, 50, 54 NDPS',
    description: 'Mandatory compliance with Section 50 search before Gazetted Officer, Section 42 information recording, twin conditions of bail under S.37.',
    importance: 'Critical',
    notebookNote: 'Vijaysinh Chandubha Jadeja & Baldev Singh constitutional bench.'
  },
  {
    id: 'spec-03',
    subject: 'Special Criminal Statutes',
    code: 'SPEC-CH3',
    title: 'Prevention of Corruption Act 1988 (PoCA) & Sanction',
    keySections: 'Sections 7, 13, 17A, 19, 20 PoCA',
    description: 'Demand and acceptance of illegal gratification, Section 17A previous police approval, Section 19 sanction, and Section 20 legal presumption.',
    importance: 'Critical',
    notebookNote: 'Neeraj Dutta v. State (NCT of Delhi) constitution bench proof of demand.'
  },
  {
    id: 'spec-04',
    subject: 'Special Criminal Statutes',
    code: 'SPEC-CH4',
    title: 'Delhi Police Act 1978 & Special Local Regulations',
    keySections: 'Sections 28, 47, 53, 66, 93 Delhi Police Act',
    description: 'Powers of Commissioner of Police, externment proceedings under Section 47, public nuisance, and regulatory control over public assemblies in Delhi.',
    importance: 'High',
    notebookNote: 'Frequently tested in Delhi APP state-specific paper.'
  }
];
