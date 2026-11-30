/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DailyMissionConcept {
  id: string;
  statute: string;
  section: string;
  title: string;
  category: 'Substantive Criminal Law' | 'Procedural Criminal Law' | 'Law of Evidence' | 'Special & Anti-Corruption' | 'Economic Offences';
  difficulty: 'High-Yield' | 'Critical Benchmark' | 'Mastery';
  xpReward: number;
  coreRule: string;
  ingredients: string[];
  landmarkRulings: string;
  upscTrap: string;
  whisSenseiMemoryKey: string;
  suggestedLevelIndex: number; // 0 to 7 matching CURRICULUM_ARCS
}

export const DAILY_MISSION_CONCEPTS: DailyMissionConcept[] = [
  {
    id: 'dm-bnss-187',
    statute: 'BNSS, 2023',
    section: 'Section 187 BNSS',
    title: '15-Day Police Custody in Staggered Parts',
    category: 'Procedural Criminal Law',
    difficulty: 'Critical Benchmark',
    xpReward: 250,
    coreRule: 'Overrules CBI v. Anupam Kulkarni (1992). The 15 days of police custody need not be consecutive; it can be granted in whole or in parts across the first 40 days (for sub-10 year offences) or 60 days (for 10+ year, life, or death offences).',
    ingredients: [
      'Maximum total police custody remains capped at 15 days.',
      'Flexible window: Day 1 to 40 (or 60) instead of old strict initial 15-day ceiling.',
      'Default bail right under Section 187(3) still triggers on Day 60 or Day 90.'
    ],
    landmarkRulings: 'Overruled CBI v. Anupam Kulkarni (1992); reaffirmed by SC in recent BNSS transition benches (2024–2025).',
    upscTrap: 'Examiner asks: "Can a Magistrate grant police custody on Day 28 of detention?" Under CrPC S.167: NO. Under BNSS S.187: YES, provided total police custody hasn\'t exceeded 15 days.',
    whisSenseiMemoryKey: 'Whis: "Think of Section 187 as a 15-token energy vault that police can draw in installments over 40/60 solar days!"',
    suggestedLevelIndex: 2
  },
  {
    id: 'dm-bsa-63',
    statute: 'BSA, 2023',
    section: 'Section 63 BSA',
    title: 'Digital Evidence Certification (Ex-65B IEA)',
    category: 'Law of Evidence',
    difficulty: 'Critical Benchmark',
    xpReward: 250,
    coreRule: 'Secondary electronic records (WhatsApp chats, CCTV footage, call detail records) require a mandatory Section 63(4) Certificate signed by the person in lawful control or an expert/system manager.',
    ingredients: [
      'Schedule Part A and Part B certificate format integrated directly into statute.',
      'Signed by device custodian or computer system administrator.',
      'Primary digital records (the actual physical phone/server produced in court) require no certificate.'
    ],
    landmarkRulings: 'Arjun Panditrao Khotkar v. Kailash Kushanrao Gorantyal (2020) 3-Judge Bench codified into statutory schedule.',
    upscTrap: 'Is a certificate needed if the original phone is produced directly in the witness box? NO, Section 63 applies only to secondary electronic printouts/copies.',
    whisSenseiMemoryKey: 'Whis: "Digital Haki Certificate: Without the S.63 seal, electronic printouts vanish into legal mist!"',
    suggestedLevelIndex: 4
  },
  {
    id: 'dm-bns-20-21',
    statute: 'BNS, 2023',
    section: 'Sections 20 & 21 BNS',
    title: 'Infancy & Doli Incapax Age Gates',
    category: 'Substantive Criminal Law',
    difficulty: 'High-Yield',
    xpReward: 250,
    coreRule: 'Section 20 grants absolute immunity for acts committed by children under 7 years of age (Doli Incapax). Section 21 provides qualified immunity for children between 7 and 12 years if they lack sufficient maturity of understanding.',
    ingredients: [
      'Under 7 years: Conclusive presumption of innocence, no inquiry into understanding.',
      '7 to 12 years: Court examines whether the child understood the nature and consequences of conduct.',
      'Matches former Sections 82 and 83 of the Indian Penal Code.'
    ],
    landmarkRulings: 'Ulla Mahapatra v. The King (1950) on evaluating maturity of child in homicidal acts.',
    upscTrap: 'Examiner tests: "Does an 8-year-old child enjoy automatic absolute immunity?" NO, immunity is qualified; prosecution can show mature understanding.',
    whisSenseiMemoryKey: 'Whis: "Level 1 Shield: Age < 7 is an impenetrable diamond barrier; Age 7-12 is a glass shield tested by maturity!"',
    suggestedLevelIndex: 0
  },
  {
    id: 'dm-bnss-35',
    statute: 'BNSS, 2023',
    section: 'Section 35 BNSS',
    title: 'Mandatory Notice of Appearance for Sub-7-Year Offences',
    category: 'Procedural Criminal Law',
    difficulty: 'High-Yield',
    xpReward: 250,
    coreRule: 'Replaces Section 41A CrPC. For offences punishable with up to 7 years imprisonment, police must issue a Notice of Appearance rather than making routine arrests, unless specific custodial necessity criteria are certified.',
    ingredients: [
      'Police officer must record reasons for making or not making arrest.',
      'Section 35(7) BNSS: Prior permission of Deputy Superintendent of Police (DSP) required before arresting elderly (60+) or infirm in minor offences.',
      'Failure to comply exposes investigating officer to departmental action and contempt of court.'
    ],
    landmarkRulings: 'Arnesh Kumar v. State of Bihar (2014) & Satender Kumar Antil v. CBI (2022).',
    upscTrap: 'Arrest for sub-7-year offences is the exception, not the rule. Can arrest be made solely because an FIR is registered? Never.',
    whisSenseiMemoryKey: 'Whis: "Section 35 is the Gatekeeper\'s scroll: Summon before shackles unless flight risk is proven!"',
    suggestedLevelIndex: 2
  },
  {
    id: 'dm-poca-17a',
    statute: 'PoCA, 1988',
    section: 'Section 17A Prevention of Corruption Act',
    title: 'Prior Approval Shield for Public Servants',
    category: 'Special & Anti-Corruption',
    difficulty: 'Mastery',
    xpReward: 250,
    coreRule: 'No police officer shall conduct any inquiry or investigation into any offence alleged to have been committed by a public servant relating to recommendations made or decisions taken in discharge of official functions without prior approval of competent authority.',
    ingredients: [
      'Strict 3-month statutory window (extendable by 1 month) for competent authority to decide.',
      'CRUCIAL EXCEPTION: Zero prior approval required for cases involving arrest on the spot on the charge of accepting or attempting to accept illegal gratification (Trap Cases)!',
      'Protects bonafide bureaucratic decisions from frivolous harassment.'
    ],
    landmarkRulings: 'Yashwant Sinha v. CBI (Rafale Review, 2019) & State of Rajasthan v. Tejmal Choudhary (2021).',
    upscTrap: 'Does Section 17A protect a corrupt officer caught red-handed in a phenolphthalein trap? ABSOLUTELY NOT. Trap cases are strictly exempted.',
    whisSenseiMemoryKey: 'Whis: "Section 17A is a bureaucratic aegis for decisions, but shatters instantly when bribery hands turn pink in the trap!"',
    suggestedLevelIndex: 5
  },
  {
    id: 'dm-pmla-45',
    statute: 'PMLA, 2002',
    section: 'Section 45 Prevention of Money Laundering Act',
    title: 'Twin Bail Conditions & The 4 Exemption Keys',
    category: 'Economic Offences',
    difficulty: 'Critical Benchmark',
    xpReward: 250,
    coreRule: 'Reverses traditional bail burden. Court must be satisfied that (1) there are reasonable grounds for believing the accused is NOT guilty of such offence, and (2) he is not likely to commit any offence while on bail.',
    ingredients: [
      'Rigorous twin conditions apply to all scheduled offences under PMLA.',
      'Section 45(1) Proviso (The 4 Exemption Keys): Minor under 16 years, Woman, Sick or Infirm, or money laundering under ₹1 Crore.',
      'Exempted categories can be granted regular bail without satisfying the twin conditions.'
    ],
    landmarkRulings: 'Vijay Madanlal Choudhary v. Union of India (2022) & Manish Sisodia v. ED (2024 on speedy trial override).',
    upscTrap: 'Remember the 4 exemption keys: Minor under 16 (not 18!), woman, sick/infirm, or sum under ₹1 Crore. Examiners love substituting 18 years as a distractor!',
    whisSenseiMemoryKey: 'Whis: "The Null-Stone Shackle Bail Chains! Only four keys unlock the gate without the reverse burden test: Under 16, Woman, Sick, or Sub-₹1 Crore!"',
    suggestedLevelIndex: 6
  },
  {
    id: 'dm-bsa-23',
    statute: 'BSA, 2023',
    section: 'Section 23 BSA',
    title: 'Confessions to Police vs Physical Discovery',
    category: 'Law of Evidence',
    difficulty: 'Critical Benchmark',
    xpReward: 250,
    coreRule: 'Section 23(1) enforces an absolute ban on confessions made to police officers. However, Section 23(2) (Old Section 27 IEA) carves out the objective physical discovery exception: information leading directly to discovery of a physical fact is admissible.',
    ingredients: [
      'Section 23(1): Zero evidentiary value for custodial police confessions.',
      'Section 23(2): Only so much of information as relates distinctly to the fact thereby discovered is admissible.',
      'Recovery of murder weapon, blood-stained clothes, or stolen cash in consequence of disclosure.'
    ],
    landmarkRulings: 'Pulukuri Kottaya v. King-Emperor (1947 Privy Council) & Perumal Raja v. State (2024 SC).',
    upscTrap: 'Does the confession "I murdered X with this knife" become admissible upon recovery? NO! Only "I concealed the knife in place Y" is admitted; the admission of guilt remains barred.',
    whisSenseiMemoryKey: 'Whis: "Police confession is pure Genjutsu (0% value), but the physical object pulled from the ground is Taijutsu truth!"',
    suggestedLevelIndex: 4
  },
  {
    id: 'dm-bnss-479',
    statute: 'BNSS, 2023',
    section: 'Section 479 BNSS',
    title: 'First-Time Offender 1/3rd Undertrial Bail Relief',
    category: 'Procedural Criminal Law',
    difficulty: 'High-Yield',
    xpReward: 250,
    coreRule: 'Replaces Section 436A CrPC with a revolutionary pro-liberty relief. First-time offenders (never convicted of any offence in the past) must be released on personal bond after serving ONE-THIRD of the maximum imprisonment period.',
    ingredients: [
      'First-time offenders: 1/3rd maximum term.',
      'Other non-heinous offenders: 1/2 (half) maximum term.',
      'Does not apply to offences where death penalty or life imprisonment is specified as one of the punishments.'
    ],
    landmarkRulings: 'Re: Inhuman Conditions in 1382 Prisons (Supreme Court, 2024 directive applying S.479 retrospectively).',
    upscTrap: 'Examiner asks: "Does S.479 apply to murder (S.103 BNS) or dacoity?" NO, because death/life imprisonment is a prescribed penalty.',
    whisSenseiMemoryKey: 'Whis: "The 1/3rd Sovereign Key! First-time undertrials unlock prison gates at one-third time served!"',
    suggestedLevelIndex: 3
  },
  {
    id: 'dm-bns-4f',
    statute: 'BNS, 2023',
    section: 'Section 4(f) BNS',
    title: 'The Six Codified Community Service Offences',
    category: 'Substantive Criminal Law',
    difficulty: 'Critical Benchmark',
    xpReward: 250,
    coreRule: 'Community Service is officially introduced as an independent penal sentence under Section 4(f) BNS, applicable to exactly six specific minor/petty offences.',
    ingredients: [
      '1. Section 202 BNS: Public servant unlawfully engaging in trade.',
      '2. Section 209 BNS: Non-appearance in response to a proclamation.',
      '3. Section 226 BNS: Attempt to commit suicide to compel a public servant.',
      '4. Section 303(2) Proviso: Petty theft of property value < ₹5,000 where restitution is made.',
      '5. Section 355 BNS: Public drunkenness causing annoyance.',
      '6. Section 356(2) BNS: Defamation in simple cases.'
    ],
    landmarkRulings: 'Parliamentary Standing Committee on Home Affairs 246th Report on restorative justice.',
    upscTrap: 'Can community service be awarded for rash driving (S.281 BNS)? NO, it is strictly confined to the six named statutory offences.',
    whisSenseiMemoryKey: 'Whis: "Remember the 6-Fold Restorative Seal: Unlawful Trade, Proclamation Skip, Suicide Coercion, Sub-₹5k Theft, Drunk Ruckus, Simple Defamation!"',
    suggestedLevelIndex: 0
  },
  {
    id: 'dm-bnss-531',
    statute: 'BNSS, 2023',
    section: 'Section 531 BNSS',
    title: 'Transitional Savings & Pre-July 1, 2024 Cutoff',
    category: 'Procedural Criminal Law',
    difficulty: 'Mastery',
    xpReward: 250,
    coreRule: 'Section 531(2)(a) saves pending investigations, inquiries, trials, and proceedings initiated before July 1, 2024 to be disposed of under old CrPC 1973. However, procedural remedies like fresh appeals filed on/after July 1, 2024 proceed under BNSS.',
    ingredients: [
      'Offence committed before July 1, 2024: Substantive charges under IPC 1860 (Art. 20(1) ex-post facto ban).',
      'Investigation pending on July 1, 2024: Continues under CrPC 1973.',
      'Appeals and revisions filed AFTER July 1, 2024: Must be instituted under BNSS (Abdul Khader v. Sub-Inspector of Police, Kerala HC / Delhi HC consensus).'
    ],
    landmarkRulings: 'Prince v. State (NCT of Delhi) 2024 Delhi HC; Abdul Khader v. SI of Police 2024 Kerala HC.',
    upscTrap: 'Can an accused be charged under BNS for an act committed on June 28, 2024? NEVER. Article 20(1) of the Constitution forbids retroactive criminal liability.',
    whisSenseiMemoryKey: 'Whis: "The July 1, 2024 Chrono-Gate! Old acts take IPC blade; pending cases keep CrPC armor; new appeals cross into BNSS!"',
    suggestedLevelIndex: 7
  },
  {
    id: 'dm-pocso-29',
    statute: 'POCSO Act, 2012',
    section: 'Sections 29 & 30 POCSO',
    title: 'Statutory Presumption of Culpable Mental State',
    category: 'Special & Anti-Corruption',
    difficulty: 'High-Yield',
    xpReward: 250,
    coreRule: 'Where a person is prosecuted for committing or abetting an offence under Sections 3, 5, 7, 9 of POCSO, Special Court SHALL presume that the accused committed the offence once foundational prosecution facts are proved.',
    ingredients: [
      'Section 29: Mandatory presumption of commission of offence.',
      'Section 30: Presumption of culpable mental state (intention, motive, knowledge).',
      'Rebuttal standard: Accused must prove innocence beyond mere preponderance of probability (foundational threshold).'
    ],
    landmarkRulings: 'State of Maharashtra v. Bandu (2018) & E. Pedda Reddy (2023).',
    upscTrap: 'Does the presumption trigger immediately upon lodging an FIR? NO, the prosecution must first lead credible evidence establishing foundational facts.',
    whisSenseiMemoryKey: 'Whis: "Once the prosecution builds the stone foundation, POCSO shifts the gravity chamber entirely onto the defence!"',
    suggestedLevelIndex: 7
  },
  {
    id: 'dm-nia-138',
    statute: 'NI Act, 1881',
    section: 'Section 138 & 143A Negotiable Instruments Act',
    title: 'Dishonour of Cheque Timelines & 20% Interim Payout',
    category: 'Special & Anti-Corruption',
    difficulty: 'High-Yield',
    xpReward: 250,
    coreRule: 'Strict statutory clock: Cheque presented within 3 months; demand notice within 30 days of dishonour memo; 15 days payment window for drawer; complaint filed within 1 month thereafter.',
    ingredients: [
      'Presentation: Within validity period (3 months).',
      'Notice: 30 days from bank return memo.',
      'Cause of Action: Arises on 16th day after receipt of notice (if unpaid).',
      'Section 143A: Court may order drawer to pay up to 20% interim compensation to complainant.'
    ],
    landmarkRulings: 'Dashrath Rupsingh Rathod (2014) territorial amendment & Rakesh Ranjan Shrivastava (2024 on discretionary S.143A).',
    upscTrap: 'Can the complaint be filed before the 15-day notice period expires? NO, Yogendra Pratap Singh (2014) held pre-mature complaint is legally non-est.',
    whisSenseiMemoryKey: 'Whis: "The 30-15-30 Chrono Chain! 30 days notice, 15 days cure, 30 days court!"',
    suggestedLevelIndex: 7
  }
];

export const getDailyMissionForDate = (dateStr?: string, offset: number = 0): DailyMissionConcept => {
  const d = dateStr ? new Date(dateStr) : new Date();
  const dayOfYear = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  const targetIndex = Math.abs((dayOfYear + offset) % DAILY_MISSION_CONCEPTS.length);
  return DAILY_MISSION_CONCEPTS[targetIndex];
};
