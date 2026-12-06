// Shared helpers for the optional "exam updates" email opt-in. OFF unless EXAM_UPDATES_ENABLED=true
// and BUTTONDOWN_API_KEY are set in Vercel (never in the repo). Emails are stored only at Buttondown.
const hits = new Map<string, { n: number; t: number }>()
export function limited(req: Request, max = 5, windowMs = 10 * 60 * 1000) {
  // Best-effort per-instance limit. The IP is used only in memory for this window and never stored or logged.
  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || 'anon'
  const now = Date.now(); const h = hits.get(ip)
  if (!h || now - h.t > windowMs) { hits.set(ip, { n: 1, t: now }); return false }
  h.n += 1; return h.n > max
}
export const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
export const enabled = () => process.env.EXAM_UPDATES_ENABLED === 'true' && !!process.env.BUTTONDOWN_API_KEY
export const validEmail = (e: unknown): e is string => typeof e === 'string' && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)
export async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  if (!(req.headers.get('content-type') || '').includes('application/json')) return null
  const t = await req.text(); if (t.length > 2000) return null
  try { const j = JSON.parse(t); return j && typeof j === 'object' ? j : null } catch { return null }
}
export const sameOrigin = (req: Request) => { const o = req.headers.get('origin'); return !o || new URL(o).host === new URL(req.url).host }
export const API = 'https://api.buttondown.com/v1/subscribers'
export const auth = () => ({ Authorization: `Token ${process.env.BUTTONDOWN_API_KEY}`, 'Content-Type': 'application/json' })
