import { useRef, useState } from 'react'
import { FileJson, Download, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { LABEL, importPackText, type ImportResult } from '../lib/packs'

/** Owner tool: paste or choose a researched exam pack, see whether it passes validation, download the mapped JSON. Stores and sends nothing. */
export default function PackImporter() {
  const [text, setText] = useState(''); const [res, setRes] = useState<ImportResult | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const check = (t: string) => setRes(importPackText(t))
  const pick = async (f?: File) => { if (!f) return; if (f.size > 3_000_000) { setRes({ ok: false, errors: ['That file is too large (over 3 MB).'], warnings: [], stats: {} }); return } const t = await f.text(); setText(t); check(t) }
  const download = () => {
    if (!res?.ok) return
    const blob = new Blob([JSON.stringify({ label: LABEL, ...res.pack }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `exam-pack-${res.pack.exam.id}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  return <div className="space-y-3">
    <p className="text-sm opacity-85">Paste the researched pack (the three Gemini passes or the merged pack). It is checked in this browser only: 4 options per question, answer 0 to 3, heads that match the syllabus, and an https source on every item. Nothing is saved or sent.</p>
    <label className="block text-sm font-semibold">Pack JSON
      <textarea className="mt-1 w-full min-h-32 rounded-2xl border border-ink/15 dark:border-parchment/20 bg-transparent p-3 font-mono text-xs font-normal" spellCheck={false} value={text} onChange={e => { setText(e.target.value); setRes(null) }} placeholder='{"pass1": {...}, "pass2": {...}, "pass3a": {...}, "pass3b": {...}}' />
    </label>
    <div className="flex flex-wrap gap-2">
      <button className="btn-solid text-sm" onClick={() => check(text)}><FileJson size={16} aria-hidden />Check pack</button>
      <button className="btn-ghost text-sm" onClick={() => file.current?.click()}>Choose a .json file</button>
      <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Choose a pack file" onChange={e => pick(e.target.files?.[0])} />
    </div>
    <div role="status" aria-live="polite">
      {res && (res.ok
        ? <div className="rounded-2xl border border-win/50 p-4"><p className="font-semibold flex items-center gap-2"><CheckCircle2 size={18} className="text-win" aria-hidden />Passes validation: {res.pack.exam.name}</p>
            <p className="text-sm mt-1">{Object.entries(res.stats).map(([k, n]) => `${n} ${k}`).join(' · ')}</p>
            <p className="text-xs opacity-80 mt-1">{LABEL}. The self-reported checks inside the pack are not proof. Review before it goes live.</p>
            <button className="btn-ghost text-sm mt-3" onClick={download}><Download size={16} aria-hidden />Download mapped JSON</button></div>
        : <div className="rounded-2xl border border-miss/60 p-4"><p className="font-semibold flex items-center gap-2"><AlertTriangle size={18} className="text-miss" aria-hidden />Not imported: {res.errors.length} problem{res.errors.length === 1 ? '' : 's'}</p>
            <ul className="list-disc pl-5 mt-2 text-sm space-y-1">{res.errors.slice(0, 12).map((e, i) => <li key={i}>{e}</li>)}</ul>{res.errors.length > 12 && <p className="text-xs mt-1 opacity-75">and {res.errors.length - 12} more.</p>}</div>)}
      {res && res.warnings.length > 0 && <ul className="list-disc pl-5 mt-3 text-sm space-y-1 opacity-85">{res.warnings.slice(0, 8).map((w, i) => <li key={i}>{w}</li>)}</ul>}
    </div>
  </div>
}
