import { lazy, Suspense } from 'react'
import { Lock, CheckCircle2, ChevronDown } from 'lucide-react'
import { EXAMS } from '../exams'
import { ISSUES } from '../site'
import { Src } from './ui'
import { UnlockBar } from './UnlockBar'

const PackImporter = lazy(() => import('./PackImporter'))
// Owner-only tool, hidden from students. Set VITE_OWNER_TOOLS=on in a private build to use it.
const OWNER_TOOLS = import.meta.env.VITE_OWNER_TOOLS === 'on'

export default function ExamsPage() {
  return <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
    <header><p className="label text-brass-deep dark:text-brass">Upcoming exams</p><h1 className="font-display text-4xl sm:text-5xl">Pick your exam</h1>
      <p className="mt-2 opacity-80">Delhi APP is open now. The next one opens after students ask for it and an official notification is out.</p></header>
    <ul className="space-y-3" aria-label="Exams">
      {EXAMS.map(e => e.status === 'active'
        ? <li key={e.id} className="card-surface p-5 flex items-center gap-4 !border-brass/60">
            <CheckCircle2 size={22} className="shrink-0 text-brass-deep dark:text-brass" aria-hidden />
            <div className="min-w-0 flex-1"><p className="font-display text-2xl">{e.name} <span className="label !text-[10px] align-middle text-brass-deep dark:text-brass">Active</span></p>
              <p className="text-sm opacity-80">{e.line}{e.src && <> · <Src href={e.src.url}>{e.src.label}</Src></>}</p></div>
            <a href="#/" className="btn-solid text-sm shrink-0">Study</a></li>
        : <li key={e.id} className="card-surface p-5 flex items-center gap-4 opacity-80" aria-disabled="true">
            <Lock size={20} className="shrink-0" aria-hidden />
            <div className="min-w-0 flex-1"><p className="font-display text-2xl">{e.name} <span className="label !text-[10px] align-middle">Coming soon</span></p><p className="text-sm opacity-80">{e.line}</p></div></li>)}
    </ul>
    <UnlockBar />
    <p className="text-sm opacity-80">Want a particular exam? <a className="underline" href={ISSUES} target="_blank" rel="noopener noreferrer">Tell us on GitHub</a>. No account on this app needed.</p>
    {OWNER_TOOLS && <details className="card-surface p-5 group">
      <summary className="cursor-pointer font-semibold flex items-center justify-between gap-3 min-h-11">For the app owner: check a researched exam pack<ChevronDown size={18} className="group-open:rotate-180 transition" aria-hidden /></summary>
      <div className="mt-3"><Suspense fallback={<p role="status" className="opacity-70">Loading…</p>}><PackImporter /></Suspense></div>
    </details>}
  </div>
}
