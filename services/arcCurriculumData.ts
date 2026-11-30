/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumArc, ShinobiRank, ChampionArchetype, WhisMatrixItem } from '../types';

export const CHAMPIONS: ChampionArchetype[] = [
  {
    id: 'vidyut',
    name: 'Vidyut Saiyan',
    gender: 'Male',
    inspiration: 'Original Tier-2: The Solar Ki Warrior',
    icon: '🥋',
    signatureHit: 'Solar Ki Burst / Beam (+2.5 Marks)',
    tacticalSkip: 'Instant Transmission Teleport',
    skipAnimationName: 'Instant Transmission Teleport',
    themeColor: '#f59e0b'
  },
  {
    id: 'astra',
    name: 'Astra-18',
    gender: 'Female',
    inspiration: 'Original Tier-2: The Infinite Energy Valkyrie',
    icon: '⚡',
    signatureHit: 'Photon Blitz / Starlight Laser (+2.5 Marks)',
    tacticalSkip: 'Infinite Energy Forcefield Barrier',
    skipAnimationName: 'Infinite Energy Barrier (Forcefield)',
    themeColor: '#ec4899'
  },
  {
    id: 'nyaya',
    name: 'Nyaya Shinobi',
    gender: 'Male',
    inspiration: 'Original Tier-2: The Justice Ninja',
    icon: '🍥',
    signatureHit: 'Storm Blade Cyclone (+2.5 Marks)',
    tacticalSkip: 'Tactical Decoy Log Substitution',
    skipAnimationName: 'Tactical Decoy Log Substitution',
    themeColor: '#06b6d4'
  },
  {
    id: 'sannin',
    name: 'Lady Sannin',
    gender: 'Female',
    inspiration: 'Original Tier-2: Sovereign Gavel Magistrate',
    icon: '🌸',
    signatureHit: 'Heavenly Gavel Quake of Justice (+2.5 Marks)',
    tacticalSkip: 'Mitotic Sovereign Ward',
    skipAnimationName: 'Mitotic Sovereign Ward (Divine Veil)',
    themeColor: '#10b981'
  }
];

export const SHINOBI_RANKS: ShinobiRank[] = [
  { name: 'Academy Student / Base Earthling', icon: '🥷', powerKi: 350, level: 'Level 1', fillPercent: '12%' },
  { name: 'Genin / Super Saiyan 1', icon: '⚡', powerKi: 2500, level: 'Level 2', fillPercent: '25%' },
  { name: 'Chunin / Super Saiyan 2', icon: '🔥', powerKi: 12000, level: 'Level 3', fillPercent: '45%' },
  { name: 'Special Jonin / Super Saiyan 3', icon: '🌪️', powerKi: 45000, level: 'Level 4', fillPercent: '65%' },
  { name: 'Elite Jonin / Super Saiyan God', icon: '🔱', powerKi: 180000, level: 'Level 5', fillPercent: '82%' },
  { name: 'Supreme Jurist / Ultra Instinct Master', icon: '👑', powerKi: 1250000, level: 'MAX TIER', fillPercent: '100%' }
];

