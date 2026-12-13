import { useEffect, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { ACTS, UNITS, THRESHOLDS, SOURCES, EXAM, actSource, itemSource, actName, AI_LABEL } from '../content'
import { useProgress } from '../lib/store'
import { Ring, Src } from './ui'
import { ListenButton } from './ListenButton'
import { sectionBody, hiddenSections } from '../lib/notes'

export default function Syllabus() {
  const { p, update } = useProgress()
  const [open, setOpen] = useState<string | null>(null)
  const [q, setQ] = useState('')
  useEffect(() => { if (import.meta.env.DEV) { const h = hiddenSections(UNITS); console.info(`[syllabus] ${h.length} section cards hidden (no unit-note text cites them): ${h.map(x => x.unit + ' ' + x.section).join('; ')}`) } }, [])
  const toggle = (id: string) => update(o => ({ ...o, syllabus: o.syllabus.includes(id) ? o.syllabus.filter(x => x !== id) : [...o.syllabus, id] }))
  const official = ACTS.filter(a => a.tier <= 3)
  const tiers = [...new Set(ACTS.map(a => a.tierName))]
  const rows = THRESHOLDS.filter(t => !q || (t.section + t.metric + t.rule + t.cat).toLowerCase().includes(q.toLowerCase()))
  return <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
    <header className="flex items-end gap-5 justify-between flex-wrap"><div><p className="label text-brass-deep dark:text-brass">Syllabus</p><h1 className="font-display text-4xl sm:text-5xl">Fifteen Acts. One ledger.</h1>
      <p className="mt-2 opacity-80 max-w-2xl">These are the 15 Acts in the Recruitment Test syllabus (source: <Src href={SOURCES[0].u}>UPSC Addendum Notice</Src>). The old IPC, CrPC and Evidence Act are replaced by BNS, BNSS and BSA. Nothing outside these 15 is in the test. Tick an Act when you have covered it. The three groups are our study priorities, not UPSC's.</p></div>
      <Ring value={p.syllabus.filter(id => official.some(a => a.id === id)).length} max={official.length} size={84}><span className="font-bold text-sm">{p.syllabus.filter(id => official.some(a => a.id === id)).length}/{official.length}</span></Ring></header>
    {tiers.map(t => <section key={t}><h2 className="label opacity-75 mb-3">{t}</h2><ul className="space-y-3">{ACTS.filter(a => a.tierName === t).map(a => {
      const units = UNITS.filter(u => u.act === a.id || (a.id === 'dspe-1946' && u.id === 'u6') || (a.id === 'it-act-2000' && u.id === 'u7')); const done = p.syllabus.includes(a.id); const isOpen = open === a.id
      return <li key={a.id} className="card-surface overflow-hidden">
        <div className="flex items-center gap-3 p-4">
          <button onClick={() => toggle(a.id)} aria-pressed={done} aria-label={`Mark ${a.short} as covered`} className={`w-9 h-9 shrink-0 rounded-full border-2 grid place-items-center ${done ? 'bg-brass border-brass text-ink' : 'border-ink/25 dark:border-parchment/30'}`}>{done && <Check size={18} />}</button>
          <div className="flex-1 min-w-0"><p className="font-semibold">{a.full}</p>{a.legacy && <p className="text-xs opacity-70">Replaces {a.legacy}</p>}</div>
          {units.length > 0 ? <button className="btn-ghost text-sm min-h-9 px-3" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : a.id)}>{units.length} note{units.length > 1 ? 's' : ''}<ChevronDown size={14} className={isOpen ? 'rotate-180' : ''} aria-hidden /></button> : <span className="text-xs opacity-60">Notes coming</span>}
        </div>
        {isOpen && <div className="border-t border-ink/10 dark:border-parchment/10 p-4 sm:p-5 space-y-6">{units.map(u => <div key={u.id}>
          <div className="flex items-start gap-3"><h3 className="font-display text-2xl flex-1">{u.title}</h3><ListenButton id={`unit-${u.id}`} text={[u.title, u.overview, ...u.keySections.flatMap(k => [k.section, k.title, ...k.ingredients]), 'Numbers to memorise.', ...u.thresholds, `Prosecution tip: ${u.tip}`, u.listen].join(' ')} /></div>
          <p className="mt-2 opacity-85 leading-relaxed">{u.overview}</p>
          <div className="mt-3 grid sm:grid-cols-2 gap-3">{u.keySections.map(k => ({ k, body: sectionBody(u, k) })).filter(x => x.body.length > 0).map(({ k, body }) => <div key={k.section} className="rounded-2xl bg-ink/5 dark:bg-parchment/5 p-4"><p className="label text-brass-deep dark:text-brass">{k.section}</p>{k.title !== u.title && <p className="font-semibold mt-1">{k.title}</p>}<ul className="mt-2 text-sm space-y-1 list-disc pl-4 opacity-90">{body.map(x => <li key={x}>{x}</li>)}</ul>{k.punishment && <p className="text-xs mt-2 opacity-75">{k.punishment}</p>}</div>)}</div>
          {u.thresholds.length > 0 && <><p className="label mt-4 opacity-75">Numbers to memorise</p><ul className="mt-2 text-sm space-y-1 list-disc pl-4">{u.thresholds.map(x => <li key={x}>{x}</li>)}</ul></>}
          <p className="mt-3 text-sm rounded-2xl border border-brass/40 bg-brass/10 p-3"><strong>Prosecution tip:</strong> {u.tip}</p>
          {u.source && <p className="mt-2 text-xs opacity-75"><Src href={itemSource(u)}>Official source</Src> · {AI_LABEL}</p>}
        </div>)}<p className="text-xs opacity-75"><Src href={actSource(a.id)}>Read {a.short} on India Code</Src></p></div>}
      </li> })}</ul></section>)}
    <section><h2 className="font-display text-3xl">Threshold matrix</h2><p className="text-sm opacity-80 mt-1">The numbers examiners like to swap. Filter by section, number or topic.</p>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter, e.g. bail, 7 years, PMLA" aria-label="Filter thresholds" className="mt-3 w-full rounded-full border border-ink/15 dark:border-parchment/20 bg-transparent px-5 min-h-11" />
      <div className="mt-3 overflow-x-auto card-surface"><table className="w-full text-sm table-fixed sm:table-auto max-sm:[&_td]:px-2 max-sm:[&_th]:px-2 max-sm:[&_td]:[overflow-wrap:anywhere]"><thead><tr className="text-left label opacity-75"><th className="p-3">Section</th><th className="p-3">Number</th><th className="p-3">Rule</th><th className="p-3 hidden lg:table-cell">Trap</th></tr></thead>
        <tbody>{rows.map(t => <tr key={t.id} className="border-t border-ink/10 dark:border-parchment/10 align-top"><td className="p-3 font-semibold break-words">{t.section}<div className="text-xs font-normal opacity-60">{actName(t.act)}</div></td><td className="p-3 font-display text-lg break-words text-brass-deep dark:text-brass">{t.metric}</td><td className="p-3">{t.rule}<p className="lg:hidden mt-1.5 text-xs opacity-75"><span className="font-semibold">Trap:</span> {t.trap}</p></td><td className="p-3 hidden lg:table-cell opacity-80">{t.trap}</td></tr>)}</tbody></table></div></section>
    <section className="card-surface p-5"><h2 className="label text-brass-deep dark:text-brass">What UPSC has said</h2><ul className="mt-3 grid sm:grid-cols-2 gap-3">{EXAM.facts.map(f => <li key={f.k}><p className="font-display text-3xl">{f.k}</p><p className="text-sm">{f.v}</p><p className="text-xs opacity-70 mt-1">Source: <Src href={f.u}>{f.src}</Src></p></li>)}</ul></section>
  </div>
}
