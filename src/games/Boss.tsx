import { useMemo, useState } from 'react'
import { Swords } from 'lucide-react'
import { useProgress } from '../lib/store'
import { dayKey } from '../lib/game'
import { confetti } from '../lib/fx'
import { emit } from '../components/Celebrate'
import { CardView } from '../components/CardView'
import { actName } from '../content'
import { GameFrame, Result, weakFirst } from './common'
import { weakest } from '../lib/srs'
import { allCards } from '../lib/deck'

const N = 10, PASS = 0.6
export default function Boss() {
  const { p, update, bonus } = useProgress()
  const today = dayKey()
  const weak = useMemo(() => weakest(p.srs, allCards().map(c => ({ id: c.id, group: c.act }))).slice(0, 3), []) // eslint-disable-line
  const cards = useMemo(() => weakFirst(p.srs, ['mcq', 'threshold', 'map']).filter(c => weak.includes(c.act)).concat(weakFirst(p.srs)).filter((c, i, a) => a.findIndex(x => x.id === c.id) === i).slice(0, N), []) // eslint-disable-line
  const [i, setI] = useState(-1); const [marks, setMarks] = useState(0); const [right, setRight] = useState(0)
  const beatenToday = p.bossDay === today
  const [last, setLast] = useState<boolean | null>(null)
  const onResult = (ok: boolean) => { setLast(ok); setRight(x => x + (ok ? 1 : 0)); setMarks(m => m + (ok ? 1 : -1 / 3)) }
  const next = () => {
    if (last === null) return
    setLast(null)
    if (i + 1 === N) {
      const net = marks
      if (net / N >= PASS && !beatenToday) { update(o => ({ ...o, bossWins: o.bossWins + 1, bossDay: today })); const l = bonus(50); confetti(160); emit({ type: 'toast', text: 'Boss defeated: +50 XP' }); if (l) emit({ type: 'level', level: l }) }
    }
    setI(i + 1)
  }
  if (i === -1) return <GameFrame title="Daily Boss" sub="10 questions from your weakest Acts, marked like UPSC: +1 right, −⅓ wrong.">
    <Result big={beatenToday ? 'Beaten' : 'Today’s boss'} line={`Weak spots: ${weak.map(actName).join(', ')}. Net ${Math.round(PASS * 100)}% or more wins${beatenToday ? '. You already won today; replay for practice.' : ' a +50 XP bonus and the Boss badge.'}`}>
      <button className="btn-solid" onClick={() => setI(0)}><Swords size={18} aria-hidden />Fight</button></Result></GameFrame>
  if (i >= N) { const pct = Math.round((marks / N) * 100); return <GameFrame title="Daily Boss" sub="Result">
    <Result big={`${marks.toFixed(2)} / ${N}`} line={`${right} right, ${N - right} wrong · net ${pct}% · ${pct >= PASS * 100 ? 'Boss defeated.' : 'Not this time. Your misses are in tomorrow’s review queue.'}`}><a className="btn-solid" href="#/today">Review queue</a><a className="btn-ghost" href="#/games">All games</a></Result></GameFrame> }
  return <GameFrame title="Daily Boss" sub={`Question ${i + 1} of ${N} · net marks ${marks.toFixed(2)}`}>
    <div className="h-2 rounded-full bg-miss/20 overflow-hidden mb-4" aria-label="Boss health"><div className="h-full bg-miss transition-all" style={{ width: `${100 - (right / N) * 100}%` }} /></div>
    <CardView key={cards[i].id} card={cards[i]} onNext={next} onResult={onResult} compact />
  </GameFrame>
}
