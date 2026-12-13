import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { QUESTIONS, UNITS } from './content'
import { optionLetters } from './content'
import { sectionBody, hiddenSections } from './lib/notes'
import { parseBackup, MAX_XP } from './lib/store'

describe('audit fixes (Dec 2026)', () => {
  it('explanations label options A-D, never 0-3', () => {
    for (const q of QUESTIONS) expect(q.explain, q.id).not.toMatch(/\bOptions?\s+\(?[0-3]\b/)
  })
  it('optionLetters maps indices and lists, leaves other numbers alone', () => {
    expect(optionLetters('Option 0 is wrong. Option 1 is correct.')).toBe('Option A is wrong. Option B is correct.')
    expect(optionLetters('Options 0, 2, and 3 misstate Section 2.')).toBe('Options A, C, and D misstate Section 2.')
    expect(optionLetters('Options 1 and 3 are wrong')).toBe('Options B and D are wrong')
    expect(optionLetters('Option B is correct. Section 3 applies.')).toBe('Option B is correct. Section 3 applies.')
  })
  it('every rendered syllabus section card has its own body text', () => {
    let shown = 0
    for (const u of UNITS) for (const k of u.keySections) {
      const body = sectionBody(u, k)
      if (!body.length) continue
      shown++
      expect(body.join(' ').trim(), `${u.id} ${k.section}`).not.toBe(u.title)
      if (!k.ingredients.length) for (const line of body) expect(u.overview.includes(line) || u.tip.includes(line), `${u.id} ${k.section}`).toBe(true)
    }
    expect(shown).toBeGreaterThan(150)
  })
  it('BNS note 3 and GI Act note 1 section cards show section-specific content', () => {
    const bns = UNITS.find(u => u.id === 'cp-u3')!, gi = UNITS.find(u => u.id === 'cp-u17')!
    expect(sectionBody(bns, bns.keySections.find(k => k.section === 'Section 4')!).join(' ')).toContain('community service')
    expect(sectionBody(bns, bns.keySections.find(k => k.section === 'Section 14-44')!).join(' ')).toContain('General exceptions')
    expect(sectionBody(gi, gi.keySections.find(k => k.section === 'Section 2(1)(e)')!).join(' ')).toContain('geographical origin')
    expect(sectionBody(gi, gi.keySections.find(k => k.section === 'Section 3')!)).toEqual(['Under Section 3, the Controller-General of Patents, Designs and Trade Marks serves as Registrar of Geographical Indications, with the all-India GI Registry headquartered at Chennai.'])
  })
  it('Speed Recall shows the full explanation (no mid-word cut)', () => {
    const src = readFileSync(new URL('./games/SpeedRecall.tsx', import.meta.url), 'utf8')
    expect(src).not.toMatch(/explain\.slice/)
  })
})

describe('review round 2 (Dec 2026)', () => {
  it('correct answers are spread across A-D (no letter above 35%)', () => {
    const n = [0, 0, 0, 0]; for (const q of QUESTIONS) n[q.answer]++
    for (const c of n) expect(c / QUESTIONS.length).toBeLessThanOrEqual(0.35)
    for (const c of n) expect(c / QUESTIONS.length).toBeGreaterThanOrEqual(0.15)
  })
  it('"Option X is correct" in an explanation names the answer letter', () => {
    for (const q of QUESTIONS) { const m = q.explain.match(/Option ([A-D]) is (?:the )?correct/); if (m) expect('ABCD'.indexOf(m[1]), q.id).toBe(q.answer) }
  })
  it('citation fixes: cp-q117, cp-q51, cp-q39', () => {
    const by = (id: string) => QUESTIONS.find(q => q.id === id)!
    expect(by('cp-q117').ref).toMatch(/Proviso to Section 356\(1\)/)
    expect(by('cp-q117').explain).toMatch(/proviso to Section 356\(1\)/)
    expect(by('cp-q51').explain).not.toMatch(/Section 5\(4\)/)
    expect(by('cp-q51').explain).toMatch(/5\(6\)\(b\)/)
    expect(by('cp-q39').options[by('cp-q39').answer]).not.toMatch(/private complainant/i)
  })
  it('backup import clamps xp', () => {
    const r = parseBackup(JSON.stringify({ app: 'lawsaab', progress: { v: 1, xp: 1e15 } }))
    expect(typeof r === 'string' ? r : r.xp).toBe(MAX_XP)
  })
  it('hidden syllabus cards are counted (README lists 20)', () => {
    expect(hiddenSections(UNITS)).toHaveLength(20)
    expect(readFileSync('README.md', 'utf8')).toMatch(/Hidden syllabus cards \(20\)/)
  })
})
