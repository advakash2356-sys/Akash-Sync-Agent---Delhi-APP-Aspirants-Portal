import { describe, expect, it } from 'vitest'
import { importPackText, isSafeUrl, mergePasses, parseJsonText, validatePack } from './packs'

const src = 'https://www.example.gov.in/notice'
const note = (head: string) => ({ head, unit: `${head} basics`, summary: Array.from({ length: 130 }, (_, i) => `word${i}`).join(' '), key_sections: ['s.1'], memory_hook: 'hook', exam_trap: 'trap', source: src })
const mcq = (head: string, n: number, over: Record<string, unknown> = {}) => ({ head, difficulty: 'medium', q: `Sample question ${n} about ${head}?`, options: ['a1', 'b2', 'c3', 'd4'], answer_index: 1, explanation: 'because', section: 's.1', source: src, ...over })
const pass1 = () => ({ exam: { id: 'x', name: 'Sample Exam', body: 'Sample Body', advt_no: '1/2026', exam_date: '2027-01-01', official_links: [{ label: 'Notice', url: src }] },
  syllabus: [{ head: 'Alpha Act', weight: '10', units: ['u'], source: src }, { head: 'Beta Act', weight: '5', units: ['u'], source: src }],
  thresholds: [{ item: 'Limit for Alpha Act', value: '5 years', section: 's.2', source: src }], section_map: [{ old: 'Old s.1', new: 'New s.2', topic: 'Alpha Act change' }],
  verification: { all_items_have_official_urls: true, contradicts_bare_act: false, not_found_fields: [] } })
const pass2 = () => ({ notes: [note('Alpha Act'), note('Beta Act')], cards: [{ head: 'Alpha Act', front: 'Front?', back: 'Back.', section: 's.1', source: src }], verification: { all_items_have_official_urls: true, contradicts_bare_act: false, not_found_fields: [] } })
const pass3a = () => ({ questions: [mcq('Alpha Act', 1), mcq('Beta Act', 2)], verification: {} })
const pass3b = () => ({ questions: [mcq('Alpha Act', 3)], verification: {} })
const bundle = () => ({ pass1: pass1(), pass2: pass2(), pass3a: pass3a(), pass3b: pass3b() })
const merged = () => ({ ...pass1(), notes: pass2().notes, cards: pass2().cards, questions: [...pass3a().questions, ...pass3b().questions] })

describe('pack importer: happy path', () => {
  it('merges the three passes and maps them to the internal shapes', () => {
    const r = validatePack(bundle())
    expect(r.errors).toEqual([])
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.stats).toMatchObject({ syllabus: 2, notes: 2, cards: 1, questions: 3, thresholds: 1, mappings: 1 })
    expect(r.pack.acts.map(a => a.id)).toEqual(['alpha-act', 'beta-act'])
    const q = r.pack.questions[0]
    expect(q).toMatchObject({ act: 'alpha-act', answer: 1, topic: 'Alpha Act' })
    expect(q.options).toHaveLength(4)
    expect(r.pack.units[0].act).toBe('alpha-act')
    expect(r.pack.thresholds[0].act).toBe('alpha-act')
    expect(r.warnings.join(' ')).toContain('not reviewed by a lawyer')
  })
  it('accepts a merged pack, a finalPack wrapper and fenced JSON text', () => {
    expect(validatePack(merged()).ok).toBe(true)
    expect(validatePack({ finalPack: merged() }).ok).toBe(true)
    expect(importPackText('```json\n' + JSON.stringify(merged()) + '\n```').ok).toBe(true)
    expect(validatePack([pass1(), pass2(), pass3a(), pass3b()]).ok).toBe(true)
  })
})

