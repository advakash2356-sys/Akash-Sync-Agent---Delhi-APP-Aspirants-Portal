import { useEffect, useState } from 'react'
import { THRESHOLDS, actName, actSource } from '../content'
import { useProgress } from '../lib/store'
import { interleave } from '../lib/srs'
import { haptic, tone, confetti } from '../lib/fx'
import { celebrate } from '../components/Celebrate'
import { Src } from '../components/ui'
import { ListenButton } from '../components/ListenButton'
import { stopSpeech } from '../lib/speech'
import { GameFrame, Result } from './common'

const PAIRS = 5
const makeSet = (srs: ReturnType<typeof useProgress>['p']['srs']) => {
  const ranked = [...THRESHOLDS].sort((a, b) => (srs[a.id]?.due ?? 0) - (srs[b.id]?.due ?? 0) || Math.random() - 0.5)
  const pick = interleave(ranked, t => t.act).filter((t, i, a) => a.findIndex(x => x.metric === t.metric) === i).slice(0, PAIRS)
  return { left: pick, right: [...pick].sort(() => Math.random() - 0.5) }
}
export default function MatchUp() {
  const { p, answer, update } = useProgress()
  const [set, setSet] = useState(() => makeSet(p.srs))
  const [sel, setSel] = useState<string | null>(null)
  const [selR, setSelR] = useState<string | null>(null) // right card picked before a left card
  const [done, setDone] = useState<string[]>([])
  const [missed, setMissed] = useState<string[]>([])
  const [bad, setBad] = useState<string | null>(null)
  const [t0] = useState(() => Date.now()); const [secs, setSecs] = useState(0); const [start, setStart] = useState(t0)
  const finished = done.length === PAIRS
  useEffect(() => { if (finished) return; const i = setInterval(() => setSecs(Math.round((Date.now() - start) / 1000)), 500); return () => clearInterval(i) }, [finished, start])
  const pair = (l: string, id: string) => {
    setSelR(null)
    if (l === id) {
      setDone(d => [...d, id]); setSel(null)
      const t = set.left.find(x => x.id === id)!; const r = answer(id, t.act, !missed.includes(id), { noCombo: true }); celebrate(r)
      haptic(20, p.settings.haptics); tone('right', p.settings.sound)
      if (done.length + 1 === PAIRS) {
        const perfect = missed.length === 0; const time = Math.round((Date.now() - start) / 1000)
        update(o => ({ ...o, perfectMatch: o.perfectMatch + (perfect ? 1 : 0), best: { ...o.best, match: Math.min(o.best.match ?? 999, time) } }))
        if (perfect) confetti(90)
      }
    } else { setMissed(m => m.includes(l) ? m : [...m, l]); setBad(id); haptic([50, 30, 50], p.settings.haptics); tone('wrong', p.settings.sound); setTimeout(() => setBad(null), 400) }
  }
  const tapLeft = (id: string) => { if (done.includes(id)) return; if (selR) { pair(id, selR); setSel(null) } else setSel(id) }
  const tapRight = (id: string) => {
    if (done.includes(id)) return
    if (!sel) { setSelR(r => r === id ? null : id); return } // allow right-then-left pairing
    pair(sel, id)
  }
  const again = () => { stopSpeech(); setSet(makeSet(p.srs)); setDone([]); setMissed([]); setSel(null); setSelR(null); setStart(Date.now()); setSecs(0) }
  return <GameFrame title="Match-Up" sub="Pair each section with its number or limit. Misses come back sooner." right={<span className="tabular-nums font-semibold">{secs}s</span>}>
    {finished ? <Result big={`${secs}s`} line={missed.length ? `${missed.length} miss${missed.length > 1 ? 'es' : ''}. Those pairs are scheduled for review tomorrow.` : 'Perfect board. No misses.'}>
      <button className="btn-solid" onClick={again}>New board</button><a className="btn-ghost" href="#/games">All games</a></Result>
      : <div className="grid grid-cols-2 gap-3">
        <div className="space-y-3">{set.left.map(t => <button key={t.id} disabled={done.includes(t.id)} onClick={() => tapLeft(t.id)} aria-pressed={sel === t.id} className={`opt min-h-20 flex-col !gap-1 ${done.includes(t.id) ? 'opt-right opacity-60' : sel === t.id ? '!border-brass ring-2 ring-brass/50' : ''}`}><span className="label text-brass-deep dark:text-brass !text-[10px]">{actName(t.act)}</span><span className="font-semibold text-sm">{t.section}</span></button>)}</div>
        <div className="space-y-3">{set.right.map(t => <button key={t.id} disabled={done.includes(t.id)} onClick={() => tapRight(t.id)} aria-pressed={selR === t.id} className={`opt min-h-20 items-center justify-center text-center font-display text-lg ${done.includes(t.id) ? 'opt-right opacity-60' : selR === t.id ? '!border-brass ring-2 ring-brass/50' : ''} ${bad === t.id ? 'shake opt-wrong' : ''}`}>{t.metric}</button>)}</div>
      </div>}
    {done.length > 0 && <ul className="mt-5 space-y-2 text-sm">{done.map(id => { const t = THRESHOLDS.find(x => x.id === id)!; return <li key={id} className="card-surface p-3 rise flex gap-2 items-start"><div className="flex-1"><strong>{t.section} · {t.metric}.</strong> {t.rule}</div><ListenButton compact id={`match-${id}`} text={`${t.section}. ${t.metric}. ${t.rule}. ${t.trap}`} /></li> })}<li className="text-xs opacity-75">Check each section on India Code: {[...new Set(done.map(id => THRESHOLDS.find(x => x.id === id)!.act))].map((a, i) => <span key={a}>{i > 0 && ', '}<Src href={actSource(a)}>{actName(a)}</Src></span>)}</li></ul>}
  </GameFrame>
}
