/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MindPalaceRoomData } from '../types';

export const PROSECUTOR_COURTYARD_ROOMS: MindPalaceRoomData[] = [
  {
    roomNumber: 1,
    shortName: 'Front Gate',
    title: 'Room 1: Front Gate / Constitution',
    courtyardLocation: 'Main Marble Archway & Constitutional Pillar Gate',
    actsCovered: ['Constitution of India', 'Arts. 14, 19, 20–22, 32, 72/161, 226, 239AA'],
    sensoryScene:
      'Step through the towering red-sandstone Front Gate of the Prosecutor’s Courtyard. Three luminous marble pillars flank the turnstile: Pillar 20(1) deflects retroactive criminal statutes, Pillar 20(2) slams shut on double punishment, and Pillar 20(3) shatters narco-coercion wires. Overhead, a glowing NCT Delhi map under Art. 239AA locks Entries 1 (Public Order), 2 (Police), and 18 (Land) in a Union steel vault.',
    yellowRules: [
      'Art. 20(1) bars retroactive substantive offences/enhanced penalties (IPC applies to pre-1 July 2024 acts), while procedural changes apply prospectively/immediately unless vested rights are affected.',
      'Art. 20(2) protects against double prosecution AND punishment before a court/judicial tribunal; Art. 226 High Court writ power is wider than Art. 32 Supreme Court jurisdiction (covers both FRs and ordinary legal rights).',
      'Art. 239AA(3)(a) empowers the NCT Delhi Assembly across State & Concurrent Lists EXCEPT Entries 1 (Public Order), 2 (Police), and 18 (Land).',
    ],
    redTraps: [
      'STATUTORY BAR TRAP: Art. 20(2) does NOT bar a departmental disciplinary inquiry after acquittal OR prosecution after customs confiscation (Maqbool Hussain); Art. 20(3) does NOT bar voice samples (Ritesh Sinha) or handwriting/DNA specimens (Kathi Kalu Oghad).',
      'CLEMENCY TRAP: Governor (Art. 161) CANNOT pardon a death sentence or court-martial sentence (exclusive to President under Art. 72), yet Governor CAN suspend, remit, or commute a death sentence under Art. 161 read with BNSS S.474.',
    ],
    vivaPoint: {
      question: 'Does compelling an accused to give a voice sample during Delhi Police investigation violate Article 20(3)?',
      keyPoint:
        'No — per Ritesh Sinha v. State of UP (2019) & Kathi Kalu Oghad, biometric/voice samples are physical comparison data, not testimonial compulsion, and a Judicial Magistrate may authorize voice sampling.',
    },
    suggestedLevelIndex: 7,
  },
  {
    roomNumber: 2,
    shortName: 'BNS Armoury',
    title: 'Room 2: Penal Armoury (BNS Foundations & Organized Crime)',
    courtyardLocation: 'West Courtyard Wing — Statutory Scales & Restorative Seals',
    actsCovered: ['BNS, 2023 (ex-IPC, 1860)', 'S.1–62, S.111–113'],
    sensoryScene:
      'Inside the vaulted Armoury, six amber-gold restorative medallions hover above the S.4(f) Community Service anvil. Two crystal gates measure juvenile liability—Gate <7 (S.20 diamond barrier) and Gate 7–12 (S.21 maturity glass). In the far corner, two reinforced steel chests labeled S.111 (Organized Crime) and S.113 (Terrorist Act) require an SP-rank silver key to open.',
    yellowRules: [
      'IPC S.53 → BNS S.4(f) introduces Community Service for exactly 6 minor offences (S.202, S.209, S.226, S.303(2) proviso sub-₹5k first-time theft, S.355, S.356(2)); IPC S.82–83 → BNS S.20–21 preserve Doli Incapax gates.',
      'IPC S.120A/B → BNS S.61 unifies Criminal Conspiracy; BNS S.48 newly covers abetment outside India for offences committed within India.',
      'BNS S.111 (Organized Crime), S.112 (Petty Organized Crime), and S.113 (Terrorist Act) codify syndicate & terror offences directly into the general penal code.',
    ],
    redTraps: [
      'COMMUNITY SERVICE TRAP: Community Service CANNOT be awarded for rash driving (S.281) or simple hurt — strictly restricted to the 6 codified offences, and S.303(2) proviso requires value <₹5,000 + first conviction + return/restoration of property.',
      'SYNDICATE & SANCTION TRAP: S.111 Organized Crime requires "continuing unlawful activity" (>1 chargesheet in preceding 10 years where court took cognizance); under S.113 Explanation, an officer not below SP rank decides whether to register under BNS S.113 or UAPA.',
    ],
    vivaPoint: {
      question: 'When should a Delhi APP recommend Community Service under S.4(f) BNS instead of short-term incarceration?',
      keyPoint:
        'Only within the 6 statutory provisions—for S.303(2) petty theft, verify property value is strictly <₹5,000, confirm zero prior convictions, and verify full restitution/restoration to the victim.',
    },
    suggestedLevelIndex: 0,
  },
  {
    roomNumber: 3,
    shortName: 'Body & Women Hall',
    title: 'Room 3: Homicide, Body & Women Offences Atrium',
    courtyardLocation: 'North Cloister — Forensic MLC Gallery',
    actsCovered: ['BNS, 2023 (ex-IPC, 1860)', 'S.63–146, S.152, S.303–318'],
    sensoryScene:
      'Five masked silhouettes circle a blazing red gavel marked S.103(2) Mob Lynching. Beside it, a frozen vehicle speedometer displays S.106(2) Hit-and-Run under a "NOT YET NOTIFIED" glass dome, while an MLC hospital chart flashes "15 DAYS" in neon crimson (down from 20 days) over a snapped gold chain tagged S.304 Snatching.',
    yellowRules: [
      'IPC S.302 → BNS S.103(1) murder & NEW S.103(2) Mob Lynching (5+ persons acting in concert on race/caste/community/sex/language/belief: Death or Life + fine); IPC S.320 → BNS S.116(h) reduces Grievous Hurt disability period from 20 days to 15 days.',
      'NEW BNS S.69 criminalizes sexual intercourse by deceitful means / false promise to marry (up to 10 years, distinct from rape); IPC S.375 Exception 2 age raised to 18 years in BNS S.63 Exception 2.',
      'NEW BNS S.304 codifies Snatching (up to 3 years + fine); IPC S.124A Sedition omitted and replaced by BNS S.152 (acts endangering sovereignty, unity & integrity of India).',
    ],
    redTraps: [
      'COMMENCEMENT TRAP: BNS S.106(2) (10-year hit-and-run punishment for fleeing without reporting) was kept in abeyance and NOT brought into force on 1 July 2024 — only S.106(1) (up to 5 yrs; 2 yrs for registered medical practitioner) is active!',
      'AGE & ELEMENT TRAP: S.103(2) Mob Lynching strictly requires a group of FIVE OR MORE persons (not 3 or 4); S.63 Exception 2 marital rape age is 18 (not legacy IPC text 15).',
    ],
    vivaPoint: {
      question: 'How does the reduction from 20 days to 15 days in S.116(h) BNS change charge scrutiny for assault FIRs?',
      keyPoint:
        'A victim’s MLC/discharge record showing 15 consecutive days of severe bodily pain or inability to follow ordinary pursuits now supports a Grievous Hurt charge rather than Simple Hurt.',
    },
    suggestedLevelIndex: 1,
  },
  {
    roomNumber: 4,
    shortName: 'Remand Bastion',
    title: 'Room 4: Duty Magistrate Remand & Investigation Bastion',
    courtyardLocation: 'East Courtyard — Arrest Desk & 40/60-Day Clocktower',
    actsCovered: ['BNSS, 2023 (ex-CrPC, 1973)', 'S.20, S.23, S.35, S.173, S.176(3), S.185, S.187'],
    sensoryScene:
      'At the Duty Magistrate’s brass desk, a 15-token crimson hourglass slides freely across a 40-day and 60-day calendar rail (S.187 Staggered Custody). Overhead, the old "Metropolitan Magistrate" sign fractures into "JMFC — ₹50,000 Fine Cap (S.23)", while a flashing body-cam records every S.105/185 search and a forensic van idles outside for >=7 year crimes (S.176(3)).',
    yellowRules: [
      'CrPC S.167 → BNSS S.187 overrules CBI v. Anupam Kulkarni: maximum 15 days police custody can be drawn in whole or in parts during the first 40 days (60-day detention offences) or 60 days (90-day detention offences).',
      'CrPC S.154 → BNSS S.173 codifies Zero FIR, e-FIR (must be signed within 3 days to be taken on record), and 14-day Preliminary Enquiry (DSP prior permission) for 3-to-<7 year offences; S.176(3) mandates forensic visit for >=7 year offences.',
      'CrPC S.41A → BNSS S.35 Notice of Appearance for <=7 year offences; S.23 boosts JMFC fine limit from ₹10,000 to ₹50,000 and abolishes Metropolitan Magistrates.',
    ],
    redTraps: [
      'DSP PERMISSION TRAP: Under BNSS S.35(7), prior permission of an officer not below DSP is mandatory before arresting an infirm or 60+ elderly person ONLY in offences punishable with LESS than 3 years (do not confuse with the 7-year notice rule in S.35(3)!).',
      'PRELIMINARY ENQUIRY TRAP: S.173(3) 14-day Preliminary Enquiry applies ONLY to cognizable offences punishable with 3 years or more but LESS than 7 years — NEVER for >=7 year heinous offences!',
    ],
    vivaPoint: {
      question: 'Defence counsel objects to 3 days of police custody on Day 26 citing Anupam Kulkarni. How do you argue?',
      keyPoint:
        'Rely on BNSS S.187(2)-(3): Parliament statutorily overrode the consecutive first-15-day rule, authorizing staggered police custody (max 15 days total) anywhere within the initial 40-day or 60-day window.',
    },
    suggestedLevelIndex: 2,
  },
  {
    roomNumber: 5,
    shortName: 'Sessions Keep',
    title: 'Room 5: Sessions Well, Trial in Absentia & Bail Keep',
    courtyardLocation: 'Central Courtyard — Iron Dock & 1 July 2024 Chrono-Gate',
    actsCovered: ['BNSS, 2023 (ex-CrPC, 1973)', 'S.218, S.223, S.250–258, S.356, S.479, S.531'],
    sensoryScene:
      'An empty iron accused dock glows under a 90-day holographic timer (S.356 Trial in Absentia). At the bail window, a silver "1/3rd" key hangs on S.479 while a warning alarm blinks if a second FIR folder touches the counter (S.479(2)). Towering behind the judge stands the "1 JULY 2024 — S.531" Chrono-Gate routing pending CrPC trials left and new BNSS appeals right.',
    yellowRules: [
      'CrPC S.200 → BNSS S.223(1) Proviso mandates giving the accused an opportunity of being heard BEFORE taking cognizance on a private Magistrate complaint; CrPC S.197 → BNSS S.218(1) Proviso introduces 120-day DEEMED SANCTION.',
      'NEW BNSS S.356 authorizes full Trial in Absentia of a Proclaimed Offender after 90 days from charge framing (after 2 warrants at 30-day intervals + national newspaper publication).',
      'CrPC S.436A → BNSS S.479 grants first-time undertrials mandatory release on bond after serving 1/3rd of maximum term; S.531(2)(a) saves trials/investigations pending on 1 July 2024 under CrPC.',
    ],
    redTraps: [
      'MULTIPLE-CASE BAIL BAR: BNSS S.479(2) bars BOTH 1/3rd and 1/2 mandatory undertrial release if investigation/inquiry/trial is pending in MORE THAN ONE offence or in multiple cases — and death/life offences are completely excluded!',
      'ABSENTIA APPEAL BAR: Under BNSS S.356(7), NO appeal lies against a conviction in absentia unless the Proclaimed Offender personally presents himself before the appellate court; S.223 pre-cognizance hearing applies ONLY to complaints, NOT police chargesheets.',
    ],
    vivaPoint: {
      question: 'Can an accused charged with an offence committed on 28 June 2024 be prosecuted under BNS if the FIR is lodged on 5 July 2024?',
      keyPoint:
        'Never — Art. 20(1) mandates substantive charges under IPC 1860 for pre-1 July 2024 acts, whereas investigation and procedure for a fresh FIR registered on/after 1 July 2024 follow BNSS 2023.',
    },
    suggestedLevelIndex: 3,
  },
  {
    roomNumber: 6,
    shortName: 'Digital Vault',
    title: 'Room 6: Forensic & Digital Evidence Vault (BSA Core)',
    courtyardLocation: 'South-East Vault — SHA-256 Scanner & Recovery Table',
    actsCovered: ['BSA, 2023 (ex-IEA, 1872)', 'S.22–26, S.39, S.57, S.61–63 & Schedule'],
    sensoryScene:
      'Step into the steel-lined Digital Vault. A police confession scroll evaporates into grey smoke on touch (S.23(1)), leaving only the recovered murder knife gleaming on the table (S.23(2) Proviso). Beside it, a laser SHA-256 scanner stamps a two-part certificate (Part A Custodian + Part B Expert) onto CCTV copies under S.63, while original smartphones bypass the scanner straight into S.57 Primary Evidence.',
    yellowRules: [
      'IEA S.25 + S.26 + S.27 → Merged into single BSA S.23 (S.23(2) Proviso retains physical fact discovery); IEA S.30 → BSA S.24 Explanation II expands joint trial confession to include Trial in Absentia.',
      'IEA S.62 → BSA S.57 Explanations 4–7 elevate simultaneous/sequential electronic files, proper-custody digital files, and automated multi-space recordings to PRIMARY Evidence.',
      'IEA S.65B → BSA S.63 embeds a statutory Schedule Certificate (Part A + Part B with Hash Value) codifying Arjun Panditrao Khotkar (2020).',
    ],
    redTraps: [
      'DUAL-SIGNATURE & PRIMARY TRAP: BSA S.63(4)(c) requires BOTH Part A (person in lawful control) AND Part B (expert) certification for secondary digital copies — yet NO S.63 certificate is required when the original phone/DVR itself is produced as Primary Evidence under S.57!',
      'PULUKURI KOTTAYA & COERCION TRAP: Under BSA S.23(2) Proviso, only the words distinctly leading to discovery ("I hid the knife at Y") are admissible, NEVER the incriminating part ("I killed X with it"); BSA S.22 newly adds "coercion" alongside inducement, threat, or promise.',
    ],
    vivaPoint: {
      question: 'A defence lawyer demands rejection of a WhatsApp chat printout because it lacks a Part B expert hash certificate under BSA S.63. How do you respond?',
      keyPoint:
        'Either cure/produce the complete Schedule Part A + Part B certificate before trial closes (as permitted in Arjun Panditrao) OR summon and prove the original device itself as Primary Evidence under S.57 BSA.',
    },
    suggestedLevelIndex: 4,
  },
  {
    roomNumber: 7,
    shortName: 'Witness Gallery',
    title: 'Room 7: Witness Gallery (Burden, Presumptions & Cross-Exam)',
    courtyardLocation: 'South Cloister — Balance of Proof & Witness Box',
    actsCovered: ['BSA, 2023 (ex-IEA, 1872)', 'S.104–120, S.128–138, S.140–169'],
    sensoryScene:
      'In the hushed Witness Gallery, iron weights stamped "General Exceptions (S.108)" rest strictly on the defence pan of the scales. Above the witness box hang two neon signs: amber "MAY PRESUME (S.119)" and blazing red "SHALL PRESUME (S.117/118/120)". When a prosecution witness turns hostile, S.157 highlights their truthful corroborated lines in stark white rather than erasing the page.',
    yellowRules: [
      'IEA S.105 → BSA S.108 places burden of proving General Exceptions (e.g., private defence, unsoundness of mind) squarely on the accused (preponderance of probabilities).',
      'IEA S.113A/113B/114A → BSA S.117 (May Presume abetment of suicide within 7 yrs), S.118 (Shall Presume dowry death), and S.120 (Shall Presume absence of consent in aggravated rape).',
      'IEA S.133 → BSA S.138 (accomplice is a competent witness; harmonized with S.119 Illus. (b) prudence rule); IEA S.154 → BSA S.157 hostile witness evidence is NOT effaced in toto.',
    ],
    redTraps: [
      'MAY vs. SHALL PRESUME TRAP: BSA S.117 (Abetment of suicide by married woman within 7 yrs — ex-113A) is "MAY PRESUME" (discretionary), whereas BSA S.118 (Dowry Death — ex-113B) and S.120 (Absence of Consent — ex-114A) are "SHALL PRESUME" (mandatory)!',
      'PRIVILEGE & MINISTERIAL ADVICE TRAP: BSA S.165 (ex-162) bars courts from inspecting privileged State documents or inquiring into advice tendered by Ministers to the President under Art. 74(2) (explicitly codified in BSA S.165 proviso).',
    ],
    vivaPoint: {
      question: 'Your key prosecution eye-witness turns hostile during trial. What is the exact statutory sequence to salvage the prosecution case?',
      keyPoint:
        'Seek leave under S.157 BSA to cross-examine, confront with prior S.180 BNSS (ex-161 CrPC) statements per S.148 BSA read with S.181 BNSS, and rely on independently corroborated portions of their testimony.',
    },
    suggestedLevelIndex: 4,
  },
  {
    roomNumber: 8,
    shortName: 'Anti-Corruption Hall',
    title: 'Room 8: Rouse Avenue Sanctum (PC Act, DSPE & CVC)',
    courtyardLocation: 'Special CBI & Vigilance Courtroom',
    actsCovered: ['PC Act, 1988 (2018 Amdt)', 'DSPE Act, 1946', 'CVC Act, 2003'],
    sensoryScene:
      'Inside Rouse Avenue Sanctum, a bubbling pink phenolphthalein beaker explodes open the S.17A Approval Gate for a red-handed trap arrest. A 7-day whistleblower timer protects a coerced bribe-giver (S.8 proviso). Across the aisle, a drawbridge labeled "S.6 State Consent (DSPE)" connects CBI to the 3-chair CVC tribunal (1 CVC + 2 VCs, 4 yrs / 65 yrs cap).',
    yellowRules: [
      'PC Act 2018 Amendment: S.7 bribery (3–7 yrs), S.8 direct bribe-giver offence (up to 7 yrs), S.13(1)(a)-(b) narrowed to misappropriation & Disproportionate Assets (4–10 yrs), S.4(4) 2-year trial timeline (max 4 yrs).',
      'PC Act S.17A mandates prior approval (3+1 months) before inquiry into official decisions; post-2018 S.19 prosecution sanction protects BOTH serving AND retired public servants.',
      'DSPE S.4 & CVC S.8: CVC exercises superintendence over CBI ONLY for PC Act offences; DSPE S.4A selects CBI Director via PM + LoP + CJI committee (2-year tenure extendable up to 5 years under S.4B).',
    ],
    redTraps: [
      'TRAP & 7-DAY CLOCK: S.17A prior approval NEVER applies to on-the-spot red-handed bribery trap arrests; S.8(1) proviso grants immunity to a coerced bribe-giver ONLY if reported within 7 DAYS; S.20 presumption applies to S.7 & S.11, NOT to S.13(1)(b) Disproportionate Assets!',
      'DSPE S.6A & S.6 CONSENT TRAP: S.6A (Joint Secretary approval) was struck down RETROSPECTIVELY back to 2003 in CBI v. R.R. Kishore (2023 5-Judge Bench); High Courts & Supreme Court can order CBI probe WITHOUT State S.6 consent (State of WB v. CPDR).',
    ],
    vivaPoint: {
      question: 'Can a conviction under S.7 PC Act stand if the complainant turns hostile or passes away before testifying?',
      keyPoint:
        'Yes — per the 5-Judge Constitution Bench in Neeraj Dutta v. State (NCT of Delhi) (2022), both demand and acceptance of illegal gratification can be established through circumstantial evidence.',
    },
    suggestedLevelIndex: 5,
  },
  {
    roomNumber: 9,
    shortName: 'PMLA & SFIO Vault',
    title: 'Room 9: Financial Enforcement Vault (PMLA & Companies Act)',
    courtyardLocation: 'Economic Offences Wing — Attachment & Bail Chamber',
    actsCovered: ['PMLA, 2002', 'Companies Act, 2013 (S.212, S.435–448)'],
    sensoryScene:
      'A vault of frozen bullion ticks down "180 DAYS" on a crimson Provisional Attachment seal (PMLA S.5). Guarding the exit are the heavy S.45 Null-Stone Bail Chains — unlocked only by four blazing white keys: "<16 Yrs", "Woman", "Sick/Infirm", and "<₹1 Crore". Next door, the SFIO desk locks Companies Act S.447 fraud behind a ₹10 Lakh / 1% turnover threshold and written complaint gate.',
    yellowRules: [
      'PMLA S.3 (Vijay Madanlal Choudhary 2022) makes possession/concealment/use of proceeds of crime a standalone continuing offence; S.5 Provisional Attachment lasts max 180 days (OC within 30 days); S.50 statements before ED officers are admissible (not police officers).',
      'PMLA S.19 requires furnishing WRITTEN Grounds of Arrest forthwith (Pankaj Bansal 2023); S.45 reverse-burden twin bail conditions yield to prolonged incarceration Art. 21 delay (Manish Sisodia 2024).',
      'Companies Act S.439 makes all offences NON-COGNIZABLE EXCEPT S.212(6) (S.447 Fraud: 6m–10 yrs, min 3 yrs if public interest, fine 1x–3x), which also enforces twin bail conditions and requires written complaint by Director SFIO or Central Govt officer.',
    ],
    redTraps: [
      'PMLA AGE & PREDICATE TRAP: S.45(1) exemption age is UNDER 16 YEARS (NOT 18!) and threshold is LESS THAN ₹1 CRORE; if the accused is acquitted/discharged in the Scheduled Predicate Offence, PMLA prosecution CANNOT survive independently!',
      'COMPANIES S.447 & S.4 NDPS TRAP: Under PMLA S.4, maximum 10-year imprisonment applies ONLY to NDPS Part A Para 2 predicate offences (otherwise 3–7 yrs); under Companies Act S.447 Second Proviso, fraud <₹10 Lakh OR <1% turnover (whichever is lower) without public interest has no mandatory minimum sentence.',
    ],
    vivaPoint: {
      question: 'Can Delhi Police register an FIR and file a chargesheet directly under S.447 Companies Act on a shareholder complaint?',
      keyPoint:
        'No — under S.212(6) second proviso, Special Court cognizance of S.447 is barred except on a written complaint by the Director, SFIO or an officer authorized by the Central Government.',
    },
    suggestedLevelIndex: 6,
  },
  {
    roomNumber: 10,
    shortName: 'Cyber & IP Arcade',
    title: 'Room 10: Cyber, IP & Market Arcade (Tier 3 Regulatory Suite)',
    courtyardLocation: 'South-West Arcade — Cyber Lab, Green Bench & IP Registry',
    actsCovered: ['IT Act, 2000', 'Competition Act, 2002', 'EP Act, 1986', 'Contract Act, 1872', 'Trade Marks Act, 1999', 'GI Act, 1999'],
    sensoryScene:
      'Walk the neon-lit Market Arcade: shattered glass marks S.66A IT Act (Shreya Singhal), while an Inspector chevron badges S.78 cyber probes. At the Competition kiosk, a CMM Delhi gavel bangs on S.42(3) orders. Across the corridor, an emerald 60-day clock ticks on EP Act S.19 citizen complaints, a High Seas ship sits on Contract S.15, and counterfeit watches & Darjeeling Tea tins stand cordoned behind a "DSP + Prior Registrar Opinion" barricade (TM S.115(4) & GI S.50(4)).',
    yellowRules: [
      'IT Act S.75 grants global jurisdiction if an Indian computer/network is involved; S.77B makes 3-year IT offences (S.66/66C/66D) COGNIZABLE AND BAILABLE; S.78 mandates Inspector-rank IO; S.66F Cyber Terrorism carries Life Imprisonment.',
      'Competition Act S.3(3) presumes AAEC for horizontal cartels (global turnover penalties & ₹2,000 Cr Deal Value Threshold under 2023 Amdt) and vests S.42(3) criminal non-compliance cognizance EXCLUSIVELY in CMM/CJM Delhi on CCI complaint; EP Act S.19(b) requires 60-day prior notice for private complaints (Jan Vishwas 2023 shifted S.15 to Adjudicating Officer civil penalties, imprisonment only under S.15F).',
      'Contract Act S.11 minor’s agreement is void ab initio (Mohori Bibee) and S.15 Coercion applies even on the high seas where IPC/BNS is not in force; TM S.103 & GI S.39 carry 6m–3 yrs + ₹50k–₹2L fine, while GI S.24 strictly prohibits assignment/licensing/transmission.',
    ],
    redTraps: [
      'IP RAID FATAL DEFECT TRAP: Under BOTH Trade Marks Act S.115(4) Proviso AND GI Act S.50(4) Proviso, warrantless search & seizure requires an officer NOT BELOW DSP RANK + MANDATORY PRIOR OPINION OF THE REGISTRAR — a Sub-Inspector raid without Registrar opinion vitiates the prosecution!',
      'IT ACT & CONTRACT TRAP: Never invoke struck-down S.66A IT Act (Shreya Singhal 2015); under S.77B IT Act, 3-year cyber offences are BAILABLE despite general BNSS norms; mere subsequent breach of contract (Contract S.73) is NOT BNS S.318 cheating without fraudulent intent at inception.',
    ],
    vivaPoint: {
      question: 'A Sub-Inspector conducts a warrantless raid on counterfeit branded shoes under S.103 Trade Marks Act without Registrar opinion. Advise as APP.',
      keyPoint:
        'Flag fatal violation of S.115(4) Proviso Trade Marks Act (DSP rank + mandatory prior Registrar opinion required, unlike Copyright Act S.64) — advise curing statutory compliance before chargesheet filing.',
    },
    suggestedLevelIndex: 7,
  },
];

