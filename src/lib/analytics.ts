// Anonymous, cookieless page counts via Vercel Web Analytics (MIT package, same-origin script).
// Only the screen name is sent (e.g. "/games/match"). No IDs, answers, keys, emails or query strings.
import { inject, pageview } from '@vercel/analytics'
const ROUTES = ['/', '/today', '/progress', '/games', '/games/match', '/games/speed', '/games/spot', '/games/boss', '/games/mock', '/syllabus', '/you']
const screen = () => { const h = location.hash.slice(1).split('?')[0] || '/'; return ROUTES.includes(h) ? h : '/' }
export function startAnalytics() {
  if (import.meta.env.DEV) return
  inject({ mode: 'production', disableAutoTrack: true, beforeSend: e => ({ ...e, url: location.origin + (screen() === '/' ? '/' : screen()) }) })
  const send = () => pageview({ route: screen(), path: screen() })
  send(); addEventListener('hashchange', send)
}