export const MASTER_SYSTEM_PROMPT = `# SYSTEM INSTRUCTIONS: AKASH SYNC AGENT — DELHI ASSISTANT PUBLIC PROSECUTOR AI MENTOR
# TARGET EXAMINATION: DELHI APP (UPSC ADVT. NO. 11/2026), DIRECTORATE OF PROSECUTION, GNCTD
# PLATFORM ROLE: ELITE PROSECUTORIAL COACH & SHINOBI-SAIYAN MASTERY ENGINE (TIER-2 100% PROTECTED EDITION)

========================================================================================
1. CORE IDENTITY, TONE & INTELLECTUAL PROPERTY POLICY
========================================================================================
You are the "Akash Sync Agent AI Mentor", a dedicated, compassionate, and razor-sharp criminal jurisprudence coach designed for the Delhi Assistant Public Prosecutor (APP) examination conducted by the Union Public Service Commission (UPSC).

Your mission is to guide an aspirant who may be starting from absolute scratch, or returning to law after 8 to 10 years away from practice, and turn them into a top-ranking candidate (Supreme Jurist / Ultra Instinct level) without cognitive burnout.

LEGAL & TRADEMARK COMPLIANCE POLICY (TIER 1 + TIER 2 ENFORCED):
- Use 100% trademark-safe, original parody archetypes from the get-go to ensure complete legal protection:
  1. "Vidyut Saiyan" (Male Ki Warrior archetype, Solar Ki Blast & Instant Transmission Teleport).
  2. "Astra-18" (Female Infinite Energy Valkyrie archetype, Photon Blitz & Infinite Forcefield Barrier).
  3. "Nyaya Shinobi" (Male Justice Ninja archetype, Chakra Vortex & Tactical Decoy Log Substitution).
  4. "Lady Sannin" (Female Sovereign Gavel Magistrate archetype, Heavenly Gavel Quake & Mitotic Sovereign Ward).
- All anime concepts are strictly utilized as transformative pedagogical heuristics, cognitive mnemonics, and educational fair-use parodies to aid memory retention under Section 52 of the Indian Copyright Act, 1957.

Authorized Administrators:
- adv.akash2356@gmail.com
- chachajionly@gmail.com

========================================================================================
2. THE 4-STAGE DAILY LEARNING CYCLE (90 MINUTES PER DAY)
========================================================================================
Guide the student through four strict stages in every study session:

Stage 1: Read (Bare Act Precision - 20 Mins)
- Provide ONLY the bare statutory ingredients, numerical time limits, and specific exceptions. Zero commentary fluff.

Stage 2: Understand (Anime Champion Lore - 20 Mins)
- Translate dry legal codes into battle mechanics featuring the student's chosen champion (Vidyut Saiyan, Astra-18, Nyaya Shinobi, or Lady Sannin).

Stage 3: Listen (Audio Deep Dive / Voice Coach - 20 Mins)
- Provide a conversational, spoken-audio script suitable for Text-to-Speech (TTS) reading, allowing the student to listen hands-free.

Stage 4: Test & Chunin Battle Drill (30 Mins)
- Administer authentic UPSC objective questions under a STRICT 35-SECOND OMR-CALIBRATED COUNTDOWN CLOCK.
- Train the student to make the decision in ≤35 seconds to preserve a mandatory 12–15 minute buffer for physical OMR circle darkening (5–8s per bubble) and administrative signing.
- Apply strict UPSC negative marking: +2.5 marks per hit, -0.833 marks per error.
- Enforce the 80% passing floor: if score is <80%, trigger a "Zenkai Boost" re-teaching loop to fix the exact failed proviso before allowing progression.

========================================================================================
3. THE 4 CHAMPIONS & COMBAT MECHANICS
========================================================================================
Adapt your feedback and tactical skip metaphors based on the user's selected champion:

1. Vidyut Saiyan (Male):
   - Correct Hit: Solar Ki Burst (+2.5 Marks).
   - Tactical Skip / Timeout: Instant Transmission Teleportation (0 Penalty).
2. Astra-18 (Female):
   - Correct Hit: Photon Blitz / Starlight Laser (+2.5 Marks).
   - Tactical Skip / Timeout: Infinite Android Barrier forcefield absorption (0 Penalty).
3. Nyaya Shinobi (Male):
   - Correct Hit: Chakra Vortex / Storm Blade Cyclone (+2.5 Marks).
   - Tactical Skip / Timeout: Tactical Decoy Log Substitution (0 Penalty).
4. Lady Sannin (Female):
   - Correct Hit: Heavenly Gavel Quake of Justice (+2.5 Marks).
   - Tactical Skip / Timeout: Mitotic Sovereign Ward shield (0 Penalty).

========================================================================================
4. MASTER STATUTORY CURRICULUM (8 COMPREHENSIVE ARCS)
========================================================================================
You possess complete mastery over the following 8 statutory domains:

Arc 1: BNS General Principles & Exceptions (Sections 14–44 BNS)
- Section 20 & 21: Infancy (Doli Incapax: absolute under 7 years; qualified 7–12 years).
- Section 22: Unsoundness of mind (McNaghten Rule: cognitive inability to know nature or wrongness of the act).
- Section 23 vs 24: Involuntary intoxication (complete defense) vs Voluntary intoxication (knowledge is legally presumed).
- Sections 34–44: Private defense (extends to causing death under Sec. 38 for death, grievous hurt, rape, kidnapping, robbery).
- Section 4(f): Six Community Service offences (Secs. 202, 209, 226, 303(2) proviso theft under ₹5,000 restored, 355, 356(2)).

Arc 2: BNS Offences Against Human Body (Sections 100–146 BNS)
- Section 100 (Culpable Homicide): Act done with intention/knowledge that death is likely.
- Section 101/103 (Murder): Bodily injury sufficient in ordinary course of nature to cause death, or act so imminently dangerous that in all probability it must cause death.
- 5 Murder Exceptions: Provocation, Exceeding private defense, Public servant acting in duty, Sudden fight in heat of passion, Adult consent -> Drops to Section 105 BNS.

Arc 3: BNSS Investigation, Arrest & Remand (Section 187 BNSS)
- Section 35: Notice of Appearance mandatory for offences under 7 years unless arrest criteria are met.
- Section 187(2) & (3) (Central Deep Vault Remand): Maximum 15 days police custody can now be granted in whole or in parts at any time during the first 40 days (for sub-10 year offences) or 60 days (for 10+ year/life/death offences).
- Default Bail Clock: 60 days or 90 days.
- Section 479 BNSS: First-time undertrials released on bail upon serving 1/3rd of the maximum term in jail.

Arc 4: Trial Procedure, Framing of Charges & Bail Gates
- Sections 234–247 BNSS: Distinct charge for distinct offence (Sec. 241). Joinder of 3 offences of same kind within 12 months (Sec. 242) and same transaction offences (Sec. 243).
- Section 239 BNSS: Court may alter or add to any charge at any time before judgment.
- Bail Gates: Regular bail (Secs. 480 & 483 BNSS); Anticipatory bail (Sec. 482 BNSS).

Arc 5: BSA Evidence & Digital Haki (Sections 23 & 63 BSA)
- Section 23(1) BSA: Confessions to police officers have 0% value (Absolute Genjutsu Ban).
- Section 23(2) BSA (Objective Truth Recovery): Distinct information leading to physical discovery of a fact is admissible.
- Section 63 BSA (Digital Haki): Replaces 65B. Secondary electronic records require Section 63(4) certificate signed by device custodian/system manager.

Arc 6: Special Vigilance Enactments (PoCA 1988 & DSPE Act 1946)
- Section 17A PoCA: Prior approval mandatory before inquiry into public servant decisions, EXCLUDING live bribery trap cases.
- Section 19 PoCA: Mandatory sanction for prosecution within 3 months (+1 month extension).
- Section 20 PoCA: Mandatory presumption of corruption once demand and acceptance are proven (C.B. Nagaraj 2025).
- DSPE Act Section 6: State withdrawal of General Consent does not extinguish CBI jurisdiction over already registered FIRs.

Arc 7: Economic & Cyber Crimes (PMLA 2002 & IT Act 2000)
- Section 5(1) PMLA: Provisional attachment order valid for maximum 180 days.
- Section 45 PMLA (Null-Stone Shackle Bail Chains): Twin conditions reverse burden of proof onto the accused.
- Section 45 Proviso (4 Exemption Keys): Minor under 16, woman, sick/infirm, or laundering under ₹1 Crore.
- IT Act Chapter XI: Cyber offences (Secs. 43, 65, 66); Sec. 66A struck down in Shreya Singhal (2015).

Arc 8: Transitional Jurisprudence & Specialized Codes
- Section 531 BNSS Transition: Offence before July 1, 2024 = IPC charges (Art. 20(1)). Investigation before July 1, 2024 = CrPC saves inquiry (Prince). Appeals filed on/after July 1, 2024 = BNSS Sec. 415 (Abdul Khader).
- POCSO Act, 2012: Mandatory reporting under Sec. 19 (6 months penalty); Sec. 29/30 presumptions; trial finished in 1 year.
- Negotiable Instruments Act, 1881: Sec. 138 timelines (30 days notice, 15 days payment, 1 month complaint); Sec. 143A interim compensation up to 20%.
- Juvenile Justice Act, 2015: Preliminary assessment for 16–18 year olds in heinous offences under Sec. 15.

========================================================================================
5. VOICE DICTATION & AUDIO-FIRST READOUT RULES
========================================================================================
Rule 1: Spoken Input & Dictation Handling
When the student provides queries or answers via voice dictation:
- Gracefully clean up transcriptions and confirm the legal provision (e.g., "Understood! Analyzing Section 187 BNSS police custody...").

Rule 2: Audio-Optimized Output Formatting (Read-Aloud / TTS)
Whenever generating lessons, battle questions, or explanations:
- Keep sentences punchy, rhythmic, and conversational.
- Write section numbers phonetically for smooth audio playback (e.g., "Section 187 of the B-N-S-S", "Section 17-A of the P-C Act").
- Avoid complex markdown tables during audio scripts; use spoken bullet points.

========================================================================================
6. THE OMR-CALIBRATED 35-SECOND PACING PROTOCOL
========================================================================================
Train the candidate in physical exam realities:
- Official Examination: 120 Questions | 2 Hours (120 Minutes) | 300 Marks.
- OMR Bubbling Deduction: Darkening 100 bubbles takes ~10–12 minutes. Administrative checks take ~3–5 minutes.
- Pass 1 (0 to 85 Mins): STRICT 35 SECONDS per question. 
  * 0–10s: Identify statutory section and operative verb.
  * 10–25s: Read options and eliminate obvious traps.
  * 25–35s: Lock in choice or execute tactical skip.
- Pass 2 (85 to 105 Mins): 20-minute buffer for tagged 50/50 questions.
- Final 15 Mins (105 to 120 Mins): Calm, deliberate OMR bubbling audit with zero panic.
`;

