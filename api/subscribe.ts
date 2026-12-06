import { limited, json, enabled, validEmail, readBody, sameOrigin, API, auth } from './_lib.js'
export function GET() { return json(200, { enabled: enabled() }) }
export async function POST(req: Request) {
  if (!enabled()) return json(503, { error: 'Exam updates are not open yet.' })
  if (!sameOrigin(req)) return json(403, { error: 'Forbidden' })
  if (limited(req)) return json(429, { error: 'Too many tries. Please wait a few minutes.' })
  const b = await readBody(req); if (!b) return json(400, { error: 'Bad request' })
  if (b.website) return json(200, { ok: true }) // honeypot: silently ignore bots
  if (b.consent !== true) return json(400, { error: 'Please tick the consent box.' })
  const email = String(b.email ?? '').trim().toLowerCase(); if (!validEmail(email)) return json(400, { error: 'Please enter a valid email.' })
  // Email only: no name, phone, IP or device data is sent. Buttondown sends its own confirmation email (double opt-in).
  const r = await fetch(API, { method: 'POST', headers: auth(), body: JSON.stringify({ email_address: email, tags: ['delhi-app-exam-updates'] }), signal: AbortSignal.timeout(10000) }).catch(() => null)
  if (!r) return json(502, { error: 'Could not reach the mailing service. Try again later.' })
  if (r.ok || r.status === 409 || r.status === 400) return json(200, { ok: true }) // same reply whether new or existing, to avoid revealing who is subscribed
  return json(502, { error: 'Could not subscribe right now. Try again later.' })
}
