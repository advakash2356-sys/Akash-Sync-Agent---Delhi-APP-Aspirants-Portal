import data from './data/content.json'

export type Act = { id: string; short: string; full: string; tier: number; tierName: string; legacy: string | null }
export type Question = { id: string; act: string; topic: string; q: string; options: string[]; answer: number; explain: string; ref: string; hook?: string; bridge?: string; source?: string }
export type Threshold = { id: string; cat: string; statute: string; section: string; metric: string; rule: string; trap: string; act: string; source?: string }
export type Mapping = { id: string; old: string; new: string; newStatute: string; title: string; change: string; trap: string; hook: string; act: string }
export type Fact = { id: string; act: string; title: string; rule: string; trap: string; source?: string }
export type Unit = { id: string; act: string; title: string; subject: string; overview: string; keySections: { section: string; title: string; ingredients: string[]; punishment?: string }[]; thresholds: string[]; tip: string; listen: string; source?: string }

export const ACTS = data.acts as Act[]
export const UNITS = data.units as Unit[]
/** Pack explanations number options from 0 ("Option 0 is wrong"); the buttons show A-D, so relabel at the source. */
export const optionLetters = (s: string) => s.replace(/\b(Options?\s+\(?)([0-3]\)?(?:(?:\s*,\s*(?:and\s+|or\s+)?|\s+(?:and|or)\s+)\(?[0-3]\)?)*)/g, (_m, head: string, list: string) => head + list.replace(/[0-3]/g, d => 'ABCD'[+d]))
export const QUESTIONS = (data.questions as Question[]).map(q => ({ ...q, explain: optionLetters(q.explain) }))
export const THRESHOLDS = data.thresholds as Threshold[]
export const MAPPINGS = data.mappings as Mapping[]
export const FACTS = data.facts as Fact[]
export const actName = (id: string) => ACTS.find(a => a.id === id)?.short ?? id

export const INDIA_CODE = 'https://www.indiacode.nic.in/'
// Verified 6 Dec 2026 on upsc.gov.in (HTTP 200, application/pdf): the 28 Oct 2026 Addendum Notice (scheme and syllabus of the 09.01.2027 test) and Advt. No. 11/2026.
export const UPSC_NOTICES = 'https://www.upsc.gov.in/recruitment-tests/notice/'
export const UPSC_ADDENDUM = 'https://www.upsc.gov.in/uploads/2026/03/AndmNotice-16-RTs-09012027-AN-Engl-281026_6.pdf'
export const UPSC_ADVT = 'https://www.upsc.gov.in/uploads/2026/09/AdvtNo-11-2026-Engl-100926.pdf'

const IC = (h: number) => `https://www.indiacode.nic.in/handle/123456789/${h}`
/** Official India Code page of each syllabus Act (handles checked against India Code listings on 6 Dec 2026). */
export const ACT_SOURCES: Record<string, string> = {
  'constitution': IC(10231), 'bns-2023': IC(20062), 'bnss-2023': IC(20099), 'bsa-2023': IC(20063), 'it-act-2000': IC(13116),
  'pc-act-1988': IC(1558), 'companies-2013': IC(2114), 'cvc-2003': IC(2067), 'pmla-2002': IC(15402), 'dspe-1946': IC(2258),
  'ep-act-1986': IC(13656), 'competition-2002': IC(2010), 'trademarks-1999': IC(1993), 'contract-1872': IC(2187), 'gi-act-1999': IC(1981),
}
export const actSource = (id: string) => ACT_SOURCES[id] ?? INDIA_CODE
/** The item's own official source link (content-pack items carry one), else the Act's India Code page. */
export const itemSource = (x: { act: string; source?: string }) => (x.source && x.source.startsWith('https://') ? x.source : actSource(x.act))
/** Shown wherever a pack item's source link is shown. */
export const AI_LABEL = 'AI-assisted, not reviewed by a lawyer'

/** Exam facts, each tied to an official notice. Shown with the source link, never without. */
export const EXAM = {
  dateISO: '2027-01-09T14:00:00+05:30',
  facts: [
    { k: '9 Jan 2027', v: 'Combined Recruitment Test, Saturday, 2:00–4:00 PM, offline pen and paper', src: 'UPSC Addendum Notice (28 Oct 2026)', u: UPSC_ADDENDUM },
    { k: '140', v: 'APP posts, Directorate of Prosecution, GNCTD (Advt. No. 11/2026)', src: 'UPSC Advt. No. 11/2026', u: UPSC_ADVT },
    { k: '⅓', v: 'Marks deducted per wrong answer; blanks carry no penalty', src: 'UPSC Addendum Notice', u: UPSC_ADDENDUM },
    { k: '75 : 25', v: 'Weightage of the test to the interview', src: 'UPSC Addendum Notice', u: UPSC_ADDENDUM },
    { k: '15', v: 'Acts in the test syllabus, from the Constitution to the GI Act', src: 'UPSC Addendum Notice', u: UPSC_ADDENDUM },
  ],
}
export const SOURCES = [
  { t: 'UPSC Addendum Notice: date, scheme and syllabus of the Recruitment Tests on 09.01.2027', u: UPSC_ADDENDUM },
  { t: 'UPSC Advertisement No. 11/2026 (Assistant Public Prosecutor, GNCTD)', u: UPSC_ADVT },
  { t: 'UPSC Recruitment Test notices', u: UPSC_NOTICES },
  { t: 'Bare Acts on India Code (each syllabus Act links to its own India Code page)', u: INDIA_CODE },
]
