import { useMemo, useState } from 'react'
import { Check, X } from 'lucide-react'
import { MAPPINGS, THRESHOLDS, actSource, actName } from '../content'
import { useProgress } from '../lib/store'
import { interleave } from '../lib/srs'
import { haptic, tone, confetti } from '../lib/fx'
import { celebrate } from '../components/Celebrate'
import { Src } from '../components/ui'
import { ListenButton } from '../components/ListenButton'
import { stopSpeech } from '../lib/speech'
import { GameFrame, Result } from './common'

type St = { id: string; act: string; text: string; truth: boolean; fix: string; why: string }
const ROUND = 10
function build(): St[] {
  const pickOther = <T,>(a: T[], not: T) => { let x = not; while (x === not) x = a[Math.floor(Math.random() * a.length)]; return x }
  const ms: St[] = MAPPINGS.map(m => { const t = Math.random() < 0.5; const shown = t ? m.new : pickOther(MAPPINGS.filter(x => x.newStatute === m.newStatute).map(x => x.new).filter(n => n !== m.new), '' as string); return { id: m.id, act: m.act, text: `${m.title}: ${m.old} is now ${shown}.`, truth: t, fix: `${m.old} → ${m.new} (${m.newStatute})`, why: m.change } })
  const ts: St[] = THRESHOLDS.map(h => { const t = Math.random() < 0.5; const shown = t ? h.metric : pickOther(THRESHOLDS.map(x => x.metric).filter(n => n !== h.metric), '' as string); return { id: h.id, act: h.act, text: `${h.section}: ${shown}.`, truth: t, fix: `${h.section}: ${h.metric}`, why: h.rule } })
  return interleave([...ms, ...ts].sort(() => Math.random() - 0.5), s => s.act).slice(0, ROUND)
}
export default function SpotWrong() {
  const { p, answer } = useProgress()
  const [run, setRun] = useState(0)
  const items = useMemo(build, [run])
  const [i, setI] = useState(0); const [said, setSaid] = useState<boolean | null>(null); const [score, setScore] = useState(0)
  const s = items[i]
  const say = (v: boolean) => {
    if (said !== null) return
    const ok = v === s.truth; setSaid(v); if (ok) setScore(x => x + 1)
    const r = answer(s.id, s.act, ok); celebrate(r); haptic(ok ? 20 : [50, 30, 50], p.settings.haptics); tone(ok ? 'right' : 'wrong', p.settings.sound)
  }
  const next = () => { stopSpeech(); setSaid(null); setI(i + 1); if (i + 1 === ROUND && score >= 9) confetti(80) }
  if (i >= ROUND) return <GameFrame title="Spot the Wrong Provision" sub="True or false: is this the right section?"><Result big={`${score}/${ROUND}`} line="Wrong calls come back in your review queue tomorrow."><button className="btn-solid" onClick={() => { setRun(r => r + 1); setI(0); setScore(0) }}>New round</button><a className="btn-ghost" href="#/games">All games</a></Result></GameFrame>
  const ok = said !== null && said === s.truth
  return <GameFrame title="Spot the Wrong Provision" sub="True or false: is this the right section?" right={<span className="tabular-nums font-semibold">{i + 1}/{ROUND}</span>}>
    <div className={`card-surface p-6 sm:p-8 ${said === null ? '' : ok ? 'pop' : 'shake'}`}>
      <div className="flex items-center gap-2"><p className="label text-brass-deep dark:text-brass flex-1">{actName(s.act)}</p>
        <ListenButton compact id={`spot-${s.id}-${i}`} text={said === null ? s.text : `${s.text}. ${ok ? 'Good call.' : 'Not this time.'} The statement is ${s.truth ? 'right' : 'wrong'}. Correct: ${s.fix}. ${s.why}`} label="Listen to the prompt" /></div>
      <p className="font-display text-2xl sm:text-3xl mt-3 leading-snug">{s.text}</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button className={`btn-ghost min-h-14 text-lg ${said === false ? (ok ? 'opt-right' : 'opt-wrong') : ''}`} disabled={said !== null} onClick={() => say(false)}><X aria-hidden />Wrong</button>
        <button className={`btn-ghost min-h-14 text-lg ${said === true ? (ok ? 'opt-right' : 'opt-wrong') : ''}`} disabled={said !== null} onClick={() => say(true)}><Check aria-hidden />Right</button>
      </div>
      {said !== null && <div className="rise mt-5 text-sm space-y-2">
        <p className={`font-display text-xl ${ok ? 'text-win' : 'text-miss'}`}>{ok ? 'Good call.' : 'Not this time.'} The statement is {s.truth ? 'right' : 'wrong'}.</p>
        <p><strong>Correct:</strong> {s.fix}</p><p className="opacity-85">{s.why}</p>
        <p className="text-xs opacity-75"><Src href={actSource(s.act)}>Check {actName(s.act)} on India Code</Src></p>
        <button className="btn-solid w-full mt-2" onClick={next}>{i + 1 === ROUND ? 'See score' : 'Next'}</button>
      </div>}
    </div>
  </GameFrame>
}