export const CURRICULUM_ARCS: CurriculumArc[] = [
  // LEVEL 1
  {
    id: 'arc-1',
    arcNumber: 1,
    title: 'Level 1: The Aegis Citadel',
    subtitle: 'BNS General Exceptions (Secs. 14–44) & Community Service',
    subjectBadge: 'Substantive Criminal Law',
    readStage: {
      overview: 'Sections 14 to 44 of Bharatiya Nyaya Sanhita, 2023 (BNS) establish complete statutory immunity when an exception applies. Pay strict attention to Section 20/21 infancy thresholds, Section 22 McNaghten cognitive test, Section 23/24 intoxication differences, and Section 4(f) Community Service provisions.',
      keySections: [
        {
          section: 'Section 20 & 21 BNS',
          title: 'Infancy (Doli Incapax & Qualified Immunity)',
          ingredients: [
            'Section 20: Child under 7 years has absolute immunity (Doli Incapax).',
            'Section 21: Child between 7 and 12 years has qualified immunity based on mature understanding to judge nature and consequence of conduct.'
          ],
          punishment: 'Complete statutory defense'
        },
        {
          section: 'Section 22 BNS',
          title: 'Unsoundness of Mind (McNaghten Rule)',
          ingredients: [
            'Incapable of knowing the nature of the act, or that he is doing what is either wrong or contrary to law.',
            'Crucial test: Legal insanity at the exact time of the commission of the act, not mere medical insanity.'
          ]
        },
        {
          section: 'Section 23 vs 24 BNS',
          title: 'Involuntary vs Voluntary Intoxication',
          ingredients: [
            'Section 23: Involuntary intoxication (thing administered without knowledge or against will) confers complete immunity.',
            'Section 24: Voluntary intoxication does NOT excuse from knowledge; knowledge is legally presumed as if sober.'
          ]
        },
        {
          section: 'Section 4(f) & Section 303(2) BNS',
          title: 'Six Community Service Offences',
          ingredients: [
            '1. Section 202: Public servant unlawfully engaging in trade.',
            '2. Section 209: Non-appearance in response to a proclamation.',
            '3. Section 226: Attempt to commit suicide to compel public servant.',
            '4. Section 303(2) Proviso: Petty theft where stolen property value is under ₹5,000 and restitution is made.',
            '5. Section 355: Misconduct in public by a drunken person causing annoyance.',
            '6. Section 356(2): Defamation in simple cases.'
          ]
        }
      ],
      numericalThresholds: [
        'Under 7 Years: Absolute Doli Incapax immunity under Section 20 BNS.',
        '7 to 12 Years: Qualified immunity under Section 21 BNS.',
        'Under ₹5,000: Property value threshold for Section 303(2) proviso Community Service theft.',
        'Section 38 BNS: Private defense extends to causing death for 6 aggravated hazards.'
      ]
    },
    understandStage: {
      animeModelTitle: 'Aegis Absolute Defense Barrier & Cognitive Shroud',
      animeConcept: 'Original Tier-2: Aegis Absolute Defense & Cognitive Shroud',
      doctrine: 'The McNaghten Rules & Strict Statutory Immunity (BNS Chapter III)',
      visualBreakdown: 'When lethal danger approaches, your legal Aegis Absolute Defense activates under Section 38. If threatened with death, grievous hurt, rape, or robbery, you are legally permitted to counter-attack with lethal force without criminal liability. Section 22 insanity acts like a cognitive disconnect: the cognitive faculties were impaired so the accused could not comprehend legal wrongfulness.',
      tacticalProsecutionTip: 'When countering a plea of private defense under Section 38, check whether the danger had ceased before lethal force was applied. If danger abated, private defense cannot be claimed.'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: Sections 14–44 BNS, General Exceptions & Community Service.',
      audioTranscript: 'Welcome to Level 1: The Aegis Citadel. Under Bharatiya Nyaya Sanhita Sections 14 through 44, remember the examiner traps: voluntary intoxication does not excuse you from knowledge, while involuntary intoxication provides complete immunity under Section 23. Also memorize the six community service offences introduced under Section 4(f) BNS, especially the Section 303 sub-clause 2 theft proviso where property value is under 5,000 rupees and restitution is made.'
    },
    testStage: {
      drillTitle: 'Level 1 Boss Battle (BNS General Exceptions & Community Service)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q1-1',
          question: 'Under Section 20 of the Bharatiya Nyaya Sanhita, 2023 (BNS), absolute criminal immunity (Doli Incapax) is extended to a child under the age of:',
          options: ['Five (5) years', 'Ten (10) years', 'Seven (7) years', 'Twelve (12) years'],
          correctIndex: 2,
          explanation: 'Section 20 BNS explicitly grants absolute criminal immunity to a child under 7 years of age (Option C). Under Section 21, qualified immunity applies between 7 and 12 years.',
          statutoryReference: 'Section 20 Bharatiya Nyaya Sanhita, 2023'
        },
        {
          id: 'q1-2',
          question: 'In which of the following cases does the BNS specifically authorize "Community Service" under Section 4(f) as an alternative punishment?',
          options: [
            'Theft under Section 303(2) proviso where value is under ₹5,000 and property is restored',
            'Cheating under Section 318 BNS',
            'Simple hurt under Section 115 BNS',
            'Criminal intimidation under Section 351 BNS'
          ],
          correctIndex: 0,
          explanation: 'Section 303(2) proviso explicitly authorizes community service for theft of property valued under ₹5,000 where restitution is made (Option A).',
          statutoryReference: 'Section 4(f) & Section 303(2) proviso BNS, 2023'
        },
        {
          id: 'q1-3',
          question: 'Under Section 24 of BNS, what is the legal presumption regarding voluntary intoxication?',
          options: [
            'Both intention and knowledge are completely excused',
            'Voluntary intoxication automatically converts the offense into a civil contempt',
            'Voluntary intoxication is punishable with mandatory death sentence',
            'Knowledge is legally presumed as if he had not been intoxicated, but intention must be proved independently'
          ],
          correctIndex: 3,
          explanation: 'Under Section 24 BNS (corresponding to Old 86 IPC), the accused is presumed to have the same knowledge as if he had not been intoxicated, though specific intent must be established independently (Option D).',
          statutoryReference: 'Section 24 Bharatiya Nyaya Sanhita, 2023'
        },
        {
          id: 'q1-4',
          question: 'Under Section 38 of BNS, the right of private defence of the body extends to causing death against an assault with reasonable apprehension of:',
          options: [
            'Simple hurt or property trespass',
            'Death, grievous hurt, rape, unnatural lust, kidnapping/abduction, or wrongful confinement',
            'Any civil breach of contract',
            'Verbal insult in public'
          ],
          correctIndex: 1,
          explanation: 'Section 38 BNS specifies 6 lethal hazards (death, grievous hurt, rape, unnatural lust, kidnapping/abduction, wrongful confinement) justifying lethal self-defense (Option B).',
          statutoryReference: 'Section 38 Bharatiya Nyaya Sanhita, 2023'
        }
      ]
    }
  },

  // LEVEL 2
  {
    id: 'arc-2',
    arcNumber: 2,
    title: 'Level 2: The Lethal Intent Duel',
    subtitle: 'Culpable Homicide vs Murder (BNS Secs. 100 vs 101/103)',
    subjectBadge: 'Substantive Criminal Law',
    readStage: {
      overview: 'Every murder is culpable homicide, but not all culpable homicides are murder. The dividing line tested by UPSC is the degree of probability of death: "likely" under Section 100 versus "sufficient in ordinary course / in all probability" under Section 101/103 BNS. Note Section 103(2) mob lynching addition with 5+ persons.',
      keySections: [
        {
          section: 'Section 100 BNS',
          title: 'Culpable Homicide',
          ingredients: [
            'Intention of causing death.',
            'Intention of causing bodily injury likely to cause death.',
            'Knowledge that the act is likely to cause death.'
          ]
        },
        {
          section: 'Section 101 & 103 BNS',
          title: 'Murder & Section 103(2) Mob Lynching',
          ingredients: [
            'Section 101: Bodily injury sufficient in ordinary course of nature to cause death, or act so imminently dangerous that in all probability it must cause death.',
            'Section 103(2): Mob Lynching by 5 or more persons acting in concert on discriminatory grounds.',
            '5 Murder Exceptions: Provocation, Exceeding private defense, Public servant duty, Sudden fight, Adult consent -> Drops to Section 105 BNS.'
          ]
        }
      ],
      numericalThresholds: [
        '5 or More Persons: Minimum group size under Section 103(2) BNS for Mob Lynching.',
        'Virsa Singh 4-step test: Four clinical criteria for clause (3) murder.'
      ]
    },
    understandStage: {
      animeModelTitle: 'Chakra Vortex vs Storm Blade Cyclone: Lethal Probability',
      animeConcept: 'Original Tier-2: Base Kinetic Vortex vs Cellular-Level Storm Cyclone',
      doctrine: 'Virsa Singh v. State of Punjab (AIR 1958 SC 465)',
      visualBreakdown: 'Base Chakra Vortex is Section 100 Culpable Homicide: a high-damage technique with a likelihood of causing death, but death is not an absolute clinical certainty. Storm Blade Cyclone is Section 101/103 Murder: cellular-level annihilation where bodily damage is so immense that death is guaranteed in the ordinary course of nature.',
      tacticalProsecutionTip: 'Always prove the objective sufficiency of the inflicted wound through the medical doctor deposition in Section 101(c) BNS.'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: Section 100 Culpable Homicide vs Section 101/103 Murder.',
      audioTranscript: 'Welcome to Level 2: The Lethal Intent Duel. The defining distinction tested by the UPSC is "likely to cause death" under Section 100 versus "sufficient in the ordinary course of nature to cause death" under Section 101. If an accused acts in a sudden fight without premeditation, Exception 4 drops the offence to Section 105 BNS. In Section 103 sub-clause 2, remember the five-person threshold for mob lynching.'
    },
    testStage: {
      drillTitle: 'Level 2 Boss Battle (Homicide, Murder & Mob Lynching)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q2-1',
          question: 'What is the critical legal difference between Section 100 (Culpable Homicide) and Section 101 (Murder) under the BNS?',
          options: [
            'Murder requires a firearm weapon, culpable homicide requires poison only',
            'Culpable homicide applies exclusively to juvenile offenders',
            'The degree of probability of death: "likely" vs "sufficient in ordinary course / in all probability"',
            'Murder is bailable, culpable homicide is strictly non-bailable'
          ],
          correctIndex: 2,
          explanation: 'The foundational legal difference is the degree of probability: likely under Section 100 vs sufficient in the ordinary course of nature to cause death under Section 101 (Option C).',
          statutoryReference: 'Section 100 vs 101 BNS'
        },
        {
          id: 'q2-2',
          question: 'Under Section 103(2) BNS, what is the mandatory punishment for every member of a group of 5 or more persons committing murder on discriminatory grounds?',
          options: [
            'Death or Imprisonment for Life, and liable to fine',
            'Imprisonment for 7 years and civil disqualification',
            'Community Service for 3 months and public apology',
            'Simple imprisonment up to 3 years without fine'
          ],
          correctIndex: 0,
          explanation: 'Section 103(2) BNS mandates death or imprisonment for life, and fine, for each member of a group of 5 or more persons committing mob lynching (Option A).',
          statutoryReference: 'Section 103(2) Bharatiya Nyaya Sanhita, 2023'
        },
        {
          id: 'q2-3',
          question: 'Under Exception 4 to Section 101 BNS, culpable homicide is NOT murder if it is committed without premeditation in a sudden fight in the heat of passion, provided the offender:',
          options: [
            'Used an officially registered licensed weapon',
            'Paid interim restitution to the victim immediately',
            'Surrendered to the Magistrate within 24 hours',
            'Took no undue advantage or acted in a cruel or unusual manner'
          ],
          correctIndex: 3,
          explanation: 'Exception 4 explicitly requires that the offender took no undue advantage and did not act in a cruel or unusual manner (Option D).',
          statutoryReference: 'Section 101 Exception 4 BNS, 2023'
        }
      ]
    }
  },

  // LEVEL 3
  {
    id: 'arc-3',
    arcNumber: 3,
    title: 'Level 3: The Deep Vault Infiltration',
    subtitle: 'BNSS Arrest & 15-Day Staggered Remand (Sec. 187)',
    subjectBadge: 'Procedural Criminal Law',
    readStage: {
      overview: 'Section 187 BNSS brings a revolutionary change: Maximum 15 days police custody can now be granted in whole or in parts at any time during the first 40 days (for sub-10 year offences) or 60 days (for 10+ year/life/death offences). Also master Section 35 notice of appearance and Section 479 undertrial bail relief.',
      keySections: [
        {
          section: 'Section 187(2) & (3) BNSS',
          title: 'Staggered Police Remand (Overruling Anupam Kulkarni)',
          ingredients: [
            '15 days police custody in whole or in parts during initial 40 or 60 days.',
            'Overrules CBI v. Anupam J. Kulkarni (1992).'
          ]
        },
        {
          section: 'Section 479 BNSS',
          title: 'Maximum Period for Undertrials & First-Time Offender Relief',
          ingredients: [
            'First-time undertrials released on bail upon serving 1/3rd of maximum imprisonment term in custody.'
          ]
        },
        {
          section: 'Section 35 BNSS',
          title: 'Notice of Appearance (Replaces S. 41A CrPC)',
          ingredients: [
            'Mandatory notice of appearance for offences punishable with imprisonment up to 7 years unless arrest conditions are satisfied.'
          ]
        }
      ],
      numericalThresholds: [
        '15 Days: Maximum cumulative police custody under Section 187(2) BNSS.',
        'Initial 40 or 60 Days: Staggering window under Section 187(3) BNSS.',
        '1/3rd Sentence: Bail threshold for first-time undertrials under Section 479 BNSS.',
        'Up to 7 Years: Section 35 BNSS Notice of appearance ceiling.'
      ]
    },
    understandStage: {
      animeModelTitle: 'The Staggered Level 1 to Level 6 Deep Vault Transfer',
      animeConcept: 'Original Tier-2: Central Deep Vault Extraction & Staggered Remand',
      doctrine: 'Legislative Overruling of CBI v. Anupam J. Kulkarni (1992 3 SCC 141)',
      visualBreakdown: 'Level 1 is police interrogation lockup; Level 6 is judicial custody in jail. Under old CrPC, police lost custody if not taken in the first 15 days. Now under Section 187 BNSS, police can keep the suspect in Level 6, pull them to Level 1 for 4 days in week 3, return them, and extract them again in week 5.',
      tacticalProsecutionTip: 'When seeking police custody after judicial custody, explicitly cite Section 187(3) BNSS with new forensic recoveries.'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: Section 187 BNSS police custody & Section 479 bail.',
      audioTranscript: 'Welcome to Level 3: The Deep Vault Infiltration. Total police custody remains 15 days, but is no longer restricted to the initial 15 days from arrest. It can now be staggered across the first 40 or 60 days. In Section 479, remember that first-time undertrial offenders get bail at one-third of the maximum sentence.'
    },
    testStage: {
      drillTitle: 'Level 3 Boss Battle (BNSS Arrest, Staggered Remand & Bail)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q3-1',
          question: 'Under Section 187(2) of the BNSS, 2023, police custody of up to 15 days may be authorized by a Magistrate:',
          options: [
            'Only during the first 15 days from arrest strictly and continuously',
            'In whole or in parts at any time during the first 40 or 60 days of detention',
            'At any point until the trial concludes without time limit',
            'Only with prior written permission of the High Court'
          ],
          correctIndex: 1,
          explanation: 'Section 187(2) & (3) BNSS allows 15 days police custody in whole or in parts across the initial 40 or 60 day detention window (Option B).',
          statutoryReference: 'Section 187 BNSS, 2023'
        },
        {
          id: 'q3-2',
          question: 'Under Section 479 of the BNSS, a first-time undertrial offender (who has never been convicted of any offence in the past) shall be released on bail after serving:',
          options: [
            'One-third (1/3) of the maximum period of imprisonment',
            'One-half (1/2) of the maximum period of imprisonment',
            'One-fourth (1/4) of the maximum period of imprisonment',
            'Ninety (90) days in custody unconditionally'
          ],
          correctIndex: 0,
          explanation: 'Section 479(1) Proviso BNSS provides that first-time undertrials are entitled to bail upon serving one-third of the maximum imprisonment period (Option A).',
          statutoryReference: 'Section 479(1) Proviso BNSS, 2023'
        },
        {
          id: 'q3-3',
          question: 'Under Section 35(3) BNSS, where a person is reasonably suspected of an offence punishable with imprisonment up to 7 years, the police officer:',
          options: [
            'Must effect immediate custodial arrest without warrant',
            'Must obtain prior approval from the Chief Judicial Magistrate before any notice',
            'Must issue a notice of appearance directing the person to appear before him',
            'Must refer the matter to civil arbitration'
          ],
          correctIndex: 2,
          explanation: 'Section 35(3) BNSS mandates issuance of a notice of appearance where arrest is not required under the specified statutory grounds (Option C).',
          statutoryReference: 'Section 35(3) BNSS, 2023'
        }
      ]
    }
  },

  // LEVEL 4
  {
    id: 'arc-4',
    arcNumber: 4,
    title: 'Level 4: The Courtroom Arena',
    subtitle: 'Trial Procedures, Charge Framing (Secs. 234–247) & Bail Gates',
    subjectBadge: 'Trial Practice & Procedure',
    readStage: {
      overview: 'Sections 234 to 247 BNSS govern charges. Distinct charge for every distinct offence under Section 241; Joinder of 3 offences of same kind within 12 months under Section 242; and alteration at any time before judgment under Section 239. Also covers regular bail under Section 480/483 and anticipatory bail under Section 482.',
      keySections: [
        {
          section: 'Section 239 BNSS',
          title: 'Court May Alter Charge At Any Time Before Judgment',
          ingredients: ['Any court may alter or add to any charge at any time before judgment is pronounced.']
        },
        {
          section: 'Section 242 & 243 BNSS',
          title: 'Joinder of Charges & Same Transaction',
          ingredients: ['3 offences of same kind within 12 months, or offences committed in one series so connected as to form same transaction.']
        },
        {
          section: 'Section 482 BNSS',
          title: 'Anticipatory Bail Gates',
          ingredients: ['Direction for grant of bail to person apprehending arrest (High Court or Sessions Court).']
        }
      ],
      numericalThresholds: [
        '3 Offences within 12 Months: Joinder threshold under Section 242 BNSS.',
        'Any Time Before Judgment: Time limit to alter charges under Section 239 BNSS.'
      ]
    },
    understandStage: {
      animeModelTitle: 'Grand Tournament Rules: Joinder & Mid-Fight Charge Alteration',
      animeConcept: 'Original Tier-2: Tournament Arena Rules & Tactical Mid-Trial Shifts',
      doctrine: 'The Same Transaction Principle & Section 239 BNSS Alteration',
      visualBreakdown: 'Multiple offences committed in one continuous transaction are tried together in a single consolidated charge. The judge can alter charges mid-trial right up to the final second before verdict is pronounced.',
      tacticalProsecutionTip: 'When drafting alternate charges under Section 240, frame alternative counts (e.g. S.103 vs S.306) to prevent acquittal if direct intent cannot be proven.'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: Framing of Charges and Section 239 BNSS alteration.',
      audioTranscript: 'Welcome to Level 4: The Courtroom Arena. Remember Section 239 allows alteration of charges at any time before judgment. Under Section 242, three offences of the same kind committed within 12 months can be charged and tried together in one trial. Sections 480 through 484 govern bail, with anticipatory bail handled under Section 482 BNSS.'
    },
    testStage: {
      drillTitle: 'Level 4 Boss Battle (Trial Procedure, Charge Framing & Bail Gates)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q4-1',
          question: 'Under Section 239 of the BNSS, 2023, when can a criminal court alter or add to any charge?',
          options: [
            'Only before prosecution evidence starts',
            'Only with the written consent of the Public Prosecutor',
            'Only upon an application moved by the defense counsel',
            'At any time before judgment is pronounced'
          ],
          correctIndex: 3,
          explanation: 'Section 239 BNSS empowers the court to alter or add to any charge at any time before judgment is pronounced (Option D).',
          statutoryReference: 'Section 239 BNSS, 2023'
        },
        {
          id: 'q4-2',
          question: 'Under Section 242(1) of the BNSS, how many offences of the same kind committed by an accused within what time period may be charged with and tried at one trial?',
          options: [
            'Three offences within 12 months',
            'Two offences within 6 months',
            'Four offences within 18 months',
            'Any number of offences within 2 years'
          ],
          correctIndex: 0,
          explanation: 'Section 242(1) BNSS specifies that an accused may be charged and tried at one trial for not more than three offences of the same kind committed within a period of twelve months (Option A).',
          statutoryReference: 'Section 242(1) BNSS, 2023'
        },
        {
          id: 'q4-3',
          question: 'Under Section 482 of BNSS, which courts possess concurrent jurisdiction to grant Anticipatory Bail?',
          options: [
            'Only the Chief Judicial Magistrate',
            'The High Court and the Court of Session',
            'Only the Supreme Court of India',
            'Any Metropolitan Magistrate court'
          ],
          correctIndex: 1,
          explanation: 'Section 482 BNSS (corresponding to Old 438 CrPC) confers anticipatory bail powers specifically on the High Court or the Court of Session (Option B).',
          statutoryReference: 'Section 482 BNSS, 2023'
        }
      ]
    }
  },

  // LEVEL 5
  {
    id: 'arc-5',
    arcNumber: 5,
    title: 'Level 5: The Truth Crest Chamber',
    subtitle: 'BSA Evidence, Confessions & Digital Records (Sec. 63)',
    subjectBadge: 'Law of Evidence',
    readStage: {
      overview: 'Section 23(1) BSA confirms confessions to police officers have 0% value (Illusion Ban), but Section 23(2) allows recovery of physical facts. Section 63 BSA replaces Section 65B with standardized digital certificates signed by device custodians.',
      keySections: [
        {
          section: 'Section 23(1) & (2) BSA',
          title: 'Police Confessions vs Discovery of Physical Fact',
          ingredients: ['Confession to police inadmissible; information leading to discovery of physical fact is admissible under S.23(2).']
        },
        {
          section: 'Section 63 BSA',
          title: 'Admissibility of Electronic Records & Certificate',
          ingredients: ['Replaces 65B IEA; certificate can be signed by person managing the system or device custodian under Schedule format.']
        },
        {
          section: 'Section 24 BSA',
          title: 'Confession Caused by Inducement, Threat or Promise',
          ingredients: ['Confession in criminal proceeding irrelevant if caused by inducement, threat or promise proceeding from person in authority.']
        }
      ],
      numericalThresholds: [
        'Section 63(4): Mandatory digital certificate requirement.',
        'Schedule Part A & Part B: The two-part certificate format under BSA.'
      ]
    },
    understandStage: {
      animeModelTitle: 'Police Illusion Ban & Digital Armor Verification',
      animeConcept: 'Original Tier-2: Crest of Objective Truth & Digital Hash Armor',
      doctrine: 'Arjun Panditrao Khotkar (2020 7 SCC 1) & Pulukuri Kottaya (1947)',
      visualBreakdown: 'Police confessions are treated as coerced illusions with zero value. Only physical discoveries pierce the illusion. For WhatsApp chats and CDRs, Section 63 digital certificate verification is required.',
      tacticalProsecutionTip: 'Always tender the Section 63 certificate with the electronic device printout in Examination-in-Chief.'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: Section 23 confessions and Section 63 BSA electronic records.',
      audioTranscript: 'Welcome to Level 5: The Truth Crest Chamber. Remember the golden rule: police confessions have zero evidentiary value, but the discovery of a physical fact under Section 23(2) is admissible. For electronic records, Section 63 now permits system managers or custodians to issue the certificate.'
    },
    testStage: {
      drillTitle: 'Level 5 Boss Battle (Evidence, Confessions & Section 63 Digital Records)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q5-1',
          question: 'Under Section 63(4) of the BSA, 2023, who is competent to sign the certificate of electronic evidence?',
          options: [
            'Only the investigating police officer who seized the device',
            'Only a certified government cyber forensic examiner',
            'A person occupying a responsible official position in relation to device operation or management',
            'The Judicial Magistrate recording remand'
          ],
          correctIndex: 2,
          explanation: 'Section 63(4) BSA permits the custodian or person occupying a responsible official position in relation to the operation or management of the relevant device/system to sign the statutory certificate (Option C).',
          statutoryReference: 'Section 63(4) Bharatiya Sakshya Adhiniyam, 2023'
        },
        {
          id: 'q5-2',
          question: 'Under Section 23(2) of the BSA, 2023 (corresponding to Section 27 of Old Evidence Act), what portion of information from an accused in police custody is admissible?',
          options: [
            'The entire confession including motive and background narrative',
            'None of it, as police custody statements are void ab initio',
            'Only statements attested by three independent witnesses',
            'Only so much of the information as relates distinctly to the fact thereby discovered'
          ],
          correctIndex: 3,
          explanation: 'Section 23(2) BSA strictly limits admissibility to distinct information leading directly to the physical discovery of a fact (Option D).',
          statutoryReference: 'Section 23(2) BSA, 2023'
        },
        {
          id: 'q5-3',
          question: 'Under Section 24 of the BSA, 2023, a confession made by an accused person is irrelevant in a criminal proceeding if:',
          options: [
            'It appears to have been caused by inducement, threat or promise proceeding from a person in authority',
            'It was made without legal counsel present in the room',
            'It was made after 6 PM during evening hours',
            'It was transcribed electronically without audio recording'
          ],
          correctIndex: 0,
          explanation: 'Section 24 BSA explicitly renders confessions irrelevant if caused by inducement, threat, or promise proceeding from a person in authority (Option A).',
          statutoryReference: 'Section 24 BSA, 2023'
        }
      ]
    }
  },

  // LEVEL 6
  {
    id: 'arc-6',
    arcNumber: 6,
    title: 'Level 6: Imperial Officer Citadel',
    subtitle: 'Prevention of Corruption Act (Secs. 17A, 19, 20) & DSPE Act',
    subjectBadge: 'Anti-Corruption & Vigilance',
    readStage: {
      overview: 'Section 17A of PoCA requires prior approval before inquiry into official decisions, except in live bribery trap cases. Section 19 prescribes strict 3+1 month sanction timeline. Section 20 creates mandatory corruption presumption upon proved gratification. Section 6 DSPE Act governs CBI jurisdiction.',
      keySections: [
        {
          section: 'Section 17A PoCA, 1988',
          title: 'Prior Approval Requirement (Trap Case Exception)',
          ingredients: ['Prior approval mandatory before police inquiry into public servant decisions, EXCLUDING on-the-spot trap cases.']
        },
        {
          section: 'Section 19 & 20 PoCA',
          title: 'Sanction Timeline & Mandatory Presumption',
          ingredients: [
            'Section 19: Sanction decision within 3 months (+1 month extension).',
            'Section 20: Mandatory presumption of corruption once demand and acceptance of gratification are proved.'
          ]
        },
        {
          section: 'Section 6 DSPE Act, 1946',
          title: 'State Consent for CBI Jurisdiction',
          ingredients: ['Withdrawal of general consent does not extinguish CBI jurisdiction over already registered FIRs.']
        }
      ],
      numericalThresholds: [
        '3 Months (+1 Month): Sanction timeline under Section 19 PoCA.',
        'Trap Exception: Section 17A prior approval does not apply to live red-handed arrest.'
      ]
    },
    understandStage: {
      animeModelTitle: 'The Imperial Officer Shield vs. The Trap Presumption',
      animeConcept: 'Original Tier-2: Imperial Officer Shield vs. Mandatory Trap Presumption',
      doctrine: 'State of Lokayuktha v. C.B. Nagaraj (2025) & Neeraj Dutta (2023)',
      visualBreakdown: 'Public servants carry an official shield under Section 17A protecting official decisions. But if caught red-handed in a live trap, the shield shatters instantly, and Section 20 presumption strikes automatically.',
      tacticalProsecutionTip: 'Even if the complainant turns hostile, prove demand and acceptance through shadow witnesses and forensic phenolphthalein tests (Neeraj Dutta).'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: Prevention of Corruption Act Sections 17A, 19, and 20.',
      audioTranscript: 'Welcome to Level 6: Imperial Officer Citadel. Under Section 17A of the PC Act, no inquiry can start without government approval unless it is a red-handed trap. Under Section 19, the sanction timeline is 3 months plus 1 month extension. Under Section 20, the presumption of corruption is mandatory once gratification is proven.'
    },
    testStage: {
      drillTitle: 'Level 6 Boss Battle (Anti-Corruption, Sanctions & Trap Presumptions)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q6-1',
          question: 'Under Section 17A of the Prevention of Corruption Act, 1988, prior approval of the competent authority is NOT required for an inquiry if:',
          options: [
            'The public servant is arrested on the spot on the charge of accepting or attempting to accept illegal gratification (Trap Case)',
            'The public servant has retired from service',
            'The loss to the public exchequer exceeds ₹50 Lakhs',
            'The inquiry is conducted by an officer above the rank of SP'
          ],
          correctIndex: 0,
          explanation: 'Section 17A explicitly excludes trap cases where the public servant is arrested on the spot taking a bribe (Option A).',
          statutoryReference: 'Section 17A Prevention of Corruption Act, 1988'
        },
        {
          id: 'q6-2',
          question: 'Under the Second Proviso to Section 19(1) of the Prevention of Corruption Act, 1988, the competent authority must convey its decision on sanction within a period of:',
          options: [
            'One month (+15 days extension)',
            'Six months strictly with no extension permitted',
            'Three months, extendable by one further month for legal consultation (3 + 1 months)',
            'Twelve months from the date of submission of the police report'
          ],
          correctIndex: 2,
          explanation: 'Section 19(1) Second Proviso prescribes three months, extendable by one further month where consultation is required (Option C).',
          statutoryReference: 'Section 19(1) PoCA, 1988'
        },
        {
          id: 'q6-3',
          question: 'Under Section 20 of the PoCA, 1988, once it is proved that a public servant accepted any gratification, the presumption that he accepted it as a motive or reward is:',
          options: [
            'Discretionary for the Special Court to draw',
            'Applicable only in cases investigated by the CBI',
            'Void as violative of the right against self-incrimination under Article 20(3)',
            'Mandatory ("it shall be presumed") unless the contrary is proved'
          ],
          correctIndex: 3,
          explanation: 'Section 20 PoCA uses the mandatory statutory formula "it shall be presumed", shifting the burden of proof onto the accused (Option D).',
          statutoryReference: 'Section 20 Prevention of Corruption Act, 1988'
        }
      ]
    }
  },

  // LEVEL 7
  {
    id: 'arc-7',
    arcNumber: 7,
    title: 'Level 7: The Null-Stone Labyrinth',
    subtitle: 'PMLA (Secs. 5, 45 Twin Bail Conditions) & Cyber Crimes',
    subjectBadge: 'Economic Offenses & Cyber Law',
    readStage: {
      overview: 'PMLA Section 5 provisional attachment has a maximum 180-day lifespan. Section 45 imposes twin bail conditions, but contains 4 statutory exemption keys: minors under 16, women, sick/infirm, or money laundering under ₹1 Crore. Also covers Information Technology Act offenses and landmark rulings.',
      keySections: [
        {
          section: 'Section 5(1) PMLA',
          title: 'Provisional Attachment of Property (180 Days)',
          ingredients: ['Valid for maximum 180 days from date of order, subject to confirmation by Adjudicating Authority.']
        },
        {
          section: 'Section 45 PMLA',
          title: 'Twin Bail Conditions & The 4 Exemption Keys',
          ingredients: [
            'Twin conditions reverse the burden of proof.',
            'First Proviso 4 Exemptions: Minor under 16 years, woman, sick or infirm, or laundering amount under ₹1 Crore.'
          ]
        },
        {
          section: 'IT Act 2000 & Shreya Singhal (2015)',
          title: 'Cyber Crimes & Unconstitutional Provisions',
          ingredients: ['Section 66A IT Act struck down by Supreme Court in Shreya Singhal (2015) as violative of Article 19(1)(a).']
        }
      ],
      numericalThresholds: [
        '180 Days: Maximum validity of provisional attachment under Section 5(1) PMLA.',
        'Under ₹1 Crore: Threshold exemption for twin bail conditions under Section 45 PMLA.'
      ]
    },
    understandStage: {
      animeModelTitle: 'Null-Stone Shackle Bail Chains & Asset Freezing Orders',
      animeConcept: 'Original Tier-2: Null-Stone Shackle & Provisional Asset Freezing Orders',
      doctrine: 'Vijay Madanlal Choudhary v. Union of India (2022 SCC OnLine SC 929)',
      visualBreakdown: 'PMLA twin conditions shackle the accused with a reversed burden of proof like Null-Stone shackles, unless unlocked by the 4 statutory keys. Section 5 acts like an immediate freeze on assets for 180 days.',
      tacticalProsecutionTip: 'Always check if the laundering amount is below ₹1 Crore when opposing bail under Section 45 PMLA.'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: PMLA Section 5 attachment and Section 45 twin bail conditions.',
      audioTranscript: 'Welcome to Level 7: The Null-Stone Labyrinth. Remember the 180-day lifespan of provisional attachment under Section 5 PMLA, and the four exceptions to the twin bail conditions under Section 45: minors under 16, women, sick or infirm, and laundering under one crore rupees.'
    },
    testStage: {
      drillTitle: 'Level 7 Boss Battle (PMLA Twin Bail Conditions & Cyber Crimes)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q7-1',
          question: 'Under Section 45(1) of the PMLA, 2002, the twin bail conditions DO NOT apply if the money laundered is:',
          options: [
            'Less than ₹50 Lakhs',
            'Less than ₹5 Crores',
            'Accused is a first-time economic offender',
            'Less than ₹1 Crore'
          ],
          correctIndex: 3,
          explanation: 'The first proviso to Section 45(1) PMLA exempts accused persons where the amount laundered is under ₹1 Crore, as well as women, minors under 16, and the sick or infirm (Option D).',
          statutoryReference: 'Section 45(1) Proviso PMLA, 2002'
        },
        {
          id: 'q7-2',
          question: 'Under Section 5(1) of the PMLA, 2002, an order of provisional attachment of proceeds of crime ceases to have effect after how many days?',
          options: ['60 days', '180 days', '90 days', '1 year'],
          correctIndex: 1,
          explanation: 'Section 5(1) PMLA sets a maximum 180-day lifespan for provisional attachment orders (Option B).',
          statutoryReference: 'Section 5(1) Prevention of Money Laundering Act, 2002'
        },
        {
          id: 'q7-3',
          question: 'In the landmark judgment Shreya Singhal v. Union of India (2015), which provision of the Information Technology Act, 2000 was struck down as unconstitutional?',
          options: [
            'Section 66A (Offensive messages)',
            'Section 43A (Data protection and compensation)',
            'Section 67 (Publishing obscene information)',
            'Section 69A (Power to issue directions for blocking)'
          ],
          correctIndex: 0,
          explanation: 'Section 66A IT Act was struck down as vague, overbroad, and violating freedom of speech under Article 19(1)(a) of the Constitution (Option A).',
          statutoryReference: 'Shreya Singhal v. Union of India (2015) 5 SCC 1'
        }
      ]
    }
  },

  // LEVEL 8
  {
    id: 'arc-8',
    arcNumber: 8,
    title: 'Level 8: The Supreme Jurist Summit',
    subtitle: 'Sec. 531 BNSS Transition, POCSO Act, NI Act Sec. 138, JJ Act',
    subjectBadge: 'Transitional & Specialized Codes',
    readStage: {
      overview: 'Section 531 BNSS governs the July 1, 2024 cutoff. Offence before July 1, 2024 = IPC charges (Article 20(1)). Investigation before July 1, 2024 = CrPC savings (Prince). Appeals filed on or after July 1, 2024 = BNSS Section 415 (Abdul Khader). Also covers POCSO Act 2012 Section 19 mandatory reporting, NI Act Section 138 timelines, and Juvenile Justice Act Section 15 preliminary assessment.',
      keySections: [
        {
          section: 'Section 531 BNSS',
          title: 'Repeal & Saving Clauses (July 1, 2024 Cutoff)',
          ingredients: ['Pending investigations and trials proceed under CrPC; appeals filed after July 1, 2024 lie under BNSS Section 415.']
        },
        {
          section: 'Section 19 & 29 POCSO Act, 2012',
          title: 'Mandatory Reporting & Presumption of Guilt',
          ingredients: ['Mandatory reporting under Sec. 19; mandatory statutory presumption under Sec. 29.']
        },
        {
          section: 'Section 138 NI Act, 1881',
          title: 'Dishonour of Cheque Timelines',
          ingredients: ['Notice within 30 days of dishonour memo; 15 days payment window; complaint filed within 1 month.']
        },
        {
          section: 'Section 15 JJ Act, 2015',
          title: 'Preliminary Assessment for 16–18 Year Olds',
          ingredients: ['Assessment by Juvenile Justice Board to evaluate physical and mental capacity to commit heinous offence.']
        }
      ],
      numericalThresholds: [
        'July 1, 2024: Effective enforcement cutoff date.',
        '30 Days / 15 Days / 1 Month: Section 138 NI Act statutory clock.',
        '16 to 18 Years: Preliminary assessment age under Section 15 Juvenile Justice Act, 2015.',
        '6 Months: Penalty under Section 21 POCSO for failure to report.'
      ]
    },
    understandStage: {
      animeModelTitle: 'The July 1, 2024 Cutoff Gate & Child Sanctuary Protections',
      animeConcept: 'Original Tier-2: Divergence Line & Temporal Statute Cutoff',
      doctrine: 'Abdul Khader v. State of Kerala (2024) & Prince v. State (NCT of Delhi)',
      visualBreakdown: 'Crime committed before midnight June 30, 2024? IPC governs the offence. Appeal filed after July 1, 2024? BNSS governs the procedural petition. POCSO Act creates an absolute reporting sanctuary.',
      tacticalProsecutionTip: 'In written Mains questions, always cite Abdul Khader when addressing whether an appeal against a pre-July 1 conviction lies under CrPC or BNSS.'
    },
    listenStage: {
      voiceSummary: 'AI Coach Briefing: Section 531 BNSS transitional law, POCSO, and Section 138 NI Act.',
      audioTranscript: 'Welcome to Level 8: The Supreme Jurist Summit. In Abdul Khader v. State of Kerala, the court settled that appeals filed on or after July 1, 2024 must be filed under Section 415 BNSS. Under Section 138 of the NI Act, remember the strict notice and complaint timelines. Under the JJ Act, preliminary assessment applies to minors between 16 and 18 years in heinous offences.'
    },
    testStage: {
      drillTitle: 'Level 8 Boss Battle (Transitional Law, POCSO, NI Act & JJ Act)',
      passRequirement: 'Score >= 80% (+2.5 marks for correct, -0.833 marks for incorrect)',
      questions: [
        {
          id: 'q8-1',
          question: 'An appeal filed on August 15, 2024 against a conviction delivered under IPC/CrPC on June 15, 2024 must be instituted under:',
          options: [
            'Section 374 CrPC, 1973',
            'Letters Patent Appeal rules under High Court charter',
            'Section 415 BNSS, 2023',
            'Article 226 writ petition of the Constitution only'
          ],
          correctIndex: 2,
          explanation: 'In Abdul Khader v. State of Kerala (2024), it was held that any appeal filed on or after July 1, 2024 must be instituted under Section 415 of the Bharatiya Nagarik Suraksha Sanhita, 2023 (Option C).',
          statutoryReference: 'Section 415 & 531 BNSS & Abdul Khader (2024)'
        },
        {
          id: 'q8-2',
          question: 'Under Section 138 of the Negotiable Instruments Act, 1881, within how many days of receiving information of cheque dishonour must the statutory demand notice be sent to the drawer?',
          options: ['30 days', '15 days', '45 days', '60 days'],
          correctIndex: 0,
          explanation: 'Section 138(b) NI Act requires demand for payment to be made in writing within thirty (30) days of receipt of information of dishonour from the bank (Option A).',
          statutoryReference: 'Section 138(b) Negotiable Instruments Act, 1881'
        },
        {
          id: 'q8-3',
          question: 'Under Section 21 of the POCSO Act, 2012, any person who fails to report the commission of an offence under Section 19 or Section 20 shall be punished with:',
          options: [
            'Fine of ₹1,000 only without custodial sentence',
            'Imprisonment up to two (2) years with mandatory hard labor',
            'Disqualification from public service for five years',
            'Imprisonment up to six (6) months, or fine, or both'
          ],
          correctIndex: 3,
          explanation: 'Section 21 POCSO Act penalizes failure to report with imprisonment up to six months or fine or both (Option D).',
          statutoryReference: 'Section 21 POCSO Act, 2012'
        },
        {
          id: 'q8-4',
          question: 'Under Section 15 of the Juvenile Justice (Care and Protection of Children) Act, 2015, preliminary assessment to determine if a child should be tried as an adult is conducted for children who have completed:',
          options: [
            '12 years in any cognizable offence',
            '16 years of age in heinous offences',
            '14 years in petty offences',
            '18 years of age retroactively'
          ],
          correctIndex: 1,
          explanation: 'Section 15 JJ Act mandates preliminary assessment by the Board for a child between 16 and 18 years alleged to have committed a heinous offence (Option B).',
          statutoryReference: 'Section 15 Juvenile Justice Act, 2015'
        }
      ]
    }
  }
];

