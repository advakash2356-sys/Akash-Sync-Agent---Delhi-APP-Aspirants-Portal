import { lazy, Suspense, useEffect, useState } from 'react'
import { Play, CalendarCheck, Gamepad2, BookOpen, UserRound, Coffee } from 'lucide-react'
import { ProgressProvider, useProgress } from './lib/store'
import { CelebrationLayer } from './components/Celebrate'
import { Modal, Brand, Privacy as PrivacyNote } from './components/ui'
import { Hud } from './components/Feed'
import { noteStudied } from './lib/pwa'
import Feed from './components/Feed'

const Today = lazy(() => import('./components/Today'))
const Games = lazy(() => import('./components/Games'))
const Syllabus = lazy(() => import('./components/Syllabus'))
const You = lazy(() => import('./components/You'))
const Progress = lazy(() => import('./components/Progress'))
const Privacy = lazy(() => import('./components/PrivacyPage'))
const Exams = lazy(() => import('./components/ExamsPage'))
const Credits = lazy(() => import('./components/CreditsPage'))
const MatchUp = lazy(() => import('./games/MatchUp'))
const SpeedRecall = lazy(() => import('./games/SpeedRecall'))
const SpotWrong = lazy(() => import('./games/SpotWrong'))
const Boss = lazy(() => import('./games/Boss'))
const Mock = lazy(() => import('./games/Mock'))

function useRoute() { const [r, setR] = useState(location.hash.slice(1) || '/'); useEffect(() => { const f = () => { setR(location.hash.slice(1) || '/'); document.getElementById('main')?.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, []); return r }

const TABS = [['/', 'Reels', Play], ['/today', 'Today', CalendarCheck], ['/games', 'Games', Gamepad2], ['/syllabus', 'Syllabus', BookOpen], ['/you', 'You', UserRound]] as const
const PLAIN = ['/progress', '/privacy', '/exams', '/credits']
const BREAK_MS = 20 * 60 * 1000

function Shell() {
  const route = useRoute(); const { p } = useProgress()
  const [breakOpen, setBreakOpen] = useState(false)
  useEffect(() => { document.documentElement.dataset.theme = p.settings.theme; }, [p.settings.theme])
  useEffect(() => { document.documentElement.classList.toggle('dark', p.settings.dark); document.querySelector('meta[name=theme-color]')?.setAttribute('content', p.settings.dark ? '#0f0d0b' : '#fbf8f2') }, [p.settings.dark])
  useEffect(() => { if (p.streak.lastDay) noteStudied(p.streak.lastDay) }, [p.streak.lastDay])
  // Healthy-use nudge: one gentle prompt after ~20 minutes of visible use per session.
  useEffect(() => {
    let used = 0, last = Date.now(), shown = false
    const t = setInterval(() => { const now = Date.now(); if (document.visibilityState === 'visible') used += now - last; last = now; if (!shown && used >= BREAK_MS) { shown = true; setBreakOpen(true) } }, 15000)
    return () => clearInterval(t)
  }, [])
  const view = route === '/' ? <Feed /> : route === '/today' ? <Today /> : route === '/games' ? <Games /> : route === '/syllabus' ? <Syllabus /> : route === '/you' ? <You /> : route === '/progress' ? <Progress /> : route === '/privacy' ? <Privacy /> : route === '/exams' ? <Exams /> : route === '/credits' ? <Credits />
    : route === '/games/match' ? <MatchUp /> : route === '/games/speed' ? <SpeedRecall /> : route === '/games/spot' ? <SpotWrong /> : route === '/games/boss' ? <Boss /> : route === '/games/mock' ? <Mock /> : <Feed />
  const isFeed = route === '/' || (!TABS.some(t => t[0] === route) && !route.startsWith('/games') && !PLAIN.includes(route))
  const tab = route.startsWith('/games') ? '/games' : route
  return <div className="h-full flex flex-col md:flex-row">
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:m-2 btn-solid">Skip to content</a>
    <nav aria-label="Main" className="hidden md:flex flex-col gap-1 w-56 shrink-0 border-r border-ink/10 dark:border-parchment/10 p-4">
      <a href="#/" className="mb-6 mt-1"><Brand /></a>
      {TABS.map(([h, l, I]) => <a key={h} href={'#' + h} aria-current={tab === h ? 'page' : undefined} className={`flex items-center gap-3 rounded-full px-4 py-2.5 ${tab === h ? 'bg-ink text-parchment dark:bg-parchment dark:text-ink font-semibold' : 'hover:bg-ink/5 dark:hover:bg-parchment/10'}`}><I size={18} aria-hidden />{l}</a>)}
      <div className="mt-auto text-xs opacity-75 space-y-2"><p>Made by <strong>Akash Sync Agent</strong><br />Unofficial study aid</p><PrivacyNote /><p className="flex flex-wrap gap-x-3"><a href="#/exams" className="underline">Exams</a><a href="#/privacy" className="underline">Privacy notice</a><a href="#/credits" className="underline">Credits</a></p></div>
    </nav>
    <div className="flex-1 min-h-0 min-w-0 flex flex-col">
      {!isFeed && <header className="md:hidden sticky top-0 z-30 glass !border-x-0 !border-t-0 px-4 h-14 flex items-center justify-between gap-2 min-w-0"><a href="#/" className="min-w-0 shrink"><Brand /></a><div className="shrink-0"><Hud /></div></header>}
      <main id="main" className={`flex-1 min-h-0 ${isFeed ? 'overflow-hidden' : 'overflow-y-auto pb-24 md:pb-8'}`}>
        <Suspense fallback={<div className="p-10 text-center opacity-70" role="status">Loading…</div>}>{view}</Suspense>
      </main>
      <nav aria-label="Main" className="md:hidden glass !border-x-0 !border-b-0 grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {TABS.map(([h, l, I]) => <a key={h} href={'#' + h} aria-current={tab === h ? 'page' : undefined} className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] ${tab === h ? 'text-brass-deep dark:text-brass font-semibold' : 'opacity-80'}`}><I size={20} aria-hidden />{l}</a>)}
      </nav>
    </div>
    <CelebrationLayer />
    <Modal open={breakOpen} onClose={() => setBreakOpen(false)} label="Take a break">
      <Coffee className="mx-auto text-brass" size={40} aria-hidden /><p className="font-display text-3xl mt-3">Great session.</p>
      <p className="mt-2 text-sm opacity-85">About 20 minutes of practice. Memory sets in during breaks, so stand up, drink some water and come back later. Your due cards will wait for you.</p>
      <button className="btn-solid mt-5 w-full" onClick={() => setBreakOpen(false)}>Okay</button>
    </Modal>
  </div>
}
export default function App() { return <ProgressProvider><Shell /></ProgressProvider> }
