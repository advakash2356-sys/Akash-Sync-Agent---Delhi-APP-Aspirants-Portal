/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VaultDocument {
  id: string;
  title: string;
  category: 'pdf' | 'precedent' | 'brief' | 'rules';
  statute: string;
  citation?: string;
  bench?: string;
  year: number;
  keySections: string[];
  summary: string;
  ratioDecidendi: string;
  prosecutionImpact: string;
  pdfFileSize?: string;
  downloadName: string;
  tags: string[];
  fullBriefContent: string;
}

export const KNOWLEDGE_VAULT_ITEMS: VaultDocument[] = [
  // 1. Static PDFs & Comparative Guides
  {
    id: 'vault-pdf-bns-ipc',
    title: 'BNS 2023 vs IPC 1860 Concordance & Master Bare Text Guide',
    category: 'pdf',
    statute: 'BNS, 2023',
    year: 2024,
    keySections: ['Sec. 14–44 BNS', 'Sec. 100–105 BNS', 'Sec. 303–318 BNS'],
    summary: 'Comprehensive section-by-section transition table mapping all 511 sections of the Indian Penal Code, 1860 into the 358 sections of the Bharatiya Nyaya Sanhita, 2023.',
    ratioDecidendi: 'Statutory concordance and comparative analysis showing restructured offences, new community service penalties under Section 4(f), and repealed sedition.',
    prosecutionImpact: 'Essential for framing accurate charges in transitional offences and comparing mens rea formulations between old IPC and BNS.',
    pdfFileSize: '3.4 MB',
    downloadName: 'BNS_vs_IPC_Concordance_Table_2024.pdf',
    tags: ['BNS', 'IPC', 'Concordance', 'Substantive Law', 'PDF'],
    fullBriefContent: `# BHARATIYA NYAYA SANHITA (BNS) 2023 vs IPC 1860
## OFFICIAL DELHI APP ASPIRANT STATUTORY CONCORDANCE COMPENDIUM

### 1. High-Priority Structural Changes
- **Total Sections**: Reduced from 511 (IPC) to 358 (BNS).
- **Chapter Architecture**: Reordered to place offences against women and children as Chapter V (Secs. 63–99), prioritizing victim dignity.
- **Community Service Penalties**: Codified under Section 4(f) for six minor offences (Sec. 202, 209, 226, 303(2) proviso, 355, 356(2)).

### 2. Landmark Section Cross-Reference
- **Murder**: Old IPC 300/302 -> New BNS Section 101 / 103.
- **Culpable Homicide**: Old IPC 299/304 -> New BNS Section 100 / 105.
- **Mob Lynching**: Newly codified Section 103(2) BNS with mandatory minimum 7 years to death penalty.
- **Theft**: Old IPC 378/379 -> New BNS Section 303 (Proviso allows community service if value < ₹5,000 and restitution is made).
- **Cheating**: Old IPC 420 -> New BNS Section 318(4).
- **Sedition**: Old IPC 124A deleted; replaced by Section 152 BNS (Acts endangering sovereignty, unity, and integrity of India).`
  },
  {
    id: 'vault-pdf-bnss-crpc',
    title: 'BNSS 2023 vs CrPC 1973 Procedural Custody & Remand Manual',
    category: 'pdf',
    statute: 'BNSS, 2023',
    year: 2024,
    keySections: ['Sec. 35 BNSS', 'Sec. 173 BNSS', 'Sec. 187 BNSS', 'Sec. 479 BNSS'],
    summary: 'Procedural master manual detailing the overhaul of police custody (Section 187), zero FIR & e-FIR registration (Section 173), and the 1/3rd undertrial bail key (Section 479).',
    ratioDecidendi: 'Systematic breakdown of the shift from consecutive 15-day police custody to flexible 40/60-day installments.',
    prosecutionImpact: 'Crucial for drafting police remand applications beyond the initial 15 calendar days and defending against premature default bail claims.',
    pdfFileSize: '4.1 MB',
    downloadName: 'BNSS_Procedural_Remand_Manual_2024.pdf',
    tags: ['BNSS', 'CrPC', 'Remand', 'Section 187', 'Bail', 'PDF'],
    fullBriefContent: `# BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS) 2023
## POLICE CUSTODY, ARREST & DEFAULT BAIL MANUAL (FOR PUBLIC PROSECUTORS)

### 1. Section 187 BNSS: Staggered Police Custody Overhaul
- **Statutory Departure**: Overrules the 32-year-old precedent in CBI v. Anupam Kulkarni (1992).
- **The Rule**: Police custody of up to 15 days can now be granted in whole or in parts at any time during the first 40 days (for sub-10 year offences) or 60 days (for 10+ year, life, or death offences).
- **Prosecution Strategy**: When forensic discoveries or digital passwords become available late in investigation, prosecutors can apply for remaining police custody days even on Day 25 or Day 35.

### 2. Section 35 BNSS: Notice of Appearance & Arrest Restraints
- **Mandate**: For offences punishable with <= 7 years, arrest is not automatic. Investigating officers must issue Section 35(3) Notice of Appearance.
- **Senior Citizen Shield (Sec. 35(7))**: Prior written permission of DSP is mandatory before arresting persons aged 60+ or infirm in minor offences.`
  },
  {
    id: 'vault-pdf-bsa-63',
    title: 'BSA 2023 Section 63 Electronic Evidence Certificate Schedule',
    category: 'pdf',
    statute: 'BSA, 2023',
    year: 2024,
    keySections: ['Sec. 23 BSA', 'Sec. 61–63 BSA', 'Schedule Part A & B'],
    summary: 'Standardized evidentiary guidebook for tender of electronic records, WhatsApp chats, CCTV footage, call detail records (CDRs), and statutory certificate formats.',
    ratioDecidendi: 'Codification of Arjun Panditrao Khotkar principles directly into the statutory Schedule of the Bharatiya Sakshya Adhiniyam, 2023.',
    prosecutionImpact: 'Mandatory reading for prosecuting cyber, financial, and digital evidence trials in Delhi Courts.',
    pdfFileSize: '2.2 MB',
    downloadName: 'BSA_Section_63_Electronic_Evidence_Schedule.pdf',
    tags: ['BSA', 'Evidence', 'Section 63', 'Electronic Evidence', 'WhatsApp', 'PDF'],
    fullBriefContent: `# BHARATIYA SAKSHYA ADHINIYAM (BSA) 2023
## SECTION 63 FORENSIC ELECTRONIC CERTIFICATION COMPENDIUM

### 1. Primary vs Secondary Electronic Evidence
- **Primary Digital Record**: The original device itself (the exact phone, server, or hard drive produced in the witness box) requires NO Section 63 Certificate.
- **Secondary Digital Record**: Any printout, mirror image, USB copy, or CDR transcript requires a mandatory Section 63(4) Certificate.

### 2. The Statutory Schedule (Part A & Part B)
- **Part A**: Signed by the lawful custodian / device owner certifying ordinary course of computer operation.
- **Part B**: Signed by an expert, network administrator, or forensic examiner identifying hash values and system integrity.`
  },

  // 2. Landmark Supreme Court Precedents & Case Briefs
  {
    id: 'vault-case-anupam-kulkarni',
    title: 'CBI v. Anupam J. Kulkarni (1992) 3 SCC 141',
    category: 'precedent',
    statute: 'CrPC / BNSS',
    citation: '(1992) 3 SCC 141',
    bench: 'Kuldip Singh & K. Ramaswamy, JJ.',
    year: 1992,
    keySections: ['Sec. 167(2) CrPC', 'Sec. 187 BNSS'],
    summary: 'Landmark ruling holding that police custody cannot be granted after the expiry of the first 15 days from the date of initial remand.',
    ratioDecidendi: 'Under old Section 167 CrPC, police custody is strictly permissible only during the initial 15-day window. Thereafter, any further remand can only be judicial custody.',
    prosecutionImpact: 'Crucial historical benchmark: Parliament intentionally superseded this ruling by enacting Section 187(2) & (3) of BNSS 2023 to permit custody across 40/60 days.',
    pdfFileSize: '1.6 MB',
    downloadName: 'CBI_v_Anupam_Kulkarni_Brief.pdf',
    tags: ['CrPC', 'BNSS', 'Remand', 'Police Custody', 'Supreme Court'],
    fullBriefContent: `# CASE BRIEF: CBI v. ANUPAM J. KULKARNI (1992)
## SUPREME COURT OF INDIA | (1992) 3 SCC 141

### Facts
Anupam Kulkarni was arrested in a CBI investigation. He was remanded to police custody, but fell ill and was admitted to hospital during the first 15 days. After recovery, CBI sought remaining days of police custody, which the High Court refused.

### Issue
Can a Magistrate authorize police custody under Section 167(2) CrPC after the expiry of the initial 15-day remand period?

### Holding & Ratio
NO. Under Section 167(2) CrPC, police custody can be granted ONLY in the first 15 days. After day 15, the magistrate can only authorize judicial custody, even if police custody was not utilized due to illness or other reasons.

### Modern Transformation in BNSS 2023
Section 187(2) & (3) BNSS explicitly departs from Anupam Kulkarni: police custody of up to 15 days can now be granted in parts during the first 40 or 60 days of detention!`
  },
  {
    id: 'vault-case-arjun-khotkar',
    title: 'Arjun Panditrao Khotkar v. Kailash Kushanrao Gorantyal (2020) 7 SCC 1',
    category: 'precedent',
    statute: 'BSA / IEA',
    citation: '(2020) 7 SCC 1',
    bench: 'R.F. Nariman, S. Ravindra Bhat & V. Ramasubramanian, JJ. (3-Judge Bench)',
    year: 2020,
    keySections: ['Sec. 65B IEA', 'Sec. 63 BSA'],
    summary: 'Settled the law on electronic evidence certification, overruling Shafhi Mohammad and upholding Anvar P.V.',
    ratioDecidendi: 'Production of a Section 65B(4) [now Section 63(4) BSA] certificate is a condition precedent to the admissibility of secondary electronic records in evidence.',
    prosecutionImpact: 'Public prosecutors must file the Section 63 certificate at the time of charge-sheet or seek court leave under Section 311 CrPC / Section 348 BNSS before cross-examination commences.',
    pdfFileSize: '2.8 MB',
    downloadName: 'Arjun_Panditrao_Khotkar_2020_Brief.pdf',
    tags: ['BSA', 'Evidence', 'Electronic Evidence', 'Section 63', 'Supreme Court'],
    fullBriefContent: `# CASE BRIEF: ARJUN PANDITRAO KHOTKAR v. KAILASH GORANTYAL
## SUPREME COURT OF INDIA (3-JUDGE BENCH) | (2020) 7 SCC 1

### Fundamental Legal Principles
1. **Mandatory Condition Precedent**: Section 65B(4) certificate is compulsory for admitting secondary electronic evidence (CDs, VCDs, printouts, hard drives containing copies).
2. **Exemption for Original**: If the original electronic device itself is produced by the owner, no certificate is required.
3. **Court Compulsion Powers**: If the custodian refuses to provide the certificate, the prosecution can invoke court powers under Section 91 CrPC / Section 94 BNSS to compel production.`
  },
  {
    id: 'vault-case-arnesh-kumar',
    title: 'Arnesh Kumar v. State of Bihar (2014) 8 SCC 273',
    category: 'precedent',
    statute: 'CrPC / BNSS',
    citation: '(2014) 8 SCC 273',
    bench: 'Chandramauli Kumar Prasad & Pinaki Chandra Ghose, JJ.',
    year: 2014,
    keySections: ['Sec. 41 & 41A CrPC', 'Sec. 35 BNSS', 'Sec. 498A IPC'],
    summary: 'Issued comprehensive mandatory arrest guidelines for offences carrying punishment up to 7 years imprisonment.',
    ratioDecidendi: 'Police officers must not arrest accused persons automatically upon lodging of an FIR. Arrest must satisfy subjective parameters under Section 41(1)(b) CrPC, and a checklist of reasons must be furnished to the Magistrate.',
    prosecutionImpact: 'Magistrates must verify the Section 35 BNSS / Section 41A checklist before authorizing remand; failure attracts departmental action and contempt of court.',
    pdfFileSize: '1.9 MB',
    downloadName: 'Arnesh_Kumar_v_State_of_Bihar_Brief.pdf',
    tags: ['BNSS', 'CrPC', 'Arrest', 'Notice of Appearance', 'Supreme Court'],
    fullBriefContent: `# CASE BRIEF: ARNESH KUMAR v. STATE OF BIHAR (2014)
## SUPREME COURT OF INDIA | (2014) 8 SCC 273

### The 8-Point Arrest Checklist
1. Police must satisfy themselves that arrest is necessary to:
   - Prevent accused from committing further offences;
   - Proper investigation of the offence;
   - Prevent tampering with evidence or threatening witnesses;
   - Ensure presence before court.
2. In all cases where arrest is not made, Notice of Appearance must be served within 2 weeks of FIR institution.
3. Codified in Section 35 of BNSS 2023 with additional protections for senior citizens.`
  },
  {
    id: 'vault-case-vijay-madanlal',
    title: 'Vijay Madanlal Choudhary v. Union of India (2022) SCC OnLine SC 929',
    category: 'precedent',
    statute: 'PMLA, 2002',
    citation: '2022 SCC OnLine SC 929',
    bench: 'A.M. Khanwilkar, Dinesh Maheshwari & C.T. Ravikumar, JJ.',
    year: 2022,
    keySections: ['Sec. 3, 5, 24 & 45 PMLA'],
    summary: 'Upheld the constitutional validity of the Prevention of Money Laundering Act, 2002, including twin conditions of bail and ECIR non-disclosure.',
    ratioDecidendi: 'Section 45 twin conditions reverse the burden of proof constitutionally; Enforcement Case Information Report (ECIR) is an internal administrative document, not an FIR.',
    prosecutionImpact: 'The bedrock authority cited by prosecution in opposing bail in economic offences and provisional property attachment proceedings.',
    pdfFileSize: '3.8 MB',
    downloadName: 'Vijay_Madanlal_Choudhary_PMLA_Brief.pdf',
    tags: ['PMLA', 'Economic Crimes', 'Twin Bail', 'Supreme Court'],
    fullBriefContent: `# CASE BRIEF: VIJAY MADANLAL CHOUDHARY v. UNION OF INDIA (2022)
## SUPREME COURT OF INDIA | 2022 SCC OnLine SC 929

### Key Holdings
1. **Twin Conditions Upheld**: Section 45 twin conditions (Court satisfaction that accused is not guilty and unlikely to commit offence) are constitutional.
2. **Predicate Offence Link**: PMLA proceedings can only continue if the scheduled/predicate offence survives; discharge/quashing of predicate offence ends PMLA prosecution.
3. **Provisional Attachment**: Section 5 provisional attachment orders valid for 180 days withstand constitutional scrutiny.`
  },
  {
    id: 'vault-case-neeraj-dutta',
    title: 'Neeraj Dutta v. State (Govt. of NCT of Delhi) (2023) 4 SCC 731',
    category: 'precedent',
    statute: 'PoCA, 1988',
    citation: '(2023) 4 SCC 731',
    bench: '5-Judge Constitution Bench (S. Abdul Nazeer, B.R. Gavai, A.S. Bopanna, V. Ramasubramanian & B.V. Nagarathna, JJ.)',
    year: 2023,
    keySections: ['Sec. 7 & 13(1)(d) PoCA', 'Sec. 20 PoCA'],
    summary: 'Constitution Bench ruling on proving demand and acceptance of bribe through circumstantial evidence when direct evidence of complainant is unavailable.',
    ratioDecidendi: 'In the absence of direct oral evidence of the complainant (due to death, hostility, or unavailability), demand of illegal gratification can be proved through circumstantial evidence.',
    prosecutionImpact: 'A major weapon for Delhi APPs in anti-corruption trap trials where complainants turn hostile or become untraceable.',
    pdfFileSize: '2.5 MB',
    downloadName: 'Neeraj_Dutta_Constitution_Bench_Brief.pdf',
    tags: ['PoCA', 'Corruption', 'Circumstantial Evidence', 'Constitution Bench'],
    fullBriefContent: `# CASE BRIEF: NEERAJ DUTTA v. STATE (NCT OF DELHI) (2023)
## 5-JUDGE CONSTITUTION BENCH | (2023) 4 SCC 731

### Central Legal Question
Can a public servant be convicted under Sections 7 and 13(1)(d) of PoCA if the complainant dies, turns hostile, or cannot testify to direct demand of bribe?

### Constitution Bench Ruling
YES. The prosecution can establish demand and acceptance through other oral, documentary, or circumstantial evidence. Once demand and acceptance are established circumstantially, the statutory presumption under Section 20 PoCA is mandatorily triggered!`
  },
  {
    id: 'vault-case-pulukuri-kottaya',
    title: 'Pulukuri Kottaya v. King-Emperor (1947) LR 74 IA 65',
    category: 'brief',
    statute: 'BSA / IEA',
    citation: 'AIR 1947 PC 67',
    bench: 'Privy Council (Lord Wright, Lord Simonds, Lord Normand, Sir Madhavan Nair)',
    year: 1947,
    keySections: ['Sec. 27 IEA', 'Sec. 23(2) BSA'],
    summary: 'Foundational common-law authority on the objective physical discovery exception to the custodial confession ban.',
    ratioDecidendi: 'Only so much of the information as relates distinctly to the fact thereby discovered is admissible. Confession of guilt is never admitted; only knowledge of the place of concealment.',
    prosecutionImpact: 'Directly codified in Section 23(2) of BSA 2023. Draft disclosure memos (Panchnama) to exclude confession of guilt and focus purely on weapon/article recovery.',
    pdfFileSize: '1.2 MB',
    downloadName: 'Pulukuri_Kottaya_Discovery_Doctrine.pdf',
    tags: ['BSA', 'IEA', 'Section 27', 'Physical Discovery', 'Privy Council'],
    fullBriefContent: `# CASE BRIEF: PULUKURI KOTTAYA v. KING-EMPEROR (1947)
## PRIVY COUNCIL | AIR 1947 PC 67

### The Classic Doctrine of Physical Discovery
"The condition necessary to bring the section into operation is that discovery of a fact in consequence of information received from a person accused of any offence to police custody must be deposed to...
The fact discovered embraces the place from which the object is produced and the knowledge of the accused as to this, and the information given must relate distinctly to this fact."

### Distinction to Master
- "I murdered A with this dagger" -> INADMISSIBLE.
- "I concealed the dagger in the haystack behind the barn" -> ADMISSIBLE upon recovery.`
  },

  // 3. Delhi High Court Rules & Trial Practice Directions
  {
    id: 'vault-rules-delhi-hc-electronic',
    title: 'Delhi High Court Electronic Evidence Practice Directions, 2024',
    category: 'rules',
    statute: 'Delhi High Court Rules',
    year: 2024,
    keySections: ['Rule 4–12 DHC Rules', 'Sec. 63 BSA', 'Sec. 105 BNSS'],
    summary: 'Binding procedural directions issued by Delhi High Court governing collection, preservation of MD5/SHA-256 hash values, and hash logs for electronic evidence.',
    ratioDecidendi: 'Investigating agencies in NCT of Delhi must generate cryptographic hash value at the exact time of electronic seizure and record it in the seizure memo.',
    prosecutionImpact: 'Delhi APPs must audit hash generation in police files before filing charge-sheets to prevent defense challenges on electronic tampering.',
    pdfFileSize: '1.7 MB',
    downloadName: 'Delhi_HC_Electronic_Evidence_Directions_2024.pdf',
    tags: ['Delhi High Court', 'Electronic Evidence', 'Hash Log', 'Practice Directions'],
    fullBriefContent: `# DELHI HIGH COURT PRACTICE DIRECTIONS: ELECTRONIC EVIDENCE (2024)
## APPLICABLE TO ALL SESSIONS & MAGISTERIAL COURTS IN NCT OF DELHI

### Mandatory Seizure Protocol
1. **Hash Generation**: Investigating officers must generate SHA-256 or MD5 hash values immediately upon seizure of any digital recording, mobile device, or drive.
2. **Audio-Video Recording of Seizure**: Pursuant to Section 105 BNSS, search and seizure proceedings must be video-recorded, with video forwarded to the Magistrate without delay.
3. **Forensic Custody Chain**: A continuous, documented chain of custody log must be appended to the Section 173(2) / Section 193 BNSS police report.`
  },
  {
    id: 'vault-rules-delhi-app-interview',
    title: 'UPSC Advt. 11/2026 Delhi APP Gazetted Cadre Syllabus & Interview Strategy',
    category: 'rules',
    statute: 'UPSC Guidelines',
    year: 2026,
    keySections: ['UPSC Advt. 11/2026', 'GNCTD Prosecution Service'],
    summary: 'Official syllabus breakdown, OMR test weighting, interview assessment matrix, and gazetted Pay Level 10 prosecutorial career progression in Delhi.',
    ratioDecidendi: 'Authoritative guidance on 75:25 written-to-interview weighting and trial court simulation questions.',
    prosecutionImpact: 'Essential strategic orientation for every candidate preparing for the recruitment test.',
    pdfFileSize: '2.1 MB',
    downloadName: 'UPSC_Delhi_APP_Recruitment_Strategy_2026.pdf',
    tags: ['UPSC', 'Delhi APP', 'Syllabus', 'Exam Pattern'],
    fullBriefContent: `# UPSC ADVT. NO. 11/2026: DELHI ASSISTANT PUBLIC PROSECUTOR
## DIRECTORATE OF PROSECUTION, GNCTD | RECRUITMENT BLUEPRINT

### Examination Structure
- **Part I: Recruitment Test (RT)**: 120 Objective Multiple Choice Questions | 300 Marks | 2 Hours.
- **Marking Scheme**: +2.5 marks for correct answer, -0.833 marks for wrong answer (1/3rd negative marking).
- **Weightage**: 75% for written test, 25% for interview.

### Key Focus Areas Tested
1. Substantive Criminal Law: BNS 2023 with old IPC comparisons.
2. Criminal Procedure: BNSS 2023 with specific emphasis on remand, bail, and charge-sheet scrutiny.
3. Law of Evidence: BSA 2023, digital forensics, presumptions, and witness examination.
4. Special Enactments: PoCA 1988, PMLA 2002, POCSO 2012, NDPS 1985, NI Act Section 138, and Delhi Police Act 1978.`
  }
];
