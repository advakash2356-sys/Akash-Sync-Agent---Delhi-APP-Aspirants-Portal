import { useMemo, useState } from 'react'
import { Flame, Snowflake, Gift, Layers, Share2, CalendarClock, Award } from 'lucide-react'
import { useProgress, DAILY_GOAL } from '../lib/store'
import { dueIds, mastered } from '../lib/srs'
import { liveStreak, levelFromXP, xpForLevel, BADGES, dayKey } from '../lib/game'
import { allCards } from '../lib/deck'
import { ACTS, EXAM, QUESTIONS } from '../content'
import { shareCard } from '../lib/share'
import { CardView } from './CardView'
import { Ring, Src } from './ui'
import { emit } from './Celebrate'

function weekDays() { const d = new Date(); const dow = (d.getDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() - dow + i); return dayKey(x.getTime()) }) }

function Review({ ids, onDone }: { ids: string[]; onDone: () => void }) {
  const cards = useMemo(() => { const all = allCards(); return ids.map(id => all.find(c => c.id === id)).filter(Boolean) as ReturnType<typeof allCards> }, [ids])
  const [i, setI] = useState(0)
  if (i >= cards.length) return <div className="card-surface p-6 text-center rise"><p className="font-display text-3xl">Queue cleared.</p><p className="mt-2 opacity-80">These cards will come back when they are due again.</p><button className="btn-solid mt-4" onClick={onDone}>Back to today</button></div>
  return <div><p className="label mb-3 opacity-75">Review {i + 1} of {cards.length}</p><CardView key={cards[i].id} card={cards[i]} onNext={() => setI(i + 1)} /></div>
}

