import { useEffect, useMemo, useRef, useState } from 'react'
import { Timer } from 'lucide-react'
import { useProgress } from '../lib/store'
import { haptic, tone } from '../lib/fx'
import { celebrate } from '../components/Celebrate'
import { actName } from '../content'
import { GameFrame, Result, weakFirst } from './common'
import { ListenButton } from '../components/ListenButton'
import { readOptions, stopSpeech } from '../lib/speech'

const SECONDS = 60
export default function SpeedRecall() {
  const { p, answer, update } = useProgress()
  const [run, setRun] = useState(0)
  const cards = useMemo(() => weakFirst(p.srs), [run]) // eslint-disable-line
  const [state, setState] = useState<'ready' | 'play' | 'over'>('ready')
  const [i, setI] = useState(0); const [left, setLeft] = useState(SECONDS); const [score, setScore] = useState(0); const [flash, setFlash] = useState<null | { ok: boolean; text: string }>(null)
  const ends = useRef(0); const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined); const fb = useRef<HTMLDivElement>(null)
  useEffect(() => { if (state !== 'play') return; const t = setInterval(() => { const l = Math.max(0, Math.ceil((ends.current - Date.now()) / 1000)); setLeft(l); if (l === 0) setState('over') }, 200); return () => clearInterval(t) }, [state])
  useEffect(() => { if (state === 'over') update(o => ({ ...o, best: { ...o.best, speed: Math.max(o.best.speed ?? 0, score) } })) }, [state]) // eslint-disable-line
  const start = () => { clearTimeout(flashTimer.current); stopSpeech(); setRun(r => r + 1); setI(0); setScore(0); setFlash(null); ends.current = Date.now() + SECONDS * 1000; setLeft(SECONDS); setState('play') }
  const c = cards[i % cards.length]
  useEffect(() => { if (flash) fb.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, [flash])
  const advance = () => { clearTimeout(flashTimer.current); setFlash(null); setI(n => n + 1) }
  const pick = (k: number) => {
    if (flash || state !== 'play') return
    const ok = k === c.answer; const r = answer(c.id, c.act, ok, { lucky: c.lucky }); celebrate(r, c.lucky)
    haptic(ok ? 15 : [50, 30, 50], p.settings.haptics); tone(ok ? 'right' : 'wrong', p.settings.sound)
    if (ok) setScore(s => s + 1)
    setFlash({ ok, text: ok ? c.explain : `Answer: ${c.options![c.answer!]}. ${c.explain}` })
    if (ok) flashTimer.current = setTimeout(advance, 1200) // right: short auto-advance, a tap skips; wrong: wait for Next
  }
  return <GameFrame title="Speed Recall" sub="60 seconds. Weakest Acts first, mixed across the syllabus." right={<span className="flex items-center gap-1 tabular-nums font-semibold"><Timer size={16} aria-hidden />{left}s</span>}>
    {state === 'ready' && <Result big="60s" line={`Answer as many as you can. Your best: ${p.best.speed ?? 0}. Every answer is scheduled for review.`}><button className="btn-solid" onClick={start}>Start</button></Result>}
    {state === 'over' && <Result big={String(score)} line={`correct in 60 seconds · best ${Math.max(p.best.speed ?? 0, score)}`}><button className="btn-solid" onClick={start}>Play again</button><a className="btn-ghost" href="#/today">See due cards</a></Result>}
    {state === 'play' && c && <div className="card-surface p-5 sm:p-6">
      <div className="h-1.5 rounded-full bg-ink/10 dark:bg-parchment/10 overflow-hidden"><div className="h-full bg-brass transition-all" style={{ width: `${(left / SECONDS) * 100}%` }} /></div>
      <div className="mt-4 flex items-center gap-2"><p className="label text-brass-deep dark:text-brass flex-1">{actName(c.act)} · {score} correct · combo {p.combo}</p>
        <ListenButton compact id={`speed-${c.id}-${i}`} text={flash ? `${c.prompt}. ${flash.text}` : `${c.prompt}. ${readOptions(c.options ?? [])}`} label="Listen to the prompt" /></div>
      <h2 className="text-lg sm:text-xl font-medium mt-2 leading-snug">{c.prompt}</h2>
      <div className="mt-4 grid gap-2">{c.options!.map((o, k) => <button key={k} disabled={!!flash} onClick={() => pick(k)} className={`opt ${flash ? (k === c.answer ? 'opt-right' : 'opacity-60') : ''}`}><span className="font-bold text-brass-deep dark:text-brass">{'ABCD'[k]}</span>{o}</button>)}</div>
      {flash && <div ref={fb}><p role="status" onClick={advance} className={`mt-3 text-sm rise ${flash.ok ? 'text-win' : 'text-miss'}`}>{flash.ok ? 'Correct. ' : 'Not quite. '}<span className="text-ink dark:text-parchment opacity-85">{flash.text}</span></p>{!flash.ok && <button className="btn-solid text-sm min-h-10 px-5 mt-3" onClick={advance}>Next</button>}</div>}
    </div>}
  </GameFrame>
}
