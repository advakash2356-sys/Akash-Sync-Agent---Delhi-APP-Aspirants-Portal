// PWA helpers: service worker, install prompt, opt-in daily reminder.
type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let deferred: BIP | null = null
export const INSTALL_EVENT = 'asa-install-ready'
export function registerPWA() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return
  addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => { /* offline-only feature */ }) })
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as BIP; dispatchEvent(new Event(INSTALL_EVENT)) })
}
export const canInstall = () => !!deferred
export async function install() { if (!deferred) return false; await deferred.prompt(); const r = await deferred.userChoice; deferred = null; return r.outcome === 'accepted' }

/** Tell the service worker which day the learner last studied, so a reminder is skipped on days already done. */
export async function noteStudied(day: string) { try { const c = await caches.open('asa-meta'); await c.put('/__meta/last-day', new Response(day)) } catch { /* caches unavailable */ } }

/** Opt-in reminder. Uses Periodic Background Sync where the browser supports it (installed app on Chrome/Android). */
export async function enableReminder(): Promise<'periodic' | 'unsupported' | 'denied'> {
  if (!('Notification' in window)) return 'unsupported'
  const perm = await Notification.requestPermission(); if (perm !== 'granted') return 'denied'
  try {
    const reg = await navigator.serviceWorker.ready
    const ps = (reg as ServiceWorkerRegistration & { periodicSync?: { register: (t: string, o: { minInterval: number }) => Promise<void> } }).periodicSync
    if (ps) { await ps.register('daily-reminder', { minInterval: 12 * 3600 * 1000 }); return 'periodic' }
  } catch { /* not allowed */ }
  return 'unsupported'
}
export async function disableReminder() { try { const reg = await navigator.serviceWorker.ready; await (reg as ServiceWorkerRegistration & { periodicSync?: { unregister: (t: string) => Promise<void> } }).periodicSync?.unregister('daily-reminder') } catch { /* ignore */ } }
/** Fallback that works everywhere: a daily calendar reminder file the learner adds to their own calendar. */
export function downloadICS(hour = 19) {
  const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(hour, 0, 0, 0)
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Akash Sync Agent//Akash Sync Delhi APP//EN', 'BEGIN:VEVENT', `UID:${Date.now()}@akash-sync-delhi-app`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(d)}`, `DTEND:${f(new Date(d.getTime() + 10 * 60000))}`, 'RRULE:FREQ=DAILY', 'SUMMARY:Delhi APP: 5 law cards (10 minutes)', 'DESCRIPTION:Open Akash Sync and clear your due cards.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time for your 5 cards', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'delhi-app-daily-reminder.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
