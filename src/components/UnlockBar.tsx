import { useEffect, useState } from 'react'
import { Lock, Unlock, Check } from 'lucide-react'
import { UNLOCK_ON, UNLOCK_TARGET, castVote, fetchCounter, hasVoted, isUnlocked, pct, remaining } from '../lib/unlock'

type View = { kind: 'loading' } | { kind: 'off' } | { kind: 'down' } | { kind: 'ready'; count: number; target: number }

export function UnlockBar() {
  const [v, setV] = useState<View>(UNLOCK_ON ? { kind: 'loading' } : { kind: 'off' })
  const [voted, setVoted] = useState(hasVoted())
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (!UNLOCK_ON) return
    let live = true
    fetchCounter().then(c => { if (live) setV(c ? { kind: 'ready', ...c } : { kind: 'down' }) })
    return () => { live = false }
  }, [])
  const vote = async () => {
    setMsg('')
    const r = await castVote()
    if (r.ok) { setV({ kind: 'ready', ...r.counter }); setVoted(true); setMsg('Thank you. Your vote is counted.') }
    else if (r.reason === 'limit') { setVoted(true); setMsg('Someone on this network already voted today. Thank you!') }
    else if (r.reason === 'already') setVoted(true)
    else setMsg('Could not count that right now. Please try again later.')
  }
  const count = v.kind === 'ready' ? v.count : 0, target = v.kind === 'ready' ? v.target : UNLOCK_TARGET
  const done = v.kind === 'ready' && isUnlocked(count, target)
  return <section className="card-surface p-5" aria-labelledby="unlock-h">
    <div className="flex items-center gap-3">
      <span className="w-10 h-10 shrink-0 rounded-full grid place-items-center bg-brass/20 text-brass-deep dark:text-brass">{done ? <Unlock size={18} aria-hidden /> : <Lock size={18} aria-hidden />}</span>
      <div className="min-w-0"><h2 id="unlock-h" className="font-display text-2xl">Unlock the next exam</h2>
        <p className="text-sm opacity-80">{v.kind === 'ready' ? `${count} of ${target} students want it` : 'Votes open soon'}</p></div>
    </div>
    {v.kind === 'ready' && <div className="mt-4" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={target} aria-label={`${count} of ${target} votes`}>
      <div className="h-2.5 rounded-full bg-ink/10 dark:bg-parchment/15 overflow-hidden"><div className="h-full bg-brass transition-[width] duration-700" style={{ width: `${pct(count, target)}%` }} /></div>
      <p className="mt-2 text-sm font-semibold">{count}/{target}</p>
    </div>}
    <p className="mt-3 text-sm opacity-85">
      {done ? 'Target reached. We will start preparing the next exam. Nothing goes live until it is checked.'
        : v.kind === 'ready' ? `${remaining(count, target)} more votes and we start preparing the next exam.`
        : v.kind === 'down' ? 'The vote counter is not reachable right now. Please try again later.'
        : v.kind === 'loading' ? 'Loading the count…'
        : 'The counter is not switched on yet, so no number is shown. When it opens, the count starts at a real 0.'}
    </p>
    {v.kind === 'ready' && !done && <div className="mt-4 flex flex-wrap items-center gap-3">
      <button className="btn-solid disabled:opacity-70 disabled:cursor-default" onClick={vote} disabled={voted}>{voted ? <><Check size={16} aria-hidden />Vote counted</> : 'I want the next exam'}</button>
    </div>}
    <p className="sr-only" role="status" aria-live="polite">{msg}</p>
    {msg && <p className="mt-2 text-sm font-semibold" aria-hidden>{msg}</p>}
    <p className="mt-3 text-xs opacity-70">One tap, no sign-up. We keep only a number, plus a scrambled network fingerprint that is deleted after 24 hours to stop repeat votes. <a href="#/privacy" className="underline">Privacy notice</a></p>
  </section>
}
