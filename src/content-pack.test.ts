import { describe, expect, it } from 'vitest'
import { ACTS, FACTS, QUESTIONS, THRESHOLDS, UNITS, AI_LABEL, itemSource } from './content'

// The 15 heads of the UPSC addendum (28 Oct 2026). Nothing outside this list may appear as a topic.
const SYLLABUS = ['constitution', 'bns-2023', 'bsa-2023', 'bnss-2023', 'it-act-2000', 'pc-act-1988', 'companies-2013', 'cvc-2003', 'pmla-2002', 'dspe-1946', 'ep-act-1986', 'competition-2002', 'trademarks-1999', 'contract-1872', 'gi-act-1999']
const pack = <T extends { id: string }>(xs: T[]) => xs.filter(x => x.id.startsWith('cp-'))
const all = () => [...pack(QUESTIONS), ...pack(FACTS), ...pack(THRESHOLDS), ...pack(UNITS)]

describe('Gemini content packs v1+v2 (AI-assisted, fact-checked by the bot)', () => {
  it('adds the merged items', () => {
    expect([pack(QUESTIONS).length, pack(FACTS).length, pack(THRESHOLDS).length, pack(UNITS).length]).toEqual([145, 131 - 27, 26, 18])
  })
  it('15-Act whitelist: every pack item sits on one of the 15 syllabus Acts and each Act has pack questions', () => {
    expect(ACTS.map(a => a.id).sort()).toEqual([...SYLLABUS].sort())
    for (const x of all()) expect(SYLLABUS, x.id).toContain((x as { act: string }).act)
    for (const id of SYLLABUS) expect(pack(QUESTIONS).filter(q => q.act === id).length, id).toBeGreaterThanOrEqual(6)
  })
  it('schema: 4 distinct options, integer answer 0-3, non-empty explanation and reference', () => {
    for (const q of pack(QUESTIONS)) {
      expect(q.options, q.id).toHaveLength(4)
      expect(new Set(q.options.map(o => o.trim().toLowerCase())).size, q.id).toBe(4)
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, q.id).toBe(true)
      expect(q.explain.length, q.id).toBeGreaterThan(20)
      expect(q.ref.length, q.id).toBeGreaterThan(3)
    }
    expect(new Set(QUESTIONS.map(q => q.id)).size).toBe(QUESTIONS.length)
    expect(new Set(QUESTIONS.map(q => q.q.toLowerCase().replace(/\W+/g, ' '))).size).toBe(QUESTIONS.length)
  })
  it('every pack item keeps an https source link, and the AI label exists', () => {
    for (const x of all()) expect((x as { source?: string }).source, x.id).toMatch(/^https:\/\/[^\s]+$/)
    expect(AI_LABEL).toBe('AI-assisted, not reviewed by a lawyer')
    expect(itemSource({ act: 'cvc-2003', source: 'https://www.indiacode.nic.in/x' })).toBe('https://www.indiacode.nic.in/x')
    expect(itemSource({ act: 'cvc-2003', source: 'javascript:alert(1)' })).toMatch(/^https:\/\/www\.indiacode\.nic\.in\//)
  })
  it('no JJ Act, POCSO or NI Act content in any pack item (also covered for the whole bank in the syllabus audit)', () => {
    const banned = /POCSO|Protection of Children from Sexual|Juvenile Justice|\bJJ Act|Negotiable Instruments|\bNI Act/i
    for (const x of all()) expect(JSON.stringify(x), x.id).not.toMatch(banned)
  })
  it('no old IPC / CrPC section numbers are presented as current law in pack questions', () => {
    for (const q of pack(QUESTIONS)) expect(q.q, q.id).not.toMatch(/\bunder Section \d+[A-Z]? of the (?:IPC|CrPC|Indian Penal Code)/)
  })
})

describe('citation fixes made while fact-checking the packs (official text)', () => {
  const text = (xs: object[]) => JSON.stringify(xs)
  it('PC Act s.13(2) is 1 to 7 years, not 4 to 10', () => {
    expect(text(pack(UNITS))).not.toMatch(/4 to 10 years|four to ten years/)
  })
  it('PC Act s.17(b) names Bombay, Calcutta, Madras and Ahmedabad, not Delhi', () => {
    const q = pack(QUESTIONS).find(x => /Assistant Commissioner/.test(x.explain) && /Section 17/.test(x.ref))!
    expect(q.q).toContain('Bombay, Calcutta, Madras and Ahmedabad')
    expect(q.q).not.toMatch(/metropolitan areas of Delhi/)
  })
  it('PC Act s.8(1) 7-day report sits in the second proviso', () => {
    expect(THRESHOLDS.filter(t => t.id.startsWith('cp-') && /Section 8\(1\)/.test(t.section)).every(t => /second proviso|first and second provisos/i.test(t.section))).toBe(true)
  })
  it('GI Act: Part A/B is s.7 and the prosecution limitation is s.52', () => {
    const gi = [...pack(QUESTIONS), ...pack(FACTS), ...pack(UNITS)].filter(x => x.act === 'gi-act-1999')
    expect(text(gi)).not.toMatch(/Section 6\(1\)/)
    expect(text(gi)).not.toMatch(/Section 48\b/)
    expect(text(gi)).toMatch(/Section 7\(1\)/)
    expect(text(gi)).toMatch(/Section 52/)
  })
  it('EP Act: the appeal to the NGT is s.15D (s.15E credits the Fund)', () => {
    const ep = [...pack(QUESTIONS), ...pack(FACTS)].filter(x => x.act === 'ep-act-1986')
    expect(text(ep)).not.toMatch(/Section 15E|Sections 15C and 15E/)
    expect(text(ep)).toMatch(/15D/)
  })
  it('CVC Act: s.11 powers question, s.5 sub-section cites and no invented annual-report clause', () => {
    const cvc = [...pack(QUESTIONS), ...pack(FACTS), ...pack(UNITS)].filter(x => x.act === 'cvc-2003')
    expect(text(cvc)).not.toMatch(/Section 5\(4\)-\(5\)|Section 5\(1\)-\(5\)/)
    expect(text(cvc)).not.toMatch(/reasons for any non-accepted advice/)
    expect(pack(QUESTIONS).some(q => q.act === 'cvc-2003' && /under Section 8\(1\)\(c\) or \(d\)/.test(q.q))).toBe(false)
  })
  it('BSA s.24 Explanation II refers to a BNSS s.84 proclamation, not s.356', () => {
    const bsa = [...pack(QUESTIONS), ...pack(UNITS)].filter(x => x.act === 'bsa-2023')
    expect(text(bsa)).not.toMatch(/BNSS (?:Section|s\.) ?356/)
    expect(text(bsa)).toMatch(/BNSS s\.84|section 84 of the BNSS/)
  })
  it('no unverified effective dates for the Jan Vishwas Act', () => {
    expect(text(pack(QUESTIONS)) + text(pack(FACTS)) + text(pack(UNITS))).not.toMatch(/30 November 2023|1 August 2024/)
  })
  it('Companies Act s.447 first limb starts at Rs 10 lakh or 1% of turnover', () => {
    const f = pack(FACTS).find(x => /Section 447/.test(x.title) && /minimum 3 years/.test(x.rule))!
    expect(f.rule).toMatch(/at least Rs 10 lakh or 1% of turnover/)
  })
})
