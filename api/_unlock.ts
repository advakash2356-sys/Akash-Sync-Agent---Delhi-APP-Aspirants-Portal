// "Unlock the next exam" counter. Anonymous, best-effort, no personal data.
// OFF unless UNLOCK_COUNTER_ENABLED=true, UNLOCK_SALT (16+ chars) and a Redis REST store are set in Vercel (never in the repo).
// Store: Upstash Redis free tier (UPSTASH_REDIS_REST_URL/TOKEN) or Vercel KV from the Marketplace (KV_REST_API_URL/TOKEN).
// The caller's IP is only ever used as a salted SHA-256 hash that expires after 24 hours. It is never stored raw or logged.
export const TARGET = 100
export const PER_IP_LIMIT = 3 // a few votes per 24h so a shared hostel or college network is not locked out
export const TTL_SECONDS = 86400
export const COUNT_KEY = 'asa:unlock:next-exam:count'
export const RL_PREFIX = 'asa:unlock:rl:'

type Cmd = (string | number)[]
export type Store = { run(cmds: Cmd[]): Promise<unknown[]> }
export type Env = Record<string, string | undefined>

export const json = (status: number, body: unknown, cache = 'no-store') => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } })

export function makeStore(env: Env, fetchFn: typeof fetch = fetch): Store | null {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL, token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
  if (!url || !token || !url.startsWith('https://')) return null
  return {
    async run(cmds) {
      const r = await fetchFn(url.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds), signal: AbortSignal.timeout(6000) })
      if (!r.ok) throw new Error('store')
      const rows = (await r.json()) as { result?: unknown; error?: string }[]
      return rows.map(x => { if (x.error) throw new Error('store'); return x.result })
    },
  }
}

export const enabled = (env: Env, store: Store | null) => env.UNLOCK_COUNTER_ENABLED === 'true' && (env.UNLOCK_SALT || '').length >= 16 && !!store

export async function hashIp(ip: string, salt: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}|${ip}`))
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('')
}
export const clientIp = (req: Request) => req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
export const strictSameOrigin = (req: Request) => { const o = req.headers.get('origin'); if (!o) return false; try { return new URL(o).host === new URL(req.url).host } catch { return false } }
export const toCount = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0 }

export async function handleUnlock(req: Request, env: Env, store: Store | null): Promise<Response> {
  const on = enabled(env, store)
  if (req.method === 'GET') {
    if (!on) return json(200, { enabled: false, target: TARGET }, 'public, s-maxage=60')
    try {
      const [c] = await store!.run([['GET', COUNT_KEY]])
      const count = Math.min(toCount(c), TARGET)
      return json(200, { enabled: true, count, target: TARGET, unlocked: count >= TARGET }, 'public, s-maxage=15, stale-while-revalidate=30')
    } catch { return json(502, { error: 'Counter unavailable.' }) }
  }
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' })
  if (!on) return json(503, { error: 'Voting is not open yet.' })
  if (!strictSameOrigin(req)) return json(403, { error: 'Forbidden' })
  try {
    const key = RL_PREFIX + (await hashIp(clientIp(req), env.UNLOCK_SALT!))
    const [, tries] = await store!.run([['SET', key, 0, 'EX', TTL_SECONDS, 'NX'], ['INCR', key]])
    if (toCount(tries) > PER_IP_LIMIT) return json(429, { error: 'You have already voted from this network today. Thank you!' })
    const [cur] = await store!.run([['GET', COUNT_KEY]])
    let count = toCount(cur)
    if (count < TARGET) { const [n] = await store!.run([['INCR', COUNT_KEY]]); count = toCount(n) }
    count = Math.min(count, TARGET)
    return json(200, { ok: true, count, target: TARGET, unlocked: count >= TARGET })
  } catch { return json(502, { error: 'Could not record the vote. Try again later.' }) }
}
