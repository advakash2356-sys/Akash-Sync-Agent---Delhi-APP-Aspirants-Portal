import { useRef, useState, useCallback, useEffect } from 'react'
import { ArrowDown, Flame, Snowflake, Layers } from 'lucide-react'
import { buildFeed, type Card } from '../lib/deck'
import { useProgress } from '../lib/store'
import { dueIds } from '../lib/srs'
import { liveStreak, levelFromXP, xpForLevel } from '../lib/game'
import { CardView } from './CardView'
import { ThemePicker } from './ThemePicker'
import { Disclaimer, Credit, Privacy } from './ui'
import { stopSpeech } from '../lib/speech'

const WINDOW = 3
export function Hud() {
  const { p } = useProgress()
  const lvl = levelFromXP(p.xp), lo = xpForLevel(lvl), hi = xpForLevel(lvl + 1)
  const due = dueIds(p.srs).length
  return <div className="flex items-center gap-2 text-sm">
    <span className="glass rounded-full px-3 max-[359px]:px-2 py-1.5 flex items-center gap-1.5 font-semibold" title="Daily streak"><Flame size={15} className="text-brass" aria-hidden />{liveStreak(p.streak)}<span className="sr-only">day streak</span>{p.streak.freezes > 0 && <Snowflake size={13} className="text-sky-400" aria-label="1 streak freeze ready" />}</span>
    <span className="glass rounded-full px-3 max-[359px]:px-2 py-1.5 flex items-center gap-2 font-semibold whitespace-nowrap" title={`${p.xp} XP`}>Lv {lvl}<span className="w-14 max-[420px]:hidden h-1.5 rounded-full bg-ink/15 dark:bg-parchment/15 overflow-hidden" aria-hidden><span className="block h-full bg-brass" style={{ width: `${((p.xp - lo) / (hi - lo)) * 100}%` }} /></span></span>
    {due > 0 && <a href="#/today" className="glass rounded-full px-3 max-[359px]:px-2 py-1.5 flex items-center gap-1.5 font-semibold"><Layers size={14} className="text-brass" aria-hidden />{due} due</a>}
  </div>
}

export default function Feed() {
  const { p } = useProgress()
  // Deck is built once per visit from the schedule, then extended as the learner scrolls.
  const [deck, setDeck] = useState<(Card & { key: string })[]>(() => buildFeed(p.srs).map(c => ({ ...c, key: c.id })))
  const [cur, setCur] = useState(0) // section in view: only cards within WINDOW of it are mounted (the rest are empty, equal-height snap slots)
  const box = useRef<HTMLDivElement>(null)
  const snap = useRef(0)
  const next = useCallback((i: number) => { stopSpeech(); const b = box.current; const el = b?.children[i + 1] as HTMLElement | undefined; if (el && b) b.scrollTo({ top: b.scrollTop + el.getBoundingClientRect().top - b.getBoundingClientRect().top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [])
  const onScroll = () => {
    const el = box.current; if (!el) return
    const i = Math.round(el.scrollTop / Math.max(1, el.clientHeight))
    if (i !== snap.current) { snap.current = i; setCur(i); stopSpeech() }
    if (el.scrollTop + el.clientHeight * 3 > el.scrollHeight) setDeck(d => d.length > 400 ? d : [...d, ...buildFeed(p.srs, Date.now(), Date.now()).map(c => ({ ...c, key: `${c.id}-${d.length}` }))])
  }
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.key === 'j' || e.key === 'PageDown') && box.current) { box.current.scrollBy({ top: box.current.clientHeight }); e.preventDefault() } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  const [isNew] = useState(p.answered === 0)
  return <div className="h-full flex flex-col">
    {/* HUD sits above the feed, not over it, so it never covers card text when a long card scrolls. */}
    <div className="shrink-0 flex justify-center px-3 pt-3 pb-1"><Hud /></div>
    <div ref={box} className="feed flex-1 min-h-0" onScroll={onScroll}>
      {isNew && <section className="snap relative overflow-x-hidden overflow-y-auto bg-ink text-parchment grain flex items-end">
        <picture><source srcSet="/hero.webp" type="image/webp" /><img src="/hero.jpg" alt="" fetchPriority="high" className="kenburns absolute inset-0 w-full h-full object-cover object-[70%_center] opacity-70" /></picture>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
        <div className="relative w-full max-w-xl mx-auto px-6 pb-10 pt-16">
          <p className="label text-brass rise">LawSaab Arc · UPSC Delhi APP · 9 Jan 2027</p>
          <h1 className="font-display text-[12vw] sm:text-7xl leading-[.9] mt-3 rise">Law reels<br /><em className="text-brass font-light">that stick.</em></h1>
          <p className="mt-4 text-parchment/85 rise">Level up for the Delhi APP exam. Swipe through 10-second cards on BNS, BNSS, BSA and the special Acts. Answer before you see it. Missed cards come back on a schedule until you remember them. No sign-up, and your progress stays on this device.</p>
          <div className="mt-5"><p className="label text-parchment/70 mb-2">Pick a look (optional, change it any time in You)</p><ThemePicker compact /></div>
          <button className="btn-solid mt-5 w-full sm:w-auto" onClick={() => next(0)}>Start the first card <ArrowDown size={18} aria-hidden /></button>
          <Privacy className="mt-5 text-parchment/85" /><Disclaimer className="mt-2 !text-parchment/70" /><p className="text-xs mt-2 text-parchment/70"><Credit /></p>
        </div>
      </section>}
      {deck.map((c, i) => <section key={c.key} className="snap flex flex-col items-center px-4 pt-3 pb-6 overflow-y-auto">
        {Math.abs(i + (isNew ? 1 : 0) - cur) <= WINDOW && <CardView card={c} listenId={c.key} onNext={() => next(i + (isNew ? 1 : 0))} />}
      </section>)}
    </div>
  </div>
}
