import type { Unit } from '../content'

type KeySection = Unit['keySections'][number]
type Tok = { n: number; l: string; sub: string }

const LBL = '(?:Sections?|Secs?\\.|Articles?|Arts?\\.?|Ss?\\.)'
const TOK = '\\d+[A-Z]*(?:\\(\\w+\\))*'
const SEP = '\\s*(?:,\\s*(?:and|or)\\s+|,|/|\\s+and\\s+|\\s+or\\s+|\\s+to\\s+|[-–])\\s*'
const REF = new RegExp(LBL + '\\s*(' + TOK + '(?:' + SEP + TOK + ')*)', 'g')
const TOKEN = new RegExp(TOK, 'g')

const parse = (t: string): Tok => { const m = /^(\d+)([A-Z]*)((?:\(\w+\))*)/.exec(t)!; return { n: +m[1], l: m[2], sub: m[3] } }
const key = (t: Tok) => `${String(t.n).padStart(4, '0')}${t.l}`
const lettered = (a: Tok, b: Tok) => !!(a.l || b.l)
const inRange = (t: Tok, lo: Tok, hi: Tok) => lettered(lo, hi) ? !!t.l && key(lo) <= key(t) && key(t) <= key(hi) : lo.n <= t.n && t.n <= hi.n
const span = (lo: Tok, hi: Tok) => lettered(lo, hi) ? (hi.l || '@').charCodeAt(0) - (lo.l || '@').charCodeAt(0) : hi.n - lo.n
const subOk = (label: Tok, tok: Tok) => !label.sub || !tok.sub || tok.sub.startsWith(label.sub) || label.sub.startsWith(tok.sub)

function labelParts(label: string) {
  const core = label.replace(new RegExp('^' + LBL + '\\s*'), '').trim()
  const r = new RegExp('^(' + TOK + ')\\s*(?:-|–|to)\\s*(\\d+[A-Z]*)$').exec(core)
  if (r) return { kind: 'range' as const, a: parse(r[1]), b: parse(r[2]) }
  if (new RegExp('^' + TOK + '$').test(core)) return { kind: 'one' as const, a: parse(core) }
  return { kind: 'text' as const, text: core.toLowerCase() }
}

/** References in a sentence, each a list of [token, joined-by-"to"/dash] items. */
function refs(s: string) {
  const out: [Tok, boolean][][] = []
  for (const m of s.matchAll(REF)) {
    const body = m[1], items: [Tok, boolean][] = []
    let pos = 0
    for (const tm of body.matchAll(TOKEN)) {
      const sep = body.slice(pos, tm.index)
      items.push([parse(tm[0]), pos > 0 && /to|[-–]/.test(sep)])
      pos = tm.index + tm[0].length
    }
    out.push(items)
  }
  return out
}

export function mentions(label: string, s: string): boolean {
  const lp = labelParts(label)
  if (lp.kind === 'text') return s.toLowerCase().includes(lp.text)
  for (const items of refs(s)) {
    let prev: Tok | null = null
    for (const [tok, isTo] of items) {
      if (isTo && prev) {
        const [lo, hi] = [prev, tok]
        prev = tok
        if (span(lo, hi) > 5) { // a broad span ("Sections 1 to 75") is not content for the sections inside it
          if (lp.kind === 'range' && key(lp.a) === key(lo) && key(lp.b) === key(hi)) return true
          continue
        }
        if (lp.kind === 'one' && inRange(lp.a, lo, hi)) return true
        if (lp.kind === 'range' && (lettered(lo, hi) || lettered(lp.a, lp.b) ? key(lo) <= key(lp.b) && key(lp.a) <= key(hi) : !(hi.n < lp.a.n || lo.n > lp.b.n))) return true
        continue
      }
      if (lp.kind === 'one') { if (key(lp.a) === key(tok) && subOk(lp.a, tok)) return true }
      else if (lettered(tok, lp.a) || lp.b.l) { if (tok.l && key(lp.a) <= key(tok) && key(tok) <= key(lp.b)) return true }
      else if (lp.a.n <= tok.n && tok.n <= lp.b.n) return true
      prev = tok
    }
  }
  return false
}

const sentences = (text: string) => text.split(/(?<!\bv\.)(?<!\bvs\.)(?<!\bNo\.)(?<=[.;])\s+(?=[A-Z(“])/).map(s => s.trim()).filter(Boolean)

/**
 * Body lines for a section card. Pack notes list key sections as bare labels, so their own content is
 * taken from the sentences of the note (overview, then tip) that cite that section. Empty = nothing to show.
 */
export function sectionBody(u: Unit, k: KeySection): string[] {
  if (k.ingredients.length) return k.ingredients
  const hits = sentences(u.overview).filter(s => mentions(k.section, s))
  return hits.length ? hits : sentences(u.tip ?? '').filter(s => mentions(k.section, s))
}

/** Section cards the Syllabus hides because no text in the unit notes cites them (see README, Data notes). */
export const hiddenSections = (units: Unit[]) => units.flatMap(u => u.keySections.filter(k => sectionBody(u, k).length === 0).map(k => ({ unit: u.id, section: k.section })))
