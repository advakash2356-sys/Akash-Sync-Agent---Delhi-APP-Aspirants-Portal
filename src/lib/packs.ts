// Content-pack importer. Takes the 3-pass Gemini research output (pass1, pass2, pass3a/3b) or a merged
// pack, validates it strictly, then maps it onto the app's internal shapes (src/content.ts).
// Pure functions only: nothing is stored, fetched or executed. The result is for review, never auto-published.
import type { Act, Fact, Mapping, Question, Threshold, Unit } from '../content'

export type Link = { label: string; url: string }
export type RawPack = {
  exam: Record<string, unknown>
  syllabus: unknown[]; notes: unknown[]; cards: unknown[]; questions: unknown[]
  thresholds: unknown[]; section_map: unknown[]
  verification?: unknown[]
}
export type ImportedPack = {
  exam: { id: string; name: string; body: string; advt: string; examDate: string; links: Link[] }
  acts: Act[]; units: Unit[]; questions: Question[]; thresholds: Threshold[]; mappings: Mapping[]; facts: Fact[]
}
export type ImportResult =
  | { ok: true; pack: ImportedPack; warnings: string[]; errors: []; stats: Record<string, number> }
  | { ok: false; pack?: undefined; warnings: string[]; errors: string[]; stats: Record<string, number> }

export const LABEL = 'AI-assisted, not reviewed by a lawyer'
const MAX_ITEMS = 2000
const MAX_TEXT = 4000
const DIFFICULTY = ['easy', 'medium', 'hard']
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
export const slug = (s: string) => norm(s).replace(/ /g, '-').slice(0, 48) || 'item'

/** https only: blocks javascript:, data:, http and relative links in anything we later render as a link. */
export function isSafeUrl(u: unknown): u is string {
  if (typeof u !== 'string' || u.length > 600) return false
  try { const x = new URL(u.trim()); return x.protocol === 'https:' && !!x.hostname && x.hostname.includes('.') } catch { return false }
}

/** Accepts raw text, including Gemini's habit of wrapping JSON in ```json fences. */
export function parseJsonText(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  if (!t) return { ok: false, error: 'Nothing to import: the box is empty.' }
  if (t.length > 3_000_000) return { ok: false, error: 'That file is too large (over 3 MB).' }
  try { return { ok: true, value: JSON.parse(t) } } catch { return { ok: false, error: 'That is not valid JSON.' } }
}

/** Merge the research passes into one pack, following the documented merge order. */
export function mergePasses(input: unknown): { pack: Record<string, unknown> | null; error?: string } {
  const parts: Record<string, unknown>[] = []
  if (Array.isArray(input)) for (const x of input) if (isObj(x)) parts.push(x)
  if (isObj(input)) {
    const named = ['pass1', 'pass2', 'pass3a', 'pass3b', 'pass3'].filter(k => isObj(input[k]))
    if (named.length) for (const k of named) parts.push(input[k] as Record<string, unknown>)
    else if (isObj(input.finalPack)) parts.push(input.finalPack)
    else parts.push(input)
  }
  if (!parts.length) return { pack: null, error: 'Expected a JSON object (merged pack, finalPack, or pass1/pass2/pass3a/pass3b).' }
  const merged: Record<string, unknown> = { questions: [] as unknown[], verification: [] as unknown[] }
  for (const p of parts) {
    if (isObj(p.exam)) merged.exam = p.exam
    for (const k of ['syllabus', 'thresholds', 'section_map', 'notes', 'cards']) if (Array.isArray(p[k])) merged[k] = p[k]
    if (Array.isArray(p.questions)) (merged.questions as unknown[]).push(...p.questions)
    if (isObj(p.verification)) (merged.verification as unknown[]).push(p.verification)
  }
  return { pack: merged }
}

const hasNotFound = (v: unknown): boolean => /not found/i.test(typeof v === 'string' ? v : JSON.stringify(v ?? ''))

