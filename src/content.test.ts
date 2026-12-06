import { describe, expect, it } from 'vitest'
import { QUESTIONS, THRESHOLDS, UNITS, MAPPINGS, UPSC_NOTICES, UPSC_ADDENDUM } from './content'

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
  it('point at the live UPSC notice index, not the old 404 paths', () => {
    expect(UPSC_NOTICES).toBe('https://www.upsc.gov.in/recruitment-tests/notice/')
    expect(UPSC_ADDENDUM).toBe(UPSC_NOTICES)
  })
})
