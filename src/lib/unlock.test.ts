import { describe, expect, it } from 'vitest'
import { castVote, clampCount, fetchCounter, hasVoted, isUnlocked, markVoted, parseCounter, pct, remaining, VOTED_KEY } from './unlock'

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m } }
const res = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }))

describe('counter maths', () => {
  it('starts at a real zero and never goes over the target', () => {
    expect(pct(0)).toBe(0); expect(remaining(0)).toBe(100); expect(isUnlocked(0)).toBe(false)
    expect(pct(37)).toBe(37); expect(remaining(37)).toBe(63)
    expect(clampCount(250)).toBe(100); expect(pct(250)).toBe(100); expect(isUnlocked(100)).toBe(true); expect(remaining(250)).toBe(0)
  })
  it('treats junk as zero', () => { for (const v of [-5, NaN, 'x', null, undefined, Infinity]) expect(clampCount(v)).toBe(0) })
})
describe('response parsing', () => {
  it('accepts the endpoint shape only', () => {
    expect(parseCounter({ enabled: true, count: 3, target: 100 })).toEqual({ count: 3, target: 100 })
    expect(parseCounter({ enabled: false, target: 100 })).toBeNull()
    expect(parseCounter({ count: 'many' })).toBeNull(); expect(parseCounter(null)).toBeNull(); expect(parseCounter('x')).toBeNull()
    expect(parseCounter({ count: 500, target: 100 })).toEqual({ count: 100, target: 100 })
    expect(parseCounter({ count: 1, target: -4 })).toEqual({ count: 1, target: 100 })
  })
  it('fetchCounter returns null when disabled, failing or offline', async () => {
    expect(await fetchCounter(() => res(200, { enabled: false, target: 100 }))).toBeNull()
    expect(await fetchCounter(() => res(502, { error: 'x' }))).toBeNull()
    expect(await fetchCounter(() => Promise.reject(new Error('offline')))).toBeNull()
    expect(await fetchCounter(() => res(200, { enabled: true, count: 0, target: 100 }))).toEqual({ count: 0, target: 100 })
  })
})
describe('one vote per person (best effort)', () => {
  it('votes once, remembers it, and does not call the server again', async () => {
    const s = mem(); let calls = 0
    const f = () => { calls++; return res(200, { ok: true, count: 1, target: 100 }) }
    expect(hasVoted(s)).toBe(false)
    const a = await castVote(f as never, s); expect(a).toEqual({ ok: true, counter: { count: 1, target: 100 } })
    expect(s.m.get(VOTED_KEY)).toBe('1'); expect(hasVoted(s)).toBe(true)
    const b = await castVote(f as never, s); expect(b).toEqual({ ok: false, reason: 'already' }); expect(calls).toBe(1)
  })
  it('does not mark a failed vote as cast', async () => {
    const s = mem()
    expect(await castVote((() => res(503, { error: 'off' })) as never, s)).toEqual({ ok: false, reason: 'unavailable' })
    expect(await castVote((() => Promise.reject(new Error('x'))) as never, s)).toEqual({ ok: false, reason: 'unavailable' })
    expect(hasVoted(s)).toBe(false)
  })
  it('treats a 429 as already counted from this network', async () => {
    const s = mem()
    expect(await castVote((() => res(429, { error: 'limit' })) as never, s)).toEqual({ ok: false, reason: 'limit' })
    expect(hasVoted(s)).toBe(true)
  })
  it('survives storage that throws', () => {
    const bad = { getItem: () => { throw new Error('no') }, setItem: () => { throw new Error('no') } }
    expect(hasVoted(bad)).toBe(false); expect(() => markVoted(bad)).not.toThrow()
  })
})