export function validatePack(input: unknown): ImportResult {
  const errors: string[] = []; const warnings: string[] = []
  const stats: Record<string, number> = { syllabus: 0, notes: 0, cards: 0, questions: 0, thresholds: 0, mappings: 0 }
  const fail = (): ImportResult => ({ ok: false, errors, warnings, stats })
  const m = mergePasses(input)
  if (!m.pack) { errors.push(m.error || 'Unreadable pack.'); return fail() }
  const raw = m.pack
  const err = (msg: string) => { if (errors.length < 60) errors.push(msg) }
  const warn = (msg: string) => { if (warnings.length < 60) warnings.push(msg) }

  // Exam block
  const ex = isObj(raw.exam) ? raw.exam : null
  if (!ex) err('exam: missing (pass 1 must supply it).')
  const name = str(ex?.name), body = str(ex?.body)
  if (ex && !name) err('exam.name: missing.')
  if (ex && !body) err('exam.body: missing.')
  const links: Link[] = []
  for (const [i, l] of arr(ex?.official_links).entries()) {
    if (isObj(l) && isSafeUrl(l.url) && str(l.label)) links.push({ label: str(l.label), url: (l.url as string).trim() })
    else err(`exam.official_links[${i}]: needs a label and an https URL.`)
  }
  if (ex && !links.length) err('exam.official_links: at least one official https link is required.')
  if (ex) for (const k of ['exam_date', 'last_date_to_apply', 'advt_no', 'eligibility', 'pattern']) if (hasNotFound(ex[k])) warn(`exam.${k}: marked NOT FOUND, so the app will not show it.`)

  // Gemini's own verification block is a self-report, not proof. A claimed contradiction still blocks the import.
  for (const [i, v] of arr(raw.verification).entries()) {
    if (!isObj(v)) continue
    const c = v.contradicts_bare_act
    if (c === true || (Array.isArray(c) && c.length)) err(`verification[${i}]: the pack itself reports a contradiction with the Bare Act. Resolve it first.`)
    if (v.all_items_have_official_urls === false) err(`verification[${i}]: the pack itself says some items have no official URL.`)
    if (arr(v.not_found_fields).length) warn(`verification[${i}]: fields not found: ${arr(v.not_found_fields).map(String).join(', ')}.`)
  }

  // Syllabus
  const heads = new Map<string, string>() // exact head -> act id
  const syllabus = arr(raw.syllabus)
  if (!syllabus.length) err('syllabus: missing or empty.')
  if (syllabus.length > MAX_ITEMS) err('syllabus: too many items.')
  const acts: Act[] = []
  for (const [i, s] of syllabus.slice(0, MAX_ITEMS).entries()) {
    if (!isObj(s)) { err(`syllabus[${i}]: not an object.`); continue }
    const head = str(s.head)
    if (!head) { err(`syllabus[${i}].head: missing.`); continue }
    if (heads.has(head)) { err(`syllabus[${i}].head: "${head}" is repeated.`); continue }
    if (!isSafeUrl(s.source)) err(`syllabus[${i}] "${head}": source must be an https URL.`)
    let id = slug(head); let n = 2; while (acts.some(a => a.id === id)) id = `${slug(head)}-${n++}`
    heads.set(head, id)
    acts.push({ id, short: head, full: head, tier: 1, tierName: 'Syllabus', legacy: null })
  }
  stats.syllabus = acts.length
  const actOf = (head: string, where: string): string | null => {
    const id = heads.get(head)
    if (!id) { err(`${where}: head "${head}" does not match any syllabus head (names must match exactly).`); return null }
    return id
  }
  const textOk = (v: string, where: string, max = MAX_TEXT) => { if (!v) { err(`${where}: missing.`); return false } if (v.length > max) { err(`${where}: too long.`); return false } return true }

  // Notes -> units
  const units: Unit[] = []
  for (const [i, n] of arr(raw.notes).slice(0, MAX_ITEMS).entries()) {
    const w = `notes[${i}]`
    if (!isObj(n)) { err(`${w}: not an object.`); continue }
    const head = str(n.head), unit = str(n.unit), summary = str(n.summary)
    const act = actOf(head, w); const ok1 = textOk(unit, `${w}.unit`, 200), ok2 = textOk(summary, `${w}.summary`)
    if (!isSafeUrl(n.source)) err(`${w}: source must be an https URL.`)
    if (!Array.isArray(n.key_sections) || !n.key_sections.every(k => typeof k === 'string' && k.trim())) err(`${w}.key_sections: must be a list of strings.`)
    const words = summary.split(/\s+/).filter(Boolean).length
    if (summary && (words < 60 || words > 260)) warn(`${w}: summary is ${words} words (expected about 120-200).`)
    if (!act || !ok1 || !ok2) continue
    const hook = str(n.memory_hook), trap = str(n.exam_trap)
    units.push({ id: `u-${units.length + 1}`, act, title: unit, subject: head, overview: summary,
      keySections: arr(n.key_sections).map(k => ({ section: String(k).trim(), title: unit, ingredients: [] })), thresholds: [],
      tip: [hook, trap && `Trap: ${trap}`].filter(Boolean).join(' '), listen: summary })
  }
  stats.notes = units.length

  // Cards -> rule cards
  const facts: Fact[] = []
  for (const [i, c] of arr(raw.cards).slice(0, MAX_ITEMS).entries()) {
    const w = `cards[${i}]`
    if (!isObj(c)) { err(`${w}: not an object.`); continue }
    const act = actOf(str(c.head), w); const front = str(c.front), back = str(c.back)
    const ok = textOk(front, `${w}.front`, 300) && textOk(back, `${w}.back`)
    if (!isSafeUrl(c.source)) err(`${w}: source must be an https URL.`)
    if (!str(c.section)) err(`${w}.section: missing.`)
    if (act && ok) facts.push({ id: `fact-${facts.length + 1}`, act, title: front, rule: back, trap: '' })
  }
  stats.cards = facts.length

  // Questions
  const questions: Question[] = []; const seen = new Set<string>()
  const qs = arr(raw.questions)
  if (!qs.length) err('questions: missing or empty (pass 3a/3b).')
  for (const [i, q] of qs.slice(0, MAX_ITEMS).entries()) {
    const w = `questions[${i}]`
    if (!isObj(q)) { err(`${w}: not an object.`); continue }
    const act = actOf(str(q.head), w); const text = str(q.q)
    let ok = textOk(text, `${w}.q`, 1200)
    const opts = q.options
    if (!Array.isArray(opts) || opts.length !== 4 || !opts.every(o => typeof o === 'string' && o.trim() && o.length <= 600)) { err(`${w}.options: must be exactly 4 non-empty strings.`); ok = false }
    else if (new Set(opts.map(o => norm(o as string))).size !== 4) { err(`${w}.options: two options are the same.`); ok = false }
    const ai = q.answer_index
    if (typeof ai !== 'number' || !Number.isInteger(ai) || ai < 0 || ai > 3) { err(`${w}.answer_index: must be a whole number from 0 to 3.`); ok = false }
    if (!DIFFICULTY.includes(str(q.difficulty))) warn(`${w}.difficulty: "${str(q.difficulty)}" is not easy, medium or hard.`)
    ok = textOk(str(q.explanation), `${w}.explanation`) && ok
    if (!str(q.section)) { err(`${w}.section: missing.`); ok = false }
    if (!isSafeUrl(q.source)) { err(`${w}: source must be an https URL.`); ok = false }
    if (!act || !ok) continue
    const key = norm(text)
    if (seen.has(key)) { warn(`${w}: duplicate of an earlier question, skipped.`); continue }
    seen.add(key)
    questions.push({ id: `p-q${questions.length + 1}`, act, topic: str(q.head), q: text, options: (opts as string[]).map(o => o.trim()), answer: ai as number, explain: str(q.explanation), ref: `${str(q.section)} (${str(q.source)})` })
  }
  stats.questions = questions.length

  // Thresholds and section map. Their act is guessed from the head name inside the text; the guess is flagged.
  const guess = (s: string): string => { const n = norm(s); for (const [h, id] of heads) if (n.includes(norm(h))) return id; return acts[0]?.id ?? '' }
  const thresholds: Threshold[] = []
  for (const [i, t] of arr(raw.thresholds).slice(0, MAX_ITEMS).entries()) {
    const w = `thresholds[${i}]`
    if (!isObj(t)) { err(`${w}: not an object.`); continue }
    const item = str(t.item), value = str(t.value), section = str(t.section)
    const ok = textOk(item, `${w}.item`, 300) && textOk(value, `${w}.value`, 600) && textOk(section, `${w}.section`, 300)
    if (!isSafeUrl(t.source)) err(`${w}: source must be an https URL.`)
    if (hasNotFound(value)) { warn(`${w}: value is NOT FOUND, skipped.`); continue }
    if (ok) thresholds.push({ id: `th-p${thresholds.length + 1}`, cat: 'Pack', statute: str(t.source), section, metric: value, rule: item, trap: '', act: guess(`${section} ${item}`) })
  }
  stats.thresholds = thresholds.length
  const mappings: Mapping[] = []
  for (const [i, s] of arr(raw.section_map).slice(0, MAX_ITEMS).entries()) {
    const w = `section_map[${i}]`
    if (!isObj(s)) { err(`${w}: not an object.`); continue }
    const o = str(s.old), nw = str(s.new), topic = str(s.topic)
    if (textOk(o, `${w}.old`, 300) && textOk(nw, `${w}.new`, 300) && textOk(topic, `${w}.topic`, 300))
      mappings.push({ id: `qf-p${mappings.length + 1}`, old: o, new: nw, newStatute: '', title: topic, change: topic, trap: '', hook: '', act: guess(`${o} ${nw} ${topic}`) })
  }
  stats.mappings = mappings.length

  if (errors.length) return fail()
  const exam = { id: slug(name), name, body, advt: str(ex?.advt_no), examDate: str(ex?.exam_date), links }
  warn(`Label this pack "${LABEL}". Nothing is published until the owner approves it and the testing check passes.`)
  return { ok: true, pack: { exam, acts, units, questions, thresholds, mappings, facts }, warnings, errors: [], stats }
}

/** Parse text, merge and validate in one call. */
export function importPackText(text: string): ImportResult {
  const p = parseJsonText(text)
  if (!p.ok) return { ok: false, errors: [p.error], warnings: [], stats: {} }
  return validatePack(p.value)
}
