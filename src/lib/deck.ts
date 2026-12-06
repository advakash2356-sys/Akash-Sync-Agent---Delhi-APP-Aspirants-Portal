import { QUESTIONS, THRESHOLDS, MAPPINGS, FACTS, actSource, itemSource, type Question } from '../content'
import { interleave, type SrsMap } from './srs'

export type Card = {
  id: string; act: string; kind: 'mcq' | 'threshold' | 'map' | 'rule'
  label: string; prompt: string; options?: string[]; answer?: number
  reveal?: string; explain: string; trap?: string; hook?: string; ref: string; source: string; lucky?: boolean
}
export function rng(seed: number) { let h = seed >>> 0 || 1; return () => { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296 } }
function shuffle<T>(a: T[], r: () => number) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
/** 4 options: the right one plus 3 distinct distractors, shuffled; returns options and answer index. */
function choices(right: string, pool: string[], r: () => number) {
  const others = shuffle([...new Set(pool.filter(x => x !== right))], r).slice(0, 3)
  const opts = shuffle([right, ...others], r); return { options: opts, answer: opts.indexOf(right) }
}
export const qCard = (q: Question): Card => ({ id: q.id, act: q.act, kind: 'mcq', label: q.topic, prompt: q.q, options: q.options, answer: q.answer, explain: q.explain, hook: q.hook, trap: q.bridge, ref: q.ref, source: itemSource(q) })

export function allCards(seed = 7): Card[] {
  const r = rng(seed)
  const th = THRESHOLDS.map(t => ({ id: t.id, act: t.act, kind: 'threshold' as const, label: `${t.cat} · threshold`, prompt: `${t.section}: which number or limit applies?`, ...choices(t.metric, THRESHOLDS.map(x => x.metric), r), explain: t.rule, trap: t.trap, ref: `${t.section}, ${t.statute}`, source: itemSource(t) }))
  const mp = MAPPINGS.map(m => ({ id: m.id, act: m.act, kind: 'map' as const, label: 'Old code → new Sanhita', prompt: `${m.title}. ${m.old} is now found in:`, ...choices(m.new, MAPPINGS.filter(x => x.newStatute === m.newStatute).map(x => x.new), r), explain: m.change, trap: m.trap, hook: m.hook, ref: `${m.old} → ${m.new} (${m.newStatute})`, source: actSource(m.act) }))
  const rules = FACTS.map(f => ({ id: f.id, act: f.act, kind: 'rule' as const, label: 'Rule to remember', prompt: f.title, reveal: f.rule, explain: f.rule, trap: f.trap, ref: f.title, source: itemSource(f) }))
  return [...QUESTIONS.map(qCard), ...th, ...mp, ...rules]
}

/** Feed order: due reviews first, then new cards, then the rest (oldest first). Interleaved across Acts. */
export function buildFeed(srs: SrsMap, now = Date.now(), seed = now): Card[] {
  const r = rng(seed); const cards = shuffle(allCards(), r)
  const due = cards.filter(c => srs[c.id] && srs[c.id].due <= now)
  const fresh = cards.filter(c => !srs[c.id])
  const rest = cards.filter(c => srs[c.id] && srs[c.id].due > now).sort((a, b) => srs[a.id].last - srs[b.id].last)
  const deck = [...interleave(due, c => c.act), ...interleave(fresh, c => c.act), ...rest]
  return deck.map((c, i) => ({ ...c, lucky: i > 1 && r() < 0.08 }))
}
