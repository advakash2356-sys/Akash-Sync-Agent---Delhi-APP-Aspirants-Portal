// Client side of the "Unlock the next exam" bar. The vote is anonymous: one flag in this browser, one count on the server.
export const UNLOCK_TARGET = 100
export const UNLOCK_ON = import.meta.env.VITE_UNLOCK_COUNTER === 'on'
export const VOTED_KEY = 'asa-unlock-voted-v1'

type Store = Pick<Storage, 'getItem' | 'setItem'>
const ls = (): Store | null => { try { return localStorage } catch { return null } }

export const clampCount = (n: unknown, target = UNLOCK_TARGET) => { const v = Math.floor(Number(n)); return Number.isFinite(v) && v > 0 ? Math.min(v, target) : 0 }
export const pct = (count: number, target = UNLOCK_TARGET) => (target > 0 ? Math.round((clampCount(count, target) / target) * 100) : 0)
export const remaining = (count: number, target = UNLOCK_TARGET) => Math.max(0, target - clampCount(count, target))
export const isUnlocked = (count: number, target = UNLOCK_TARGET) => clampCount(count, target) >= target
export const hasVoted = (s: Store | null = ls()) => { try { return s?.getItem(VOTED_KEY) === '1' } catch { return false } }
export const markVoted = (s: Store | null = ls()) => { try { s?.setItem(VOTED_KEY, '1') } catch { /* private mode: server limit still applies */ } }

export type Counter = { count: number; target: number }
/** Accepts only the exact shape the endpoint returns; anything else counts as "unavailable". */
export function parseCounter(j: unknown): Counter | null {
  if (!j || typeof j !== 'object') return null
  const o = j as Record<string, unknown>
  if (o.enabled === false || typeof o.count !== 'number' || !Number.isFinite(o.count)) return null
  const target = typeof o.target === 'number' && o.target > 0 && o.target <= 10000 ? Math.floor(o.target) : UNLOCK_TARGET
  return { count: clampCount(o.count, target), target }
}
type F = typeof fetch
export async function fetchCounter(f: F = fetch): Promise<Counter | null> {
  try { const r = await f('/api/unlock', { headers: { accept: 'application/json' } }); return r.ok ? parseCounter(await r.json()) : null } catch { return null }
}
export type VoteResult = { ok: true; counter: Counter } | { ok: false; reason: 'already' | 'limit' | 'unavailable' }
export async function castVote(f: F = fetch, s: Store | null = ls()): Promise<VoteResult> {
  if (hasVoted(s)) return { ok: false, reason: 'already' }
  try {
    const r = await f('/api/unlock', { method: 'POST', headers: { accept: 'application/json' } })
    if (r.status === 429) { markVoted(s); return { ok: false, reason: 'limit' } }
    const c = r.ok ? parseCounter(await r.json()) : null
    if (!c) return { ok: false, reason: 'unavailable' }
    markVoted(s); return { ok: true, counter: c }
  } catch { return { ok: false, reason: 'unavailable' } }
}