describe('pack importer: rejects bad packs', () => {
  const bad = (mut: (p: ReturnType<typeof merged>) => void) => { const p = merged(); mut(p); return validatePack(p) }
  it('needs exactly 4 options', () => {
    const r = bad(p => { (p.questions[0].options as string[]).pop() })
    expect(r.ok).toBe(false); expect(r.errors.join(' ')).toMatch(/exactly 4/)
  })
  it('needs answer_index to be an integer 0 to 3', () => {
    for (const v of [4, -1, 1.5, '2', null]) {
      const r = bad(p => { (p.questions[0] as Record<string, unknown>).answer_index = v })
      expect(r.ok, String(v)).toBe(false); expect(r.errors.join(' ')).toMatch(/answer_index/)
    }
  })
  it('needs duplicate-free options', () => {
    const r = bad(p => { p.questions[0].options = ['same', 'same ', 'c', 'd'] })
    expect(r.ok).toBe(false); expect(r.errors.join(' ')).toMatch(/same/)
  })
  it('needs head names to match the syllabus exactly', () => {
    const r = bad(p => { p.questions[0].head = 'alpha act' })
    expect(r.ok).toBe(false); expect(r.errors.join(' ')).toMatch(/does not match any syllabus head/)
    expect(bad(p => { p.notes[0].head = 'Gamma Act' }).ok).toBe(false)
    expect(bad(p => { p.cards[0].head = 'Gamma Act' }).ok).toBe(false)
  })
  it('needs an https source URL on every item', () => {
    for (const url of ['', 'http://x.gov.in/a', 'javascript:alert(1)', 'data:text/html,hi', '/relative', 'https://nodot']) {
      expect(bad(p => { p.questions[0].source = url }).ok, url).toBe(false)
    }
    expect(bad(p => { p.syllabus[0].source = '' }).ok).toBe(false)
    expect(bad(p => { p.notes[0].source = 'ftp://x.gov.in' }).ok).toBe(false)
    expect(bad(p => { p.exam.official_links = [] }).ok).toBe(false)
  })
  it('blocks a pack that reports a Bare Act contradiction or missing URLs', () => {
    expect(bad(p => { (p.verification as { contradicts_bare_act: unknown }).contradicts_bare_act = true }).ok).toBe(false)
    expect(bad(p => { (p.verification as { all_items_have_official_urls: unknown }).all_items_have_official_urls = false }).ok).toBe(false)
  })
  it('rejects missing sections and empty input', () => {
    expect(bad(p => { p.syllabus = [] }).ok).toBe(false)
    expect(bad(p => { p.questions = [] }).ok).toBe(false)
    expect(validatePack(null).ok).toBe(false)
    expect(validatePack({}).ok).toBe(false)
    expect(importPackText('').ok).toBe(false)
    expect(importPackText('{nope').errors[0]).toMatch(/not valid JSON/)
  })
  it('rejects a repeated syllabus head', () => {
    expect(bad(p => { p.syllabus.push({ ...p.syllabus[0] }) }).errors.join(' ')).toMatch(/repeated/)
  })
})

describe('pack importer: warnings and dedupe', () => {
  it('skips duplicate questions and warns', () => {
    const p = merged(); p.questions.push({ ...p.questions[0] })
    const r = validatePack(p)
    expect(r.ok).toBe(true); expect(r.stats.questions).toBe(3); expect(r.warnings.join(' ')).toMatch(/duplicate/)
  })
  it('flags NOT FOUND exam fields and odd difficulty without blocking', () => {
    const p = merged(); (p.exam as Record<string, unknown>).exam_date = 'NOT FOUND'; p.questions[0].difficulty = 'insane'
    const r = validatePack(p)
    expect(r.ok).toBe(true); expect(r.warnings.join(' ')).toMatch(/NOT FOUND/); expect(r.warnings.join(' ')).toMatch(/difficulty/)
  })
  it('skips NOT FOUND thresholds', () => {
    const p = merged(); p.thresholds[0].value = 'NOT FOUND'
    const r = validatePack(p); expect(r.ok).toBe(true); expect(r.stats.thresholds).toBe(0)
  })
})

describe('helpers', () => {
  it('isSafeUrl allows only https with a dotted host', () => {
    expect(isSafeUrl('https://www.upsc.gov.in/x')).toBe(true)
    expect(isSafeUrl('http://www.upsc.gov.in')).toBe(false)
    expect(isSafeUrl(42)).toBe(false)
  })
  it('parseJsonText and mergePasses handle junk', () => {
    expect(parseJsonText('   ').ok).toBe(false)
    expect(mergePasses(7).pack).toBeNull()
  })
})
