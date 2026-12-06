import { describe, expect, it } from 'vitest'
import { COUNT_KEY, PER_IP_LIMIT, RL_PREFIX, TARGET, enabled, handleUnlock, hashIp, makeStore, strictSameOrigin, type Store } from './_unlock'

// A tiny in-memory stand-in for the Redis REST pipeline, honouring SET NX and INCR.
function fakeStore() {
  const kv = new Map<string, number>(); const ttl = new Map<string, number>()
  const store: Store = { async run(cmds) {
    return cmds.map(c => {
      const [op, key, a, b, c2, d] = c as [string, string, number, string, number, string]
      if (op === 'GET') return kv.has(key) ? String(kv.get(key)) : null
      if (op === 'INCR') { kv.set(key, (kv.get(key) ?? 0) + 1); return kv.get(key)! }
      if (op === 'SET') { if (d === 'NX' && kv.has(key)) return null; kv.set(key, a); if (b === 'EX') ttl.set(key, c2); return 'OK' }
      throw new Error('unexpected ' + op)
    })
  } }
  return { store, kv, ttl }
}
const ENV = { UNLOCK_COUNTER_ENABLED: 'true', UNLOCK_SALT: 'a-long-random-salt-value' }
const post = (ip = '1.2.3.4', origin: string | null = 'https://app.example.com') => new Request('https://app.example.com/api/unlock', { method: 'POST', headers: { 'x-real-ip': ip, ...(origin ? { origin } : {}) } })
const get = () => new Request('https://app.example.com/api/unlock')

describe('feature flag', () => {
  it('is off by default and says so honestly', async () => {
    const { store } = fakeStore()
    expect(enabled({}, store)).toBe(false)
    const g = await handleUnlock(get(), {}, store); expect(await g.json()).toEqual({ enabled: false, target: TARGET })
    expect((await handleUnlock(post(), {}, store)).status).toBe(503)
  })
  it('needs the flag, a long salt and a store', () => {
    const { store } = fakeStore()
    expect(enabled({ ...ENV, UNLOCK_SALT: 'short' }, store)).toBe(false)
    expect(enabled(ENV, null)).toBe(false)
    expect(enabled({ UNLOCK_SALT: ENV.UNLOCK_SALT }, store)).toBe(false)
    expect(enabled(ENV, store)).toBe(true)
  })
  it('builds a store from Upstash or Vercel KV variables, https only', () => {
    expect(makeStore({})).toBeNull()
    expect(makeStore({ UPSTASH_REDIS_REST_URL: 'http://x', UPSTASH_REDIS_REST_TOKEN: 't' })).toBeNull()
    expect(makeStore({ UPSTASH_REDIS_REST_URL: 'https://x.upstash.io', UPSTASH_REDIS_REST_TOKEN: 't' })).not.toBeNull()
    expect(makeStore({ KV_REST_API_URL: 'https://x.kv.vercel-storage.com', KV_REST_API_TOKEN: 't' })).not.toBeNull()
  })
})

describe('counting', () => {
  it('starts at a real 0 and counts each person once per IP window', async () => {
    const { store } = fakeStore()
    expect(await (await handleUnlock(get(), ENV, store)).json()).toMatchObject({ enabled: true, count: 0, target: 100 })
    expect(await (await handleUnlock(post('9.9.9.9'), ENV, store)).json()).toMatchObject({ ok: true, count: 1 })
    expect(await (await handleUnlock(post('8.8.8.8'), ENV, store)).json()).toMatchObject({ ok: true, count: 2 })
    expect(await (await handleUnlock(get(), ENV, store)).json()).toMatchObject({ count: 2, unlocked: false })
  })
  it('rate-limits one network after a few votes, without counting the extras', async () => {
    const { store, kv } = fakeStore()
    for (let i = 0; i < PER_IP_LIMIT; i++) expect((await handleUnlock(post('5.5.5.5'), ENV, store)).status).toBe(200)
    expect((await handleUnlock(post('5.5.5.5'), ENV, store)).status).toBe(429)
    expect(kv.get(COUNT_KEY)).toBe(PER_IP_LIMIT)
    expect((await handleUnlock(post('6.6.6.6'), ENV, store)).status).toBe(200)
  })
  it('stops at the target and reports unlocked', async () => {
    const { store, kv } = fakeStore(); kv.set(COUNT_KEY, TARGET - 1)
    expect(await (await handleUnlock(post('1.1.1.1'), ENV, store)).json()).toMatchObject({ count: 100, unlocked: true })
    expect(await (await handleUnlock(post('2.2.2.2'), ENV, store)).json()).toMatchObject({ count: 100, unlocked: true })
    expect(kv.get(COUNT_KEY)).toBe(TARGET)
    kv.set(COUNT_KEY, 250); expect((await (await handleUnlock(get(), ENV, store)).json()).count).toBe(100)
  })
})

describe('privacy and abuse protection', () => {
  it('stores only a salted hash with a 24h expiry, never the raw IP', async () => {
    const { store, kv, ttl } = fakeStore()
    await handleUnlock(post('203.0.113.7'), ENV, store)
    const keys = [...kv.keys()].filter(k => k.startsWith(RL_PREFIX))
    expect(keys).toHaveLength(1)
    expect(keys[0]).toMatch(/^asa:unlock:rl:[0-9a-f]{64}$/)
    expect(JSON.stringify([...kv.keys()])).not.toContain('203.0.113.7')
    expect(ttl.get(keys[0])).toBe(86400)
  })
  it('hashes deterministically and differently per salt and IP', async () => {
    const a = await hashIp('1.2.3.4', 'salt-one-salt-one-1'), b = await hashIp('1.2.3.4', 'salt-one-salt-one-1')
    expect(a).toBe(b); expect(a).toHaveLength(64)
    expect(await hashIp('1.2.3.4', 'salt-two-salt-two-2')).not.toBe(a)
    expect(await hashIp('1.2.3.5', 'salt-one-salt-one-1')).not.toBe(a)
  })
  it('refuses cross-origin and origin-less posts', async () => {
    const { store, kv } = fakeStore()
    expect((await handleUnlock(post('1.1.1.1', 'https://evil.example'), ENV, store)).status).toBe(403)
    expect((await handleUnlock(post('1.1.1.1', null), ENV, store)).status).toBe(403)
    expect(kv.size).toBe(0)
    expect(strictSameOrigin(post())).toBe(true)
  })
  it('rejects other methods and survives a failing store', async () => {
    const { store } = fakeStore()
    expect((await handleUnlock(new Request('https://app.example.com/api/unlock', { method: 'DELETE' }), ENV, store)).status).toBe(405)
    const broken: Store = { run: async () => { throw new Error('down') } }
    expect((await handleUnlock(post(), ENV, broken)).status).toBe(502)
    expect((await handleUnlock(get(), ENV, broken)).status).toBe(502)
  })
})