// Explicit Room + Legacy-to-New Bridge mapping for every DailyMissionConcept ID
export interface DailyMissionConditioningMeta {
  roomNumber: number;
  legacyBridge: string;
}

const DAILY_CONCEPT_ROOM_MAP: Record<string, DailyMissionConditioningMeta> = {
  'dm-bnss-187': { roomNumber: 4, legacyBridge: 'CrPC S.167 → BNSS S.187' },
  'dm-bsa-63': { roomNumber: 6, legacyBridge: 'IEA S.65B → BSA S.63 (+ Schedule Part A/B)' },
  'dm-bns-20-21': { roomNumber: 2, legacyBridge: 'IPC S.82–83 → BNS S.20–21' },
  'dm-bnss-35': { roomNumber: 4, legacyBridge: 'CrPC S.41 / 41A → BNSS S.35' },
  'dm-poca-17a': { roomNumber: 8, legacyBridge: 'PC Act S.17A (2018 Amendment)' },
  'dm-pmla-45': { roomNumber: 9, legacyBridge: 'PMLA S.45(1) Proviso (4 Bail Keys)' },
  'dm-bsa-23': { roomNumber: 6, legacyBridge: 'IEA S.25–27 → Consolidated BSA S.23' },
  'dm-bnss-479': { roomNumber: 5, legacyBridge: 'CrPC S.436A → BNSS S.479 (1/3rd First-Timer)' },
  'dm-bns-4f': { roomNumber: 2, legacyBridge: 'IPC S.53 → BNS S.4(f) (New Community Service)' },
  'dm-bnss-531': { roomNumber: 5, legacyBridge: 'CrPC S.484 → BNSS S.531 (1 July 2024 Gate)' },
  'dm-pocso-29': { roomNumber: 7, legacyBridge: 'POCSO S.29–30 / BSA S.118–120 Shall Presume' },
  'dm-nia-138': { roomNumber: 10, legacyBridge: 'NI Act S.138 & S.143A Statutory Timelines' },
};

