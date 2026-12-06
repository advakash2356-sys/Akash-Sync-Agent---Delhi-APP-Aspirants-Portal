import { limited, json, enabled, validEmail, readBody, sameOrigin, API, auth } from './_lib.js'
// One-click erasure: deletes the subscriber record at Buttondown (not just a flag).
export async function POST(req: Request) {
  if (!enabled()) return json(503, { error: 'Exam updates are not open yet.' })
  if (!sameOrigin(req)) return json(403, { error: 'Forbidden' })
  if (limited(req, 5)) return json(429, { error: 'Too many tries. Please wait a few minutes.' })
  const b = await readBody(req); const email = String(b?.email ?? '').trim().toLowerCase()
  if (!validEmail(email)) return json(400, { error: 'Please enter a valid email.' })
  const r = await fetch(`${API}/${encodeURIComponent(email)}`, { method: 'DELETE', headers: auth(), signal: AbortSignal.timeout(10000) }).catch(() => null)
  if (!r) return json(502, { error: 'Could not reach the mailing service. Try again later.' })
  return json(200, { ok: true }) // same reply if the email was never subscribed
}