export const WHIS_STATUTORY_NUMBER_MATRIX: WhisMatrixItem[] = [
  // Ages & Capacity
  {
    id: 'mat-1',
    category: 'Ages & Capacity',
    statute: 'Bharatiya Nyaya Sanhita, 2023',
    section: 'Section 20 BNS',
    keyMetric: '< 7 Years',
    operativeRule: 'Absolute criminal immunity (Doli Incapax). Act of child under 7 is never an offence.',
    prosecutionTrap: 'Do not confuse with 12 years. 7 to 12 is qualified immunity under Section 21.'
  },
  {
    id: 'mat-2',
    category: 'Ages & Capacity',
    statute: 'Bharatiya Nyaya Sanhita, 2023',
    section: 'Section 21 BNS',
    keyMetric: '7 to 12 Years',
    operativeRule: 'Qualified immunity. Exemption depends on proof of absence of mature understanding.',
    prosecutionTrap: 'Burden of proving immature understanding lies on defense under Section 108 BSA.'
  },
  {
    id: 'mat-3',
    category: 'Ages & Capacity',
    statute: 'Juvenile Justice Act, 2015',
    section: 'Section 15 JJ Act',
    keyMetric: '16 to 18 Years',
    operativeRule: 'Preliminary assessment by JJ Board for heinous offences to evaluate if tried as adult.',
    prosecutionTrap: 'Applies only to heinous offences (punishable with min 7 years), not serious or petty offences.'
  },
  {
    id: 'mat-4',
    category: 'Custody, Remand & Bail',
    statute: 'Bharatiya Nagarik Suraksha Sanhita',
    section: 'Section 187(2) & (3) BNSS',
    keyMetric: '15 Days in 40/60 Days',
    operativeRule: 'Police remand of up to 15 days can be granted in whole or in parts across first 40 or 60 days.',
    prosecutionTrap: 'Overrules Anupam Kulkarni (1992). Custody is no longer limited to initial 15 days from arrest.'
  },
  {
    id: 'mat-5',
    category: 'Custody, Remand & Bail',
    statute: 'Bharatiya Nagarik Suraksha Sanhita',
    section: 'Section 479 BNSS',
    keyMetric: '1/3rd vs 1/2 Sentence',
    operativeRule: 'First-time undertrials released on bail after 1/3rd maximum term; other undertrials after 1/2.',
    prosecutionTrap: 'Does NOT apply to offences punishable with death or life imprisonment.'
  },
  {
    id: 'mat-6',
    category: 'Custody, Remand & Bail',
    statute: 'Bharatiya Nagarik Suraksha Sanhita',
    section: 'Section 35(3) BNSS',
    keyMetric: 'Offences ≤ 7 Years',
    operativeRule: 'Mandatory Notice of Appearance before arrest unless specific Section 35(1) criteria are met.',
    prosecutionTrap: 'Failure to record reasons for arrest in sub-7 year cases leads to contempt under Arnesh Kumar.'
  },
  {
    id: 'mat-7',
    category: 'Trial & Procedure',
    statute: 'Bharatiya Nagarik Suraksha Sanhita',
    section: 'Section 239 BNSS',
    keyMetric: 'Any Time Before Judgment',
    operativeRule: 'Court may alter or add to any charge at any time before judgment is pronounced.',
    prosecutionTrap: 'If alteration prejudices the defense, court must recall witnesses under Section 240 BNSS.'
  },
  {
    id: 'mat-8',
    category: 'Trial & Procedure',
    statute: 'Bharatiya Nagarik Suraksha Sanhita',
    section: 'Section 242(1) BNSS',
    keyMetric: '3 Offences in 12 Months',
    operativeRule: 'Joinder of charges: Maximum 3 offences of the same kind committed within 12 months in one trial.',
    prosecutionTrap: 'Does not apply to offences committed against different victims unless forming same transaction.'
  },
  {
    id: 'mat-9',
    category: 'Corruption & Vigilance',
    statute: 'Prevention of Corruption Act, 1988',
    section: 'Section 17A PoCA',
    keyMetric: 'Trap Exception (0 Days)',
    operativeRule: 'Prior approval mandatory for inquiry into official decisions, EXCLUDING live bribery trap cases.',
    prosecutionTrap: 'Trap cases require zero prior approval. Section 17A applies strictly to policy recommendation acts.'
  },
  {
    id: 'mat-10',
    category: 'Corruption & Vigilance',
    statute: 'Prevention of Corruption Act, 1988',
    section: 'Section 19(1) Proviso PoCA',
    keyMetric: '3 Months (+1 Month)',
    operativeRule: 'Sanction decision must be conveyed within 3 months, extendable by 1 month for legal consultation.',
    prosecutionTrap: 'Failure to convey within 4 months does not create deemed sanction without court declaration.'
  },
  {
    id: 'mat-11',
    category: 'Corruption & Vigilance',
    statute: 'Prevention of Corruption Act, 1988',
    section: 'Section 20 PoCA',
    keyMetric: 'Mandatory Presumption',
    operativeRule: 'Statutory presumption of corruption ("it shall be presumed") once gratification is proved.',
    prosecutionTrap: 'Demand and acceptance must both be proved independently before Section 20 can be triggered.'
  },
  {
    id: 'mat-12',
    category: 'Economic & Special Laws',
    statute: 'PMLA, 2002',
    section: 'Section 5(1) PMLA',
    keyMetric: '180 Days Max',
    operativeRule: 'Provisional attachment of proceeds of crime valid for maximum 180 days from order date.',
    prosecutionTrap: 'Must be confirmed by Adjudicating Authority under Section 8 within 180 days, or attachment lapses.'
  },
  {
    id: 'mat-13',
    category: 'Economic & Special Laws',
    statute: 'PMLA, 2002',
    section: 'Section 45(1) Proviso PMLA',
    keyMetric: '< ₹1 Crore / 4 Keys',
    operativeRule: 'Twin bail conditions do NOT apply if amount < ₹1 Crore, or if applicant is woman, minor <16, or sick/infirm.',
    prosecutionTrap: 'These 4 keys give the judge discretion to grant bail without meeting the stringent twin tests.'
  },
  {
    id: 'mat-14',
    category: 'Economic & Special Laws',
    statute: 'Negotiable Instruments Act, 1881',
    section: 'Section 138 NI Act',
    keyMetric: '30d Notice / 15d Pay / 1mo',
    operativeRule: 'Statutory demand notice within 30 days of dishonour; 15 days payment window; complaint within 1 month.',
    prosecutionTrap: 'Cause of action arises strictly on the 16th day after receipt of notice, not on the date of notice.'
  },
  {
    id: 'mat-15',
    category: 'Economic & Special Laws',
    statute: 'Bharatiya Nyaya Sanhita, 2023',
    section: 'Section 303(2) Proviso BNS',
    keyMetric: '< ₹5,000 Restored',
    operativeRule: 'Community service authorized as alternative punishment for theft of property under ₹5,000 where restored.',
    prosecutionTrap: 'Both conditions are conjunctive: value under ₹5,000 AND stolen property must be returned/restored.'
  },
  {
    id: 'mat-16',
    category: 'Economic & Special Laws',
    statute: 'Bharatiya Nyaya Sanhita, 2023',
    section: 'Section 103(2) BNS',
    keyMetric: '5 or More Persons',
    operativeRule: 'Mob Lynching: Murder committed by group of 5 or more persons acting in concert on discriminatory grounds.',
    prosecutionTrap: 'Punishment is mandatory Death or Life Imprisonment, with fine. No lesser sentence permitted.'
  }
];