export default function Today() {
  const { p } = useProgress()
  const [reviewing, setReviewing] = useState<string[] | null>(null)
  const due = dueIds(p.srs); const lvl = levelFromXP(p.xp); const streak = liveStreak(p.streak)
  const week = weekDays(); const weekCount = week.reduce((s, d) => s + (p.week[d] ?? 0), 0)
  const todayCount = p.daily.day === dayKey() ? p.daily.count : 0
  const [now] = useState(() => Date.now())
  const days = Math.max(0, Math.ceil((Date.parse(EXAM.dateISO) - now) / 86400000))
  const byAct = ACTS.map(a => { const ids = allCards().filter(c => c.act === a.id).map(c => c.id); let r = 0, n = 0; ids.forEach(id => { const c = p.srs[id]; if (c) { r += c.right; n += c.right + c.wrong } }); return { a, n, pct: n ? Math.round((r / n) * 100) : null, total: ids.length } }).filter(x => x.total > 0)
  if (reviewing) return <div className="max-w-xl mx-auto px-4 py-6"><Review ids={reviewing} onDone={() => setReviewing(null)} /></div>
  return <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="label text-brass-deep dark:text-brass">Today</p><h1 className="font-display text-4xl sm:text-5xl">Your daily brief</h1></div>
      <div className="flex gap-2"><a className="btn-ghost text-sm" href="#/progress">My progress</a><button className="btn-ghost text-sm" onClick={() => shareCard({ streak, level: lvl, xp: p.xp, mastered: mastered(p.srs), best: p.bestCombo }).catch(() => emit({ type: 'toast', text: 'Could not make the image on this device.' }))}><Share2 size={16} aria-hidden />Share</button></div></header>
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <div className="card-surface p-5 flex items-center gap-4"><Flame className="text-brass" size={36} aria-hidden /><div><p className="font-display text-4xl leading-none">{streak}</p><p className="text-sm opacity-80">day streak · best {p.streak.best}</p><p className="text-xs mt-1 flex items-center gap-1 opacity-80"><Snowflake size={12} className="text-sky-400" aria-hidden />{p.streak.freezes ? '1 freeze ready (covers one missed day)' : 'Freeze returns at your next 7-day mark'}</p></div></div>
      <div className="card-surface p-5 flex items-center gap-4"><Ring value={todayCount} max={DAILY_GOAL} size={72}><span className="font-bold">{Math.min(todayCount, DAILY_GOAL)}/{DAILY_GOAL}</span></Ring><div><p className="font-semibold">Daily goal</p><p className="text-sm opacity-80 flex items-center gap-1"><Gift size={14} className="text-brass" aria-hidden />{p.daily.day === dayKey() && p.daily.chest ? 'Chest opened today' : todayCount >= DAILY_GOAL ? 'Your chest is waiting' : `${DAILY_GOAL - todayCount} more for today's chest`}</p>{todayCount >= DAILY_GOAL && !(p.daily.day === dayKey() && p.daily.chest) && <button className="btn-solid text-sm min-h-9 mt-2" onClick={() => emit({ type: 'chest' })}>Open chest</button>}</div></div>
      <div className="card-surface p-5 flex items-center gap-4"><Ring value={weekCount} max={DAILY_GOAL * 7} size={72}><span className="text-xs font-bold">{weekCount}/{DAILY_GOAL * 7}</span></Ring><div><p className="font-semibold">This week</p><div className="flex gap-1 mt-2" aria-label="Days studied this week">{week.map(d => <span key={d} title={d} className={`w-3.5 h-3.5 rounded-full ${p.week[d] ? 'bg-brass' : 'bg-ink/15 dark:bg-parchment/15'}`} />)}</div></div></div>
    </div>
    <div className="card-surface p-5 sm:p-6 flex flex-wrap items-center gap-4">
      <Layers className="text-brass" size={30} aria-hidden /><div className="flex-1 min-w-48"><p className="font-display text-2xl">{due.length ? `${due.length} card${due.length === 1 ? '' : 's'} due for review` : 'Nothing due right now'}</p><p className="text-sm opacity-80">{due.length ? 'Missed cards return tomorrow; cards you know return after 3, 7, 16, then 35 days.' : 'Swipe the feed for new cards. Anything you answer gets scheduled for review.'}</p></div>
      {due.length ? <button className="btn-solid" onClick={() => setReviewing(due.slice(0, 20))}>Review {Math.min(20, due.length)} now</button> : <a className="btn-solid" href="#/">Open the feed</a>}
    </div>
    <div className="grid lg:grid-cols-[1.3fr_1fr] gap-4">
      <div className="card-surface p-5 sm:p-6"><p className="label text-brass-deep dark:text-brass">Accuracy by Act</p>
        <ul className="mt-4 space-y-2.5">{byAct.map(({ a, n, pct, total }) => <li key={a.id} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm"><span className="truncate" title={a.full}>{a.short}</span><span className="h-2.5 rounded-full bg-ink/10 dark:bg-parchment/10 overflow-hidden"><span className={`block h-full ${pct === null ? '' : pct >= 70 ? 'bg-win' : pct >= 40 ? 'bg-brass' : 'bg-miss'}`} style={{ width: `${pct ?? 0}%` }} /></span><span className="text-right tabular-nums opacity-80">{pct === null ? `${total} new` : `${pct}%`}</span>{n > 0 && <span className="sr-only">{n} answers</span>}</li>)}</ul></div>
      <div className="card-surface p-5 sm:p-6"><p className="label text-brass-deep dark:text-brass flex items-center gap-2"><CalendarClock size={14} aria-hidden />Exam</p>
        <p className="font-display text-5xl mt-2">{days}</p><p className="text-sm opacity-80">days to the Recruitment Test on 9 Jan 2027, 2:00–4:00 PM</p>
        <p className="text-xs mt-2 opacity-75">Source: <Src href={EXAM.facts[0].u}>UPSC Addendum Notice (28 Oct 2026)</Src>. Check your e-admit card for the final details.</p>
        <p className="text-xs mt-3 opacity-75">Level {lvl} · {p.xp.toLocaleString('en-IN')} XP · next level at {xpForLevel(lvl + 1).toLocaleString('en-IN')} · {p.answered} answered · {QUESTIONS.length + 0} MCQs in the bank</p></div>
    </div>
    <div className="card-surface p-5 sm:p-6"><p className="label text-brass-deep dark:text-brass flex items-center gap-2"><Award size={14} aria-hidden />Badges · {p.badges.length}/{BADGES.length}</p>
      <ul className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">{BADGES.map(b => { const has = p.badges.includes(b.id); return <li key={b.id} className={`rounded-2xl border p-3 text-center ${has ? 'border-brass bg-brass/10' : 'border-ink/10 dark:border-parchment/10 opacity-55'}`}><Award className={`mx-auto ${has ? 'text-brass' : ''}`} size={22} aria-hidden /><p className="text-sm font-semibold mt-1">{b.name}</p><p className="text-[11px] opacity-75">{b.desc}</p><span className="sr-only">{has ? 'earned' : 'not yet earned'}</span></li> })}</ul></div>
  </div>
}
