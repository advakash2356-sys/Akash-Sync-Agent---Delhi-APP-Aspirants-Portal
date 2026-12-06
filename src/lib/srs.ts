// Leitner-style spaced repetition. Intervals in days per box.
export const INTERVALS = [0, 1, 3, 7, 16, 35]
export type CardState = { box: number; due: number; seen: number; right: number; wrong: number; last: number }
export type SrsMap = Record<string, CardState>
const DAY = 86400000
export const startOfDay = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }

export function review(prev: CardState | undefined, correct: boolean, now = Date.now()): CardState {
  const p = prev ?? { box: 0, due: now, seen: 0, right: 0, wrong: 0, last: 0 }
  const box = correct ? Math.min(p.box + 1, INTERVALS.length - 1) : 1
  const due = startOfDay(now) + INTERVALS[box] * DAY
  return { box, due, seen: p.seen + 1, right: p.right + (correct ? 1 : 0), wrong: p.wrong + (correct ? 0 : 1), last: now }
}
export const isDue = (c: CardState | undefined, now = Date.now()) => !!c && c.due <= now
export const dueIds = (m: SrsMap, now = Date.now()) => Object.keys(m).filter(id => isDue(m[id], now))
export const mastered = (m: SrsMap) => Object.values(m).filter(c => c.box >= 4).length

/** Drop Leitner entries whose question or card id is no longer in the bank. */
export function pruneStaleSrs(m: SrsMap, known: Iterable<string>): SrsMap {
  const ids = known instanceof Set ? known : new Set(known)
  const out: SrsMap = {}
  for (const [id, c] of Object.entries(m)) if (ids.has(id)) out[id] = c
  return out
}

/** Interleave items round-robin across groups (syllabus heads) so consecutive cards differ. */
export function interleave<T>(items: T[], key: (t: T) => string): T[] {
  const groups = new Map<string, T[]>()
  for (const it of items) { const k = key(it); if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(it) }
  const lists = [...groups.values()]; const out: T[] = []
  for (let i = 0; out.length < items.length; i++) for (const l of lists) if (l[i] !== undefined) out.push(l[i])
  return out
}
/** Accuracy per group, weakest first; unseen groups count as weak. */
export function weakest(m: SrsMap, ids: { id: string; group: string }[]): string[] {
  const acc = new Map<string, { r: number; n: number }>()
  for (const { id, group } of ids) { const c = m[id]; const a = acc.get(group) ?? { r: 0, n: 0 }; if (c) { a.r += c.right; a.n += c.right + c.wrong }; acc.set(group, a) }
  return [...acc.entries()].sort((a, b) => (a[1].n ? a[1].r / a[1].n : 0) - (b[1].n ? b[1].r / b[1].n : 0)).map(e => e[0])
}
