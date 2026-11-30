/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface QuickFireCard {
  id: string;
  statute: 'CrPC' | 'IPC';
  section: string;
  category: 'Procedural Criminal Law' | 'Substantive Criminal Law' | 'Bail & Liberty' | 'Trial & Charges' | 'General Exceptions';
  difficulty: 'Foundation' | 'High-Yield' | 'Mastery';
  prompt: string;
  hint: string;
  // Card Back Content
  subjectTitle: string;
  operativeIngredients: string[];
  newStatuteCounterpart: {
    statute: 'BNSS, 2023' | 'BNS, 2023';
    section: string;
    keyChange: string;
  };
  upscTrap: string;
  memoryHook: string;
}

export const QUICK_FIRE_CARDS: QuickFireCard[] = [
  // ==========================================
  // CrPC (Code of Criminal Procedure, 1973)
  // ==========================================
  {
    id: 'qf-crpc-154',
    statute: 'CrPC',
    section: 'Section 154 CrPC',
    category: 'Procedural Criminal Law',
    difficulty: 'Foundation',
    prompt: 'Information in cognizable cases (First Information Report / FIR). What is the mandatory duty of police, and what does BNSS add?',
    hint: 'Lalita Kumari (2014) registration mandate & Preliminary Enquiry.',
    subjectTitle: 'First Information Report (FIR) & Mandatory Registration',
    operativeIngredients: [
      'Every information relating to cognizable offence must be reduced to writing and signed by informant.',
      'Copy of FIR must be given forthwith, free of cost, to the informant.',
      'Refusal by SHO allows complainant to approach Superintendent of Police (SP) under Section 154(3).'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 173 BNSS',
      keyChange: 'Formally authorizes e-FIR (signed within 3 days) and Zero FIR irrespective of territorial jurisdiction, with a 14-day preliminary enquiry window for 3–7 year offences.'
    },
    upscTrap: 'Remember: FIR is not substantive evidence; it can only be used to corroborate (S.145/157 BSA) or contradict the maker.',
    memoryHook: 'FIR = First Information Runway. Takes flight at Section 154 CrPC, upgraded to 173 BNSS with Zero & e-FIR wings!'
  },
  {
    id: 'qf-crpc-167',
    statute: 'CrPC',
    section: 'Section 167 CrPC',
    category: 'Bail & Liberty',
    difficulty: 'High-Yield',
    prompt: 'Procedure when investigation cannot be completed in 24 hours. What are the police remand limits and default bail timelines?',
    hint: 'Anupam Kulkarni 15-day ceiling vs Section 187 BNSS 40/60 day staggering.',
    subjectTitle: 'Remand (Police vs Judicial Custody) & Default Bail',
    operativeIngredients: [
      'Magistrate may authorize detention beyond 24 hours: maximum 15 days police custody in initial period.',
      'Total detention cannot exceed 90 days (for death/life/10+ yrs) or 60 days (for other offences).',
      'On expiry of 60/90 days, accused has indefeasible right to Default Bail under Section 167(2).'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 187 BNSS',
      keyChange: 'Overruled CBI v. Anupam Kulkarni! The 15 days police custody can now be granted in whole or in parts across the first 40 or 60 days of detention.'
    },
    upscTrap: 'Examiners test whether police remand can be given on Day 25 under BNSS: YES under Section 187 BNSS, but NO under Old 167 CrPC.',
    memoryHook: '167 -> 187: From 15 continuous days to a 15-day staggered vault unlocked across 40 or 60 days.'
  },
  {
    id: 'qf-crpc-41',
    statute: 'CrPC',
    section: 'Section 41 & 41A CrPC',
    category: 'Procedural Criminal Law',
    difficulty: 'High-Yield',
    prompt: 'When police may arrest without warrant, and notice of appearance before police officer. What is the Arnesh Kumar rule?',
    hint: 'Offences punishable up to 7 years imprisonment.',
    subjectTitle: 'Arrest Gates & Mandatory Notice of Appearance',
    operativeIngredients: [
      'For offences <= 7 years, arrest is not automatic; police must record reasons under specified grounds (prevent tampering, ensure presence).',
      'Police officer must issue Notice of Appearance under Section 41A if arrest is not immediately necessary.',
      'Arnesh Kumar v. State of Bihar (2014) made 41/41A compliance mandatory under threat of contempt.'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 35 BNSS',
      keyChange: 'Section 35(3) BNSS incorporates notice of appearance; Section 35(7) adds prior DSP permission before arresting elderly (60+) or infirm in minor offences.'
    },
    upscTrap: 'Notice under Section 35 BNSS requires person to appear; arrest is only permissible if he fails to appear or identity cannot be ascertained.',
    memoryHook: '41 is the Gate, 41A is the Notice. In BNSS, it shifts to Section 35.'
  },
  {
    id: 'qf-crpc-438',
    statute: 'CrPC',
    section: 'Section 438 CrPC',
    category: 'Bail & Liberty',
    difficulty: 'Foundation',
    prompt: 'Direction for grant of bail to person apprehending arrest (Anticipatory Bail). Which courts hold jurisdiction?',
    hint: 'Gurbaksh Singh Sibbia & Sushila Aggarwal landmark rulings.',
    subjectTitle: 'Anticipatory Bail Jurisdiction & Safeguards',
    operativeIngredients: [
      'Concurrent jurisdiction vested exclusively in the High Court and the Court of Session.',
      'Applicant must show reasonable apprehension of arrest for a non-bailable offence (mere vague fear is insufficient).',
      'Sushila Aggarwal (2020): Anticipatory bail is not necessarily limited in time and can continue till the end of trial.'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 482 BNSS',
      keyChange: 'Directly replicates anticipatory bail powers into Section 482 BNSS. Do not confuse with Old 482 CrPC (which became Section 528 BNSS).'
    },
    upscTrap: 'CRITICAL TRAP: Old 482 CrPC was inherent powers; New 482 BNSS is Anticipatory Bail! Inherent powers moved to 528 BNSS.',
    memoryHook: '438 CrPC moved to 482 BNSS. The classic 482 is now 528!'
  },
  {
    id: 'qf-crpc-436a',
    statute: 'CrPC',
    section: 'Section 436A CrPC',
    category: 'Bail & Liberty',
    difficulty: 'High-Yield',
    prompt: 'Maximum period for which an undertrial prisoner can be detained. What is the major relief added in Section 479 BNSS?',
    hint: 'One-half (1/2) vs One-third (1/3) for first-time offenders.',
    subjectTitle: 'Undertrial Detention Ceiling & Mandatory Bail',
    operativeIngredients: [
      'Person detained for period extending to one-half (1/2) of maximum imprisonment must be released on bail (except death penalty offences).',
      'Court may order continued detention for reasons in writing, but cannot exceed maximum imprisonment.'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 479 BNSS',
      keyChange: 'Introduced historic first-time offender proviso: First-time undertrial (never convicted before) gets bail after serving only ONE-THIRD (1/3) of maximum sentence!'
    },
    upscTrap: 'The 1/3rd rule applies ONLY to first-time offenders who have never been convicted of any offence in the past.',
    memoryHook: '436A old half -> 479 BNSS new 1/3rd mercy key for first-time aspirants!'
  },
  {
    id: 'qf-crpc-239',
    statute: 'CrPC',
    section: 'Section 216 / 239 CrPC',
    category: 'Trial & Charges',
    difficulty: 'High-Yield',
    prompt: 'Court may alter charge at any time before judgment. What is the joinder rule for offences of the same kind?',
    hint: 'Section 216 & 219 CrPC -> Section 239 & 242 BNSS.',
    subjectTitle: 'Alteration of Charges & Joinder Thresholds',
    operativeIngredients: [
      'Any court may alter or add to any charge at any time before judgment is pronounced.',
      'Joinder of charges: Up to three (3) offences of same kind committed within 12 months by same accused may be charged and tried together.',
      'Offences committed in one continuous transaction can be tried jointly (Section 220 CrPC / 243 BNSS).'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 239 & 242 BNSS',
      keyChange: 'Section 239 BNSS preserves the power to alter charges right up to the final verdict; Section 242 retains the 3 offences / 12 months rule.'
    },
    upscTrap: 'Alteration does not invalidate the trial provided the accused is given an opportunity to recall witnesses if prejudiced.',
    memoryHook: 'Charge can be changed up to the final chime before judgment!'
  },
  {
    id: 'qf-crpc-173',
    statute: 'CrPC',
    section: 'Section 173(2) & (8) CrPC',
    category: 'Procedural Criminal Law',
    difficulty: 'High-Yield',
    prompt: 'Police report on completion of investigation (Charge-sheet) and further investigation. What timeline is mandated in BNSS?',
    hint: 'Section 173(8) further investigation vs 90-day progress report.',
    subjectTitle: 'Charge-sheet Filing & 90-Day Informant Reporting',
    operativeIngredients: [
      'Final police report under 173(2) is forwarded to Magistrate on completion of investigation.',
      'Police possess statutory right to conduct further investigation under 173(8) and file supplementary charge-sheet.',
      'Re-investigation or de novo investigation cannot be ordered by Magistrate without High Court/Supreme Court direction.'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 193 BNSS',
      keyChange: 'Mandates police to inform victim/informant of investigation progress within 90 days; electronic submission of charge-sheet recognized.'
    },
    upscTrap: 'Magistrate is not bound by police closure report and can reject negative final report and take cognizance on materials.',
    memoryHook: '173 CrPC is the Final Report bridge. BNSS 193 adds the 90-day progress bell.'
  },
  {
    id: 'qf-crpc-482',
    statute: 'CrPC',
    section: 'Section 482 CrPC (Old)',
    category: 'Procedural Criminal Law',
    difficulty: 'High-Yield',
    prompt: 'Saving of inherent powers of the High Court to prevent abuse of the process of any court. Where is it in BNSS?',
    hint: 'Bhajan Lal guidelines on quashing FIRs.',
    subjectTitle: 'Inherent Powers of High Court & FIR Quashing',
    operativeIngredients: [
      'Nothing in the Code limits inherent powers of High Court to make orders necessary to give effect to orders or prevent abuse of process.',
      'State of Haryana v. Bhajan Lal (1992): 7 illustrative categories where FIR/charge-sheet can be quashed.',
      'Cannot be used to stifle legitimate prosecution where prima facie cognizable offence is disclosed.'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 528 BNSS',
      keyChange: 'The legendary Old 482 CrPC inherent powers now live at Section 528 BNSS! (Remember: 482 BNSS is now Anticipatory Bail).'
    },
    upscTrap: 'Never cite Section 482 BNSS for quashing an FIR in 2026 exams! You must cite Section 528 BNSS.',
    memoryHook: 'Old 482 moved to 528. 528 is the new Supreme Shield of the High Court!'
  },
  {
    id: 'qf-crpc-300',
    statute: 'CrPC',
    section: 'Section 300 CrPC',
    category: 'Trial & Charges',
    difficulty: 'Mastery',
    prompt: 'Person once convicted or acquitted not to be tried for same offence. What is the constitutional root?',
    hint: 'Article 20(2) Constitution & Autrefois Acquit / Autrefois Convict.',
    subjectTitle: 'Double Jeopardy & Autrefois Acquit / Convict',
    operativeIngredients: [
      'A person tried by a court of competent jurisdiction and convicted or acquitted cannot be tried again for the same offence while order remains in force.',
      'Wider than Article 20(2): Article 20(2) covers only prior conviction ("prosecuted and punished"); Section 300 protects prior ACQUITTAL as well.',
      'Does not bar trial for distinct offence for which separate charge might have been made.'
    ],
    newStatuteCounterpart: {
      statute: 'BNSS, 2023',
      section: 'Section 337 BNSS',
      keyChange: 'Preserves the complete doctrine of double jeopardy and previous acquittal/conviction bars under Section 337 BNSS.'
    },
    upscTrap: 'Discharge under Section 227/239 is NOT an acquittal; a fresh prosecution on new facts is not barred by Section 300.',
    memoryHook: '300 CrPC -> 337 BNSS: Double Jeopardy protects both the innocent and the punished.'
  },

  // ==========================================
  // IPC (Indian Penal Code, 1860)
  // ==========================================
  {
    id: 'qf-ipc-300',
    statute: 'IPC',
    section: 'Section 299 vs 300 IPC',
    category: 'Substantive Criminal Law',
    difficulty: 'High-Yield',
    prompt: 'Culpable Homicide vs Murder. What is the dividing line in probability of death, and what are the 5 murder exceptions?',
    hint: 'Reg v. Govinda (1876) & State of AP v. R. Punnayya.',
    subjectTitle: 'Culpable Homicide (S.299) vs Murder (S.300)',
    operativeIngredients: [
      'Section 299 (CH): Act done with intention of causing death, bodily injury LIKELY to cause death, or knowledge that act is LIKELY to cause death.',
      'Section 300 (Murder): Intention of causing death, injury SUFFICIENT IN ORDINARY COURSE of nature to cause death, or act SO IMMINENTLY DANGEROUS that in all probability it must cause death.',
      '5 Exceptions (Drops Murder to S.304 Part I/II): Grave & sudden provocation, Exceeding private defence, Public servant acting in good faith, Sudden fight without premeditation, Adult consent.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 100 & 101 BNS',
      keyChange: 'Section 100 BNS defines Culpable Homicide; Section 101 defines Murder; Section 103 prescribes punishment, including Section 103(2) Mob Lynching.'
    },
    upscTrap: 'Every murder is culpable homicide, but not all culpable homicide is murder. Probability degree: "likely" vs "in all probability / ordinary course".',
    memoryHook: '299/300 IPC -> 100/101 BNS. A century of law reborn at Section 100!'
  },
  {
    id: 'qf-ipc-103-lynch',
    statute: 'IPC',
    section: 'Section 103(2) BNS (New)',
    category: 'Substantive Criminal Law',
    difficulty: 'High-Yield',
    prompt: 'Murder committed by a group of five or more persons on discriminatory grounds (Mob Lynching). What is the mandatory penalty?',
    hint: 'No direct counterpart in Old IPC; formulated post Tehseen Poonawalla (2018).',
    subjectTitle: 'Mob Lynching by 5+ Persons on Discriminatory Grounds',
    operativeIngredients: [
      'When a group of 5 or more persons acting in concert commits murder on ground of race, caste, community, sex, place of birth, language, or personal belief.',
      'Every member of such group shall be punished with DEATH or IMPRISONMENT FOR LIFE, and shall also be liable to fine.',
      'Joint vicarious liability attaches automatically to all participants in concert.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 103(2) BNS',
      keyChange: 'Brand new distinct statutory offence with mandatory minimum of Life Imprisonment up to Death Penalty.'
    },
    upscTrap: 'Threshold count: Minimum FIVE (5) persons acting in concert. If only 4 persons, prosecuted under general Section 103(1) with Section 3(5) BNS.',
    memoryHook: '5 in concert on bias = Section 103(2) BNS hammer strikes with Life or Death!'
  },
  {
    id: 'qf-ipc-378',
    statute: 'IPC',
    section: 'Section 378 / 379 IPC',
    category: 'Substantive Criminal Law',
    difficulty: 'Foundation',
    prompt: 'Theft of movable property out of possession without consent. What revolutionary alternative punishment is added in BNS?',
    hint: 'Community service for property valued under ₹5,000.',
    subjectTitle: 'Theft & The Section 303(2) Community Service Proviso',
    operativeIngredients: [
      'Intending to take dishonestly any movable property out of the possession of any person without that person consent.',
      'Moving that property in order to such taking completes the offence.',
      'Punishable with imprisonment up to 3 years, or fine, or both.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 303 BNS',
      keyChange: 'Section 303(2) Proviso: Where theft is of property valued under ₹5,000 and the offender is a first-time offender who restores property, punishment is COMMUNITY SERVICE!'
    },
    upscTrap: 'Community service applies only when property value is strictly UNDER ₹5,000 AND stolen property is restored/restituted.',
    memoryHook: '378 IPC -> 303 BNS. Steal under ₹5,000 and restore? Pay with community service broom!'
  },
  {
    id: 'qf-ipc-82',
    statute: 'IPC',
    section: 'Section 82 & 83 IPC',
    category: 'General Exceptions',
    difficulty: 'Foundation',
    prompt: 'Criminal immunity of a child (Doli Incapax vs Qualified Immunity). What are the age limits?',
    hint: 'Under 7 years vs 7 to 12 years.',
    subjectTitle: 'Infancy & Capacity: Absolute vs Qualified Immunity',
    operativeIngredients: [
      'Section 82 IPC (Absolute Immunity / Doli Incapax): Act of a child under 7 years of age is NEVER an offence.',
      'Section 83 IPC (Qualified Immunity): Child between 7 and 12 years who has not attained sufficient maturity of understanding to judge the nature and consequences of conduct.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 20 & 21 BNS',
      keyChange: 'Section 20 BNS maintains absolute immunity under 7 years; Section 21 maintains qualified immunity between 7 and 12 years.'
    },
    upscTrap: 'Do not confuse 7 years with 12 years: Under 7 is absolute irrebuttable presumption of law; 7 to 12 requires defense to prove lack of maturity (S.108 BSA).',
    memoryHook: 'Under 7 = Doli Incapax Zero. 7 to 12 = Maturity test key.'
  },
  {
    id: 'qf-ipc-84',
    statute: 'IPC',
    section: 'Section 84 IPC',
    category: 'General Exceptions',
    difficulty: 'High-Yield',
    prompt: 'Act of a person of unsound mind (Insanity Defence). Does medical insanity equal legal insanity?',
    hint: "M'Naghten Rules & Dahyabhai Chhaganbhai Thakker.",
    subjectTitle: 'Legal Insanity vs Medical Insanity',
    operativeIngredients: [
      'Act of person who, at the time of doing it, by reason of unsoundness of mind, is incapable of knowing the nature of the act, or that it is wrong or contrary to law.',
      'LEGAL INSANITY required: Mere medical insanity or mental illness does not exempt unless cognitive capacity to know wrongfulness was obliterated at the exact moment of crime.',
      'Burden of proof on accused under Section 105 Evidence Act / Section 108 BSA (preponderance of probability).'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 22 BNS',
      keyChange: 'Retains the strict legal insanity test verbatim under Section 22 BNS.'
    },
    upscTrap: 'Examiner tests timing: Unsoundness must exist AT THE TIME OF DOING THE ACT. Prior or subsequent insanity is irrelevant except to infer state of mind.',
    memoryHook: '84 IPC -> 22 BNS: Medical illness is not an excuse; legal blindness to right vs wrong is the key.'
  },
  {
    id: 'qf-ipc-85',
    statute: 'IPC',
    section: 'Section 85 & 86 IPC',
    category: 'General Exceptions',
    difficulty: 'High-Yield',
    prompt: 'Involuntary vs Voluntary Intoxication. What is the legal presumption regarding knowledge and intention?',
    hint: 'Basdev v. State of Pepsu (1956) landmark ruling.',
    subjectTitle: 'Intoxication: Involuntary Immunity vs Voluntary Presumption',
    operativeIngredients: [
      'Section 85: Involuntary intoxication (administered without knowledge or against will) confers COMPLETE immunity if capacity to know act is wrong is lost.',
      'Section 86: Voluntary intoxication does NOT excuse! Accused is presumed to have the SAME KNOWLEDGE as if he were sober.',
      'However, specific INTENTION is not presumed and must be established on facts (Basdev v. State of Pepsu).'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 23 & 24 BNS',
      keyChange: 'Section 23 BNS governs involuntary intoxication; Section 24 BNS preserves the mandatory presumption of knowledge for voluntary intoxication.'
    },
    upscTrap: 'Examiners always ask: "Is intention presumed under Section 24 BNS?" Answer is NO: KNOWLEDGE is presumed, intention is proved independently.',
    memoryHook: 'Involuntary = Total Shield (S.23). Voluntary = Knowledge Presumed (S.24)!'
  },
  {
    id: 'qf-ipc-96',
    statute: 'IPC',
    section: 'Section 96–106 IPC',
    category: 'General Exceptions',
    difficulty: 'High-Yield',
    prompt: 'Right of Private Defence of body and property. When does it extend to causing death?',
    hint: 'Section 100 IPC / Section 38 BNS: The 6 lethal defense hazards.',
    subjectTitle: 'Right of Private Defence & Lethal Defense Grounds',
    operativeIngredients: [
      'Nothing is an offence done in exercise of private defence (S.96 IPC / S.34 BNS).',
      'Lethal defence of body (S.100 IPC / S.38 BNS) extends to causing death against assault with reasonable apprehension of: 1) Death, 2) Grievous Hurt, 3) Rape, 4) Unnatural Lust, 5) Kidnapping/Abduction, 6) Wrongful Confinement.',
      'Subject to Section 99 IPC / Section 37 BNS: No right against public servants acting in good faith; no more harm than necessary.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 34–44 BNS',
      keyChange: 'Section 38 BNS codifies the 6 lethal defence triggers for body; Section 41 BNS codifies property triggers (robbery, house-breaking by night, mischief by fire).'
    },
    upscTrap: 'Private defence is a defensive shield, not a punitive weapon of revenge. It commences when reasonable apprehension arises and continues as long as apprehension lasts.',
    memoryHook: '100 IPC body defence -> 38 BNS. 6 lethal grounds where law permits lethal self-protection.'
  },
  {
    id: 'qf-ipc-34',
    statute: 'IPC',
    section: 'Section 34 & 149 IPC',
    category: 'General Exceptions',
    difficulty: 'High-Yield',
    prompt: 'Acts done by several persons in furtherance of common intention vs common object. What is the difference?',
    hint: 'Barendra Kumar Ghosh (Post Master case) & Mahbub Shah.',
    subjectTitle: 'Joint Liability: Common Intention (S.34) vs Common Object (S.149)',
    operativeIngredients: [
      'Section 34 IPC: Rule of evidence creating joint liability; requires prior meeting of minds (pre-arranged plan) + physical participation in some form.',
      'Section 149 IPC: Substantive offence; requires unlawful assembly of 5+ persons with common object; active participation not required if offence is committed in prosecution of common object.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 3(5) & 190 BNS',
      keyChange: 'Section 3(5) BNS codifies Common Intention joint liability; Section 190 BNS codifies Unlawful Assembly common object liability.'
    },
    upscTrap: 'Section 34 does not create a distinct substantive offence; it must be tagged with a penal section (e.g. 302 r/w 34). In BNS, cite Section 3(5) r/w Section 103.',
    memoryHook: '34 IPC is now Section 3(5) BNS. Prior meeting of minds creates shared guilt!'
  },
  {
    id: 'qf-ipc-420',
    statute: 'IPC',
    section: 'Section 415 / 420 IPC',
    category: 'Substantive Criminal Law',
    difficulty: 'Foundation',
    prompt: 'Cheating and dishonestly inducing delivery of property. Where does this landmark offense live in BNS?',
    hint: 'Section 318 BNS.',
    subjectTitle: 'Cheating & Dishonest Inducement of Property',
    operativeIngredients: [
      'Deceiving any person, fraudulently or dishonestly inducing the person to deliver any property.',
      'Crucial element: Fraudulent or dishonest intention must exist at the inception of the transaction (mere subsequent breach of contract is not cheating - Hridaya Ranjan Prasad Verma).',
      'Punishable with imprisonment up to 7 years and fine.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 318 BNS',
      keyChange: 'Section 318 BNS combines and consolidates cheating and dishonest inducement of property into a modern 4-tier punitive framework.'
    },
    upscTrap: 'Civil breach of contract vs Criminal cheating: Failure to keep a commercial promise is civil unless dishonest intent existed on day one.',
    memoryHook: '420 IPC was the household word for fraud. Now memorized as Section 318 BNS!'
  },
  {
    id: 'qf-ipc-498a',
    statute: 'IPC',
    section: 'Section 498A IPC',
    category: 'Substantive Criminal Law',
    difficulty: 'High-Yield',
    prompt: 'Husband or relative of husband of a woman subjecting her to cruelty. How is cruelty defined?',
    hint: 'Wilful conduct driving to suicide vs harassment for unlawful dowry demand.',
    subjectTitle: 'Matrimonial Cruelty & Dowry Harassment',
    operativeIngredients: [
      'Cruelty defined in two limbs: (a) Wilful conduct of such nature as is likely to drive woman to commit suicide or cause grave injury; OR (b) Harassment with a view to coercing her or her relatives to meet any unlawful property/dowry demand.',
      'Punishable with imprisonment up to 3 years and fine.',
      'Arnesh Kumar guidelines apply strictly to prevent arbitrary arrest.'
    ],
    newStatuteCounterpart: {
      statute: 'BNS, 2023',
      section: 'Section 85 & 86 BNS',
      keyChange: 'Section 85 BNS punishes husband/relatives for cruelty; Section 86 specifically defines cruelty in statutory clauses.'
    },
    upscTrap: 'Cruelty under Section 85/86 BNS is non-bailable and cognizable, but notice under Section 35 BNSS is normally mandatory before arrest.',
    memoryHook: '498A IPC is now Section 85/86 BNS. Twin pillars of cruelty protection.'
  }
];
