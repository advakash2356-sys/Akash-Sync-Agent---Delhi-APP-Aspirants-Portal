import { useEffect, useMemo, useState } from 'react'
import { QUESTIONS, actName, UPSC_ADDENDUM } from '../content'
import { useProgress } from '../lib/store'
import { interleave } from '../lib/srs'
import { Src } from '../components/ui'
import { ListenButton } from '../components/ListenButton'
import { readOptions, stopSpeech } from '../lib/speech'
import { GameFrame, Result } from './common'

export default function Mock() {
  const { answer } = useProgress()
  const [n, setN] = useState<number | null>(null)
  const qs = useMemo(() => n ? interleave([...QUESTIONS].sort(() => Math.random() - 0.5), q => q.act).slice(0, n) : [], [n])
  const [ans, setAns] = useState<Record<string, number>>({}); const [end, setEnd] = useState(0); const [left, setLeft] = useState(0); const [done, setDone] = useState(false)
  useEffect(() => { if (!n || done) return; const t = setInterval(() => { const l = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(l); if (l === 0) submit() }, 500); return () => clearInterval(t) }) // eslint-disable-line
  const begin = (k: number) => { setN(k); setAns({}); setDone(false); setEnd(Date.now() + k * 60000); setLeft(k * 60) }
  function submit() { if (done) return; stopSpeech(); setDone(true); qs.forEach(q => { if (ans[q.id] !== undefined) answer(q.id, q.act, ans[q.id] === q.answer, { noCombo: true }) }) }
  const right = qs.filter(q => ans[q.id] === q.answer).length, wrong = qs.filter(q => ans[q.id] !== undefined && ans[q.id] !== q.answer).length
  const net = right - wrong / 3
  if (!n) return <GameFrame title="Mock Paper" sub="Timed, with UPSC's one-third deduction for wrong answers. Blanks cost nothing.">
    <Result big="Mock" line="Practice pacing is 1 minute per question. The real test is 2 hours, objective multiple choice, English only." />
    <p className="text-xs mt-2 opacity-75 text-center">Scheme: <Src href={UPSC_ADDENDUM}>UPSC Addendum Notice</Src>. Questions are original practice items, not past papers.</p>
    <div className="mt-4 flex flex-wrap gap-2 justify-center">{[10, 20, QUESTIONS.length].map(k => <button key={k} className="btn-solid" onClick={() => begin(k)}>{k === QUESTIONS.length ? `All ${k}` : k} questions</button>)}</div>
  </GameFrame>
  return <GameFrame title="Mock Paper" sub={done ? 'Marked' : `${Object.keys(ans).length}/${qs.length} answered`} right={!done && <span className="tabular-nums font-semibold">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}>
    {done && <Result big={`${net.toFixed(2)} / ${qs.length}`} line={`${right} right · ${wrong} wrong (−${(wrong / 3).toFixed(2)}) · ${qs.length - right - wrong} blank`}><button className="btn-solid" onClick={() => setN(null)}>New paper</button></Result>}
    <ol className="space-y-4 mt-4">{qs.map((q, k) => <li key={q.id} className="card-surface p-5">
      <div className="flex items-center gap-2"><p className="label text-brass-deep dark:text-brass flex-1">Q{k + 1} · {actName(q.act)}</p>
        <ListenButton compact id={`mock-${q.id}`} text={done ? `${q.q}. ${readOptions(q.options)}. ${q.explain}. Reference: ${q.ref}` : `${q.q}. ${readOptions(q.options)}`} /></div>
      <p className="mt-2 font-medium">{q.q}</p>
      <div className="mt-3 grid gap-2" role="radiogroup" aria-label={`Question ${k + 1}`}>{q.options.map((o, i) => { const st = done ? (i === q.answer ? 'opt-right' : ans[q.id] === i ? 'opt-wrong' : 'opacity-60') : ans[q.id] === i ? '!border-brass ring-2 ring-brass/40' : ''
        return <button key={i} role="radio" aria-checked={ans[q.id] === i} disabled={done} onClick={() => setAns(a => a[q.id] === i ? (({ [q.id]: _, ...r }) => r)(a) : { ...a, [q.id]: i })} className={`opt ${st}`}><span className="font-bold text-brass-deep dark:text-brass">{'ABCD'[i]}</span>{o}</button> })}</div>
      {done && <p className="text-sm mt-3 opacity-85">{q.explain} <span className="opacity-70">Ref: {q.ref}</span></p>}
    </li>)}</ol>
    {!done && <button className="btn-solid w-full mt-5 sticky bottom-20 md:bottom-4" onClick={submit}>Submit paper</button>}
  </GameFrame>
}
