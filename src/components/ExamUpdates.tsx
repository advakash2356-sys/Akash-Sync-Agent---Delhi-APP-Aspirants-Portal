import { useState, type FormEvent } from 'react'
import { Mail } from 'lucide-react'
// Optional email opt-in. Hidden unless the build sets VITE_EXAM_UPDATES=on (the server also refuses unless enabled).
export const EXAM_UPDATES_ON = import.meta.env.VITE_EXAM_UPDATES === 'on'
export function ExamUpdates() {
  const [email, setEmail] = useState(''); const [consent, setConsent] = useState(false); const [hp, setHp] = useState('')
  const [st, setSt] = useState<{ busy?: boolean; ok?: string; err?: string }>({})
  if (!EXAM_UPDATES_ON) return null
  const send = async (e: FormEvent) => {
    e.preventDefault(); if (!consent) { setSt({ err: 'Please tick the consent box first.' }); return }
    setSt({ busy: true })
    try { const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, consent, website: hp }) }); const d = await r.json(); setSt(r.ok ? { ok: 'Check your inbox to confirm. You can unsubscribe at any time.' } : { err: d.error || 'Something went wrong.' }) } catch { setSt({ err: 'You seem to be offline.' }) }
  }
  return <form onSubmit={send} className="card-surface p-5 space-y-3" aria-label="Get exam updates">
    <p className="font-semibold flex items-center gap-2"><Mail size={18} className="text-brass" aria-hidden />Get exam updates (optional)</p>
    <p className="text-sm opacity-80">Only your email. The app works fully without it. <a href="#/privacy" className="underline">Privacy notice</a></p>
    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" aria-label="Email address" className="w-full rounded-full border border-ink/15 dark:border-parchment/20 bg-transparent px-4 min-h-11" />
    <input tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} className="hidden" aria-hidden name="website" />
    <label className="flex gap-3 items-start text-sm"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 w-5 h-5 accent-[#d4a24c]" /><span>I agree to receive exam updates from LawSaab Arc by email. I can unsubscribe anytime.</span></label>
    <button className="btn-solid w-full" disabled={st.busy}>{st.busy ? 'Sending…' : 'Subscribe'}</button>
    {st.ok && <p className="text-sm text-win" role="status">{st.ok}</p>}{st.err && <p className="text-sm text-miss" role="alert">{st.err}</p>}
  </form>
}
export function Unsubscribe() {
  const [email, setEmail] = useState(''); const [st, setSt] = useState<{ ok?: string; err?: string }>({})
  if (!EXAM_UPDATES_ON) return null
  return <form className="flex gap-2 flex-wrap" onSubmit={async e => { e.preventDefault(); try { const r = await fetch('/api/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }); const d = await r.json(); setSt(r.ok ? { ok: 'Done. If that email was subscribed, it has been deleted.' } : { err: d.error }) } catch { setSt({ err: 'You seem to be offline.' }) } }}>
    <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Email to remove" aria-label="Email to unsubscribe and delete" className="flex-1 min-w-48 rounded-full border border-ink/15 dark:border-parchment/20 bg-transparent px-4 min-h-11" />
    <button className="btn-ghost">Unsubscribe and delete</button>
    {st.ok && <p className="w-full text-sm text-win" role="status">{st.ok}</p>}{st.err && <p className="w-full text-sm text-miss" role="alert">{st.err}</p>}
  </form>
}
