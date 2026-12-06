import { useEffect, useState } from 'react'
import { Check, X, Sparkles, Eye, ChevronDown, Lightbulb, AlertTriangle } from 'lucide-react'
import type { Card } from '../lib/deck'
import { actName, AI_LABEL } from '../content'
import { useProgress } from '../lib/store'
import { celebrate } from './Celebrate'
import { haptic, tone } from '../lib/fx'
import { explainDeeper, getKey } from '../lib/gemini'
import { Src } from './ui'
import { ListenButton, useSpeech } from './ListenButton'
import { readOptions } from '../lib/speech'

export function CardView({ card, onNext, onResult, compact = false, listenId }: { card: Card; onNext?: () => void; onResult?: (correct: boolean) => void; compact?: boolean; listenId?: string }) {
  const { p, answer } = useProgress()
  const { autoRead, supported, speak } = useSpeech()
  const [picked, setPicked] = useState<number | null>(null)
  const [shown, setShown] = useState(false)
  const [fx, setFx] = useState<'' | 'pop' | 'shake'>('')
  const [deep, setDeep] = useState<{ busy: boolean; text?: string; err?: string }>({ busy: false })
  const done = picked !== null
  const lid = listenId ?? card.id
  const promptText = card.options ? `${card.prompt}. ${readOptions(card.options)}` : card.prompt
  const afterText = card.kind === 'rule'
    ? [card.reveal, card.explain, card.hook && `Memory hook: ${card.hook}`, card.trap && `Watch for: ${card.trap}`].filter(Boolean).join('. ')
    : [`${picked === card.answer ? 'Correct.' : 'Not quite.'}`, card.explain, card.hook && `Memory hook: ${card.hook}`, card.trap && `Watch for: ${card.trap}`, card.ref && `Reference: ${card.ref}`].filter(Boolean).join(' ')
  useEffect(() => {
    if (!autoRead || !supported) return
    speak(done ? afterText : promptText, `${lid}-${done ? 'a' : 'q'}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lid, done, autoRead, supported])
  const grade = (correct: boolean) => {
    const r = answer(card.id, card.act, correct, { lucky: card.lucky })
    setFx(correct ? 'pop' : 'shake'); celebrate(r, card.lucky); onResult?.(correct)
    haptic(correct ? 25 : [60, 40, 60], p.settings.haptics); tone(correct ? 'right' : 'wrong', p.settings.sound)
  }
  const pick = (i: number) => { if (picked !== null) return; setPicked(i); grade(i === card.answer) }
  const self = (knew: boolean) => { setPicked(knew ? 1 : 0); grade(knew) }
  const askDeep = async () => {
    setDeep({ busy: true })
    const body = card.options ? `${card.prompt}\nOptions: ${card.options.map((o, i) => `${'ABCD'[i]}) ${o}`).join('; ')}\nCorrect: ${'ABCD'[card.answer!]}` : `${card.prompt}\nRule: ${card.reveal}`
    try { setDeep({ busy: false, text: await explainDeeper(body, card.ref) }) } catch (e) { setDeep({ busy: false, err: (e as Error).message }) }
  }
  const correct = card.kind === 'rule' ? picked === 1 : picked === card.answer
  return <article className={`card-surface relative w-full max-w-xl my-auto p-5 sm:p-7 ${card.lucky ? 'lucky border-brass!' : ''} ${fx}`} aria-label={`${card.label} card`}>
    <div className="flex items-center gap-2 flex-wrap">
      <span className="label text-brass-deep dark:text-brass">{actName(card.act)}</span><span className="text-xs opacity-60">· {card.label}</span>
      {card.lucky && <span className="text-xs font-bold rounded-full bg-brass text-ink px-2.5 py-0.5">Lucky card · 2× XP</span>}
      <ListenButton className="ml-auto" compact text={promptText} id={`${lid}-q`} label="Listen to the question" />
    </div>
    <h2 className={`mt-3 font-medium leading-snug ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>{card.prompt}</h2>
    {card.options && <div className="mt-4 grid gap-2" role="group" aria-label="Choose an answer">{card.options.map((o, i) => {
      const st = picked === null ? '' : i === card.answer ? 'opt-right' : i === picked ? 'opt-wrong' : 'opacity-60'
      return <button key={i} disabled={picked !== null} onClick={() => pick(i)} className={`opt ${st}`}><span className="font-bold text-brass-deep dark:text-brass">{'ABCD'[i]}</span><span className="flex-1">{o}</span>{picked !== null && i === card.answer && <Check size={18} className="text-win shrink-0" aria-label="correct answer" />}{picked === i && i !== card.answer && <X size={18} className="text-miss shrink-0" aria-label="your answer, wrong" />}</button>
    })}</div>}
    {card.kind === 'rule' && (!shown
      ? <button className="btn-ghost mt-5 w-full" onClick={() => setShown(true)}><Eye size={16} aria-hidden />Recall it first, then reveal</button>
      : <div className="flipin mt-4 rounded-2xl bg-brass/10 border border-brass/30 p-4"><p className="leading-relaxed">{card.reveal}</p>
        {picked === null && <div className="mt-4 grid grid-cols-2 gap-2"><button className="btn-ghost" onClick={() => self(false)}>Not yet</button><button className="btn-solid" onClick={() => self(true)}>I knew it</button></div>}</div>)}
    {done && <div className="rise mt-4 space-y-3 text-sm">
      {card.kind !== 'rule' && <p className={`font-display text-2xl ${correct ? 'text-win' : 'text-miss'}`}>{correct ? 'Correct.' : 'Not quite.'}</p>}
      {card.kind !== 'rule' && <p className="leading-relaxed">{card.explain}</p>}
      {card.hook && <p className="flex gap-2"><Lightbulb size={16} className="text-brass shrink-0 mt-0.5" aria-hidden /><span><strong>Memory hook:</strong> {card.hook}</span></p>}
      {card.trap && <p className="flex gap-2"><AlertTriangle size={16} className="text-miss shrink-0 mt-0.5" aria-hidden /><span><strong>Watch for:</strong> {card.trap}</span></p>}
      <p className="text-xs opacity-75">Ref: {card.ref} · <Src href={card.source}>Check the official text</Src> · {AI_LABEL}</p>
      <div className="flex flex-wrap gap-2">
        <ListenButton text={afterText} id={`${lid}-a`} label="Listen to the answer" />
        {getKey() ? <button className="btn-ghost text-sm min-h-10 px-4" disabled={deep.busy} onClick={askDeep}><Sparkles size={15} aria-hidden />{deep.busy ? 'Thinking…' : 'Explain deeper'}</button>
          : <a href="#/you" className="btn-ghost text-sm min-h-10 px-4"><Sparkles size={15} aria-hidden />Add your Gemini key for deeper explanations</a>}
        {onNext && <button className="btn-solid text-sm min-h-10 px-4 ml-auto" onClick={onNext}>Next <ChevronDown size={15} aria-hidden /></button>}
      </div>
      {deep.text && <p className="rounded-2xl bg-ink/5 dark:bg-parchment/5 p-3 whitespace-pre-line text-sm"><strong>Gemini (your key):</strong> {deep.text}<br /><span className="text-xs opacity-70">AI output can be wrong. Verify in the Bare Act.</span></p>}
      {deep.err && <p className="text-miss text-sm" role="alert">{deep.err}</p>}
    </div>}
  </article>
}
