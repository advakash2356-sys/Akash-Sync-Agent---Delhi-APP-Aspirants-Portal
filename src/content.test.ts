import { describe, expect, it } from 'vitest'
import { ACTS, FACTS, QUESTIONS, THRESHOLDS, UNITS, MAPPINGS, UPSC_NOTICES, UPSC_ADDENDUM, UPSC_ADVT, ACT_SOURCES, actSource } from './content'

describe('question bank integrity', () => {
  it('every question has 4 distinct options and a valid answer', () => {
    for (const q of QUESTIONS) {
      expect(q.options, q.id).toHaveLength(4)
      expect(new Set(q.options).size, q.id).toBe(4)
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, q.id).toBe(true)
      expect(q.ref.length, q.id).toBeGreaterThan(3)
    }
    expect(new Set(QUESTIONS.map(q => q.id)).size).toBe(QUESTIONS.length)
  })
})
describe('citation audit fixes (6 Dec 2026, checked against the India Code text)', () => {
  it('q5-3 cites BSA s.22 (inducement, threat, promise), not s.24', () => {
    const q = QUESTIONS.find(x => x.id === 'q5-3')!
    for (const s of [q.q, q.explain, q.ref]) { expect(s).toContain('Section 22'); expect(s).not.toContain('Section 24') }
    expect(UNITS.some(u => u.keySections.some(k => k.section === 'Section 24 BSA'))).toBe(false)
  })
  it('BNSS s.242 allows five offences of the same kind in 12 months', () => {
    const q = QUESTIONS.find(x => x.id === 'q4-2')!
    expect(q.options[q.answer]).toMatch(/^Five offences/)
    expect(THRESHOLDS.find(t => t.id === 'th-8')!.metric).toMatch(/^5 /)
    expect(MAPPINGS.find(m => m.id === 'qf-crpc-239')!.change).toContain('5 offences')
  })
  it('BSA s.63(4) certificate needs a person in charge AND an expert', () => {
    const q = QUESTIONS.find(x => x.id === 'q5-1')!
    expect(q.options[q.answer]).toContain('expert')
  })
  it('PC Act s.8 seven-day report sits in the second proviso', () => {
    expect(QUESTIONS.find(x => x.id === 'mcq-t17-01')!.ref).toContain('Second Proviso')
  })
})
describe('official links', () => {
  it('point at the live UPSC notice index and the real addendum and advertisement PDFs', () => {
    expect(UPSC_NOTICES).toBe('https://www.upsc.gov.in/recruitment-tests/notice/')
    expect(UPSC_ADDENDUM).toBe('https://www.upsc.gov.in/uploads/2026/03/AndmNotice-16-RTs-09012027-AN-Engl-281026_6.pdf')
    expect(UPSC_ADVT).toBe('https://www.upsc.gov.in/uploads/2026/09/AdvtNo-11-2026-Engl-100926.pdf')
  })
})
// The 15 heads of the UPSC addendum (28 Oct 2026), mapped to our act ids. See official-syllabus.md.
const SYLLABUS = ['constitution', 'bns-2023', 'bsa-2023', 'bnss-2023', 'it-act-2000', 'pc-act-1988', 'companies-2013', 'cvc-2003', 'pmla-2002', 'dspe-1946', 'ep-act-1986', 'competition-2002', 'trademarks-1999', 'contract-1872', 'gi-act-1999']
describe('strict syllabus audit (UPSC addendum, 15 heads)', () => {
  it('has exactly the 15 official Acts', () => {
    expect(ACTS.map(a => a.id).sort()).toEqual([...SYLLABUS].sort())
  })
  it('every question, threshold, mapping, fact and unit belongs to a syllabus Act', () => {
    for (const x of [...QUESTIONS, ...THRESHOLDS, ...MAPPINGS, ...FACTS, ...UNITS]) expect(SYLLABUS, x.id).toContain(x.act)
  })
  it('contains nothing on the Acts the notice leaves out (JJ Act, POCSO, NI Act)', () => {
    const own = (x: object) => JSON.stringify(x)
    const banned = /POCSO|Protection of Children from Sexual|Juvenile Justice|\bJJ Act|Negotiable Instruments|\bNI Act/i
    for (const x of [...QUESTIONS, ...THRESHOLDS, ...MAPPINGS, ...FACTS, ...UNITS, ...ACTS]) expect(own(x), (x as { id: string }).id).not.toMatch(banned)
  })
  it('keeps the audited counts', () => {
    expect([ACTS.length, QUESTIONS.length, THRESHOLDS.length, MAPPINGS.length, FACTS.length, UNITS.length]).toEqual([15, 206, 40, 18, 131, 26])
  })
  it('every syllabus Act links to its own India Code page', () => {
    for (const id of SYLLABUS) expect(ACT_SOURCES[id], id).toMatch(/^https:\/\/www\.indiacode\.nic\.in\/handle\/123456789\/\d+$/)
    expect(new Set(Object.values(ACT_SOURCES)).size).toBe(15)
    expect(actSource('not-an-act')).toBe('https://www.indiacode.nic.in/')
  })
  it('mappings only cover the BNS and BNSS (IPC and CrPC replacements)', () => {
    for (const m of MAPPINGS) expect(['BNS, 2023', 'BNSS, 2023'].some(n => m.newStatute.startsWith(n.split(',')[0]))).toBe(true)
  })
})
describe('content fixes from the pre-merge reports', () => {
  it('fact-day-17 trap reads cleanly and mcq-t25-01 has no stray s.173(3)', () => {
    expect(FACTS.find(f => f.id === 'fact-day-17')!.trap).toContain('reporting the matter to a law enforcement authority')
    expect(QUESTIONS.find(q => q.id === 'mcq-t25-01')!.ref).toBe('BNSS S.187(2)-(3)')
  })
})
