import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { QUESTIONS, UNITS } from './content'
import { optionLetters } from './content'
import { sectionBody } from './lib/notes'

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