export const getConditioningMetaForConcept = (
  conceptId: string,
  category?: string
): DailyMissionConditioningMeta => {
  if (DAILY_CONCEPT_ROOM_MAP[conceptId]) {
    return DAILY_CONCEPT_ROOM_MAP[conceptId];
  }
  switch (category) {
    case 'Substantive Criminal Law':
      return { roomNumber: 2, legacyBridge: 'IPC, 1860 → BNS, 2023' };
    case 'Procedural Criminal Law':
      return { roomNumber: 4, legacyBridge: 'CrPC, 1973 → BNSS, 2023' };
    case 'Law of Evidence':
      return { roomNumber: 6, legacyBridge: 'IEA, 1872 → BSA, 2023' };
    case 'Special & Anti-Corruption':
      return { roomNumber: 8, legacyBridge: 'PC Act / DSPE / CVC Shield' };
    case 'Economic Offences':
      return { roomNumber: 9, legacyBridge: 'PMLA / SFIO Corporate Vault' };
    default:
      return { roomNumber: 1, legacyBridge: 'Constitution & Statutory Bridge' };
  }
};

export const getMindPalaceRoomByNumber = (roomNumber: number): MindPalaceRoomData => {
  return (
    PROSECUTOR_COURTYARD_ROOMS.find(r => r.roomNumber === roomNumber) ||
    PROSECUTOR_COURTYARD_ROOMS[0]
  );
};
