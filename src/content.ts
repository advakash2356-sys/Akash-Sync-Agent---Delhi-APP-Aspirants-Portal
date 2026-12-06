import data from './data/content.json'

export type Act = { id: string; short: string; full: string; tier: number; tierName: string; legacy: string | null }
export type Question = { id: string; act: string; topic: string; q: string; options: string[]; answer: number; explain: string; ref: string; hook?: string; bridge?: string }
export type Threshold = { id: string; cat: string; statute: string; section: string; metric: string; rule: string; trap: string; act: string }
export type Mapping = { id: string; old: string; new: string; newStatute: string; title: string; change: string; trap: string; hook: string; act: string }
export type Fact = { id: string; act: string; title: string; rule: string; trap: string }
export type Unit = { id: string; act: string; title: string; subject: string; overview: string; keySections: { section: string; title: string; ingredients: string[]; punishment?: string }[]; thresholds: string[]; tip: string; listen: string }

export const ACTS = data.acts as Act[]
export const UNITS = data.units as Unit[]
export const QUESTIONS = data.questions as Question[]
export const THRESHOLDS = data.thresholds as Threshold[]
export const MAPPINGS = data.mappings as Mapping[]
export const FACTS = data.facts as Fact[]
export const actName = (id: string) => ACTS.find(a => a.id === id)?.short ?? id

export const INDIA_CODE = 'https://www.indiacode.nic.in/'
// Verified 6 Dec 2026: UPSC's live notice index (HTTP 200). The exact addendum PDF link could not be confirmed from a server, so both point to the index.
export const UPSC_NOTICES = 'https://www.upsc.gov.in/recruitment-tests/notice/'
export const UPSC_ADDENDUM = UPSC_NOTICES

/** Exam facts, each tied to an official notice. Shown with the source link, never without. */
export const EXAM = {
  dateISO: '2027-01-09T14:00:00+05:30',
  facts: [
    { k: '9 Jan 2027', v: 'Combined Recruitment Test, Saturday, 2:00–4:00 PM, offline pen and paper', src: 'UPSC Addendum Notice (28 Oct 2026)', u: UPSC_ADDENDUM },
    { k: '140', v: 'APP posts, Directorate of Prosecution, GNCTD (Advt. No. 11/2026)', src: 'UPSC Advt. No. 11/2026', u: UPSC_NOTICES },
    { k: '⅓', v: 'Marks deducted per wrong answer; blanks carry no penalty', src: 'UPSC Addendum Notice', u: UPSC_ADDENDUM },
    { k: '75 : 25', v: 'Weightage of the test to the interview', src: 'UPSC Addendum Notice', u: UPSC_ADDENDUM },
    { k: '15', v: 'Acts in the test syllabus, from the Constitution to the GI Act', src: 'UPSC Addendum Notice', u: UPSC_ADDENDUM },
  ],
}
export const SOURCES = [
  { t: 'UPSC Addendum Notice: date, scheme and syllabus of the Recruitment Tests on 09.01.2027', u: UPSC_ADDENDUM },
  { t: 'UPSC Recruitment Test notices', u: UPSC_NOTICES },
  { t: 'Bare Acts on India Code (BNS, BNSS, BSA, PC Act, PMLA, IT Act and others)', u: INDIA_CODE },
]
