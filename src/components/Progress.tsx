import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Upload, TrendingUp } from 'lucide-react'
import type { EChartsCoreOption } from 'echarts/core'
import { useProgress, parseBackup, exportBackup } from '../lib/store'
import { dueIds, mastered } from '../lib/srs'
import { liveStreak, levelFromXP, dayKey } from '../lib/game'
import { allCards } from '../lib/deck'
import { ACTS } from '../content'
import { reducedMotion } from '../lib/fx'
import { emit } from './Celebrate'

// ECharts is fetched only when a chart mounts (its own chunk), and the option can depend on the chart width.
function Chart({ option, label, tall }: { option: (w: number) => EChartsCoreOption; label: string; tall?: boolean }) {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = el.current; if (!node) return
    let dead = false; let stop = () => {}
    import('../lib/charts').then(({ echarts }) => {
      if (dead) return
      const c = echarts.init(node, undefined, { renderer: 'svg' }); c.setOption({ animation: !reducedMotion(), ...option(node.clientWidth) })
      const ro = new ResizeObserver(() => { c.resize(); c.setOption({ animation: false, ...option(node.clientWidth) }) }); ro.observe(node)
      stop = () => { ro.disconnect(); c.dispose() }
    })
    return () => { dead = true; stop() }
  }, [option])
  return <div ref={el} className={`w-full ${tall ? 'h-[26rem]' : 'h-64'}`} role="img" aria-label={label} />
}

export default function Progress() {
  const { p, update } = useProgress()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const dark = p.settings.dark; const fg = dark ? '#f4eee2' : '#0f0d0b'; const grid = dark ? 'rgba(244,238,226,.12)' : 'rgba(15,13,11,.1)'
  const [now] = useState(() => Date.now())
  const last14 = Array.from({ length: 14 }, (_, i) => dayKey(now - (13 - i) * 86400000))
  const cards = useMemo(() => allCards(), [])
  const acts = ACTS.map(a => { let r = 0, n = 0; cards.filter(c => c.act === a.id).forEach(c => { const s = p.srs[c.id]; if (s) { r += s.right; n += s.right + s.wrong } }); return { a, n, pct: n ? Math.round((r / n) * 100) : null } }).filter(x => cards.some(c => c.act === x.a.id))
  const weak = acts.filter(x => x.pct !== null && x.n >= 2).sort((a, b) => a.pct! - b.pct!).slice(0, 3)
  const daily = useMemo(() => () => ({
    tooltip: { trigger: 'axis' }, legend: { textStyle: { color: fg }, top: 0 }, grid: { left: 36, right: 12, top: 32, bottom: 28 },
    xAxis: { type: 'category', data: last14.map(d => d.slice(5)), axisLabel: { color: fg }, axisLine: { lineStyle: { color: grid } } },
    yAxis: { type: 'value', minInterval: 1, axisLabel: { color: fg }, splitLine: { lineStyle: { color: grid } } },
    series: [{ name: 'Cards', type: 'bar', data: last14.map(d => p.days[d]?.n ?? p.week[d] ?? 0), itemStyle: { color: '#d4a24c', borderRadius: [4, 4, 0, 0] } },
      { name: 'Correct', type: 'line', smooth: true, data: last14.map(d => p.days[d]?.c ?? 0), itemStyle: { color: '#34d399' } }],
  }), [p.days, p.week, fg, grid]) // eslint-disable-line
  const accuracy = useMemo(() => (w: number) => ({
    tooltip: {}, grid: { left: w < 400 ? 84 : 110, right: 24, top: 8, bottom: 24 },
    xAxis: { type: 'value', min: 0, max: 100, interval: w < 400 ? 50 : 25, axisLabel: { color: fg, formatter: '{value}%', hideOverlap: true, showMaxLabel: true }, splitLine: { lineStyle: { color: grid } } },
    yAxis: { type: 'category', data: acts.map(x => x.a.short), axisLabel: { color: fg, interval: 0, width: w < 400 ? 76 : 100, overflow: 'break' }, inverse: true },
    series: [{ type: 'bar', data: acts.map(x => ({ value: x.pct ?? 0, itemStyle: { color: x.pct === null ? grid : x.pct >= 70 ? '#34d399' : x.pct >= 40 ? '#d4a24c' : '#fb7185' } })), barMaxWidth: 14 }],
  }), [p.srs, fg, grid]) // eslint-disable-line
  const doExport = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportBackup(p)], { type: 'application/json' })); a.download = `lawsaab-progress-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) }
  const doImport = async (f: File) => {
    const r = parseBackup(await f.text())
    if (typeof r === 'string') { setMsg(r); return }
    if (!confirm('Replace the progress on this device with the backup?')) return
    update(() => r); setMsg(null); emit({ type: 'toast', text: 'Progress restored from backup.' })
  }
  const stat = (k: string, v: string | number) => <div className="card-surface p-4"><p className="font-display text-3xl">{v}</p><p className="text-xs opacity-75">{k}</p></div>
  return <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
    <div><p className="label text-brass-deep dark:text-brass flex items-center gap-2"><TrendingUp size={14} aria-hidden />My progress</p><h1 className="font-display text-4xl sm:text-5xl">How your memory is doing</h1><p className="text-sm opacity-80 mt-1">Everything here is worked out on your device. Nothing is uploaded.</p></div>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">{stat('Level', levelFromXP(p.xp))}{stat('XP', p.xp.toLocaleString('en-IN'))}{stat('Day streak', liveStreak(p.streak))}{stat('Best streak', p.streak.best)}{stat('Cards mastered', mastered(p.srs))}{stat('Due now', dueIds(p.srs).length)}</div>
    <div className="card-surface p-5"><p className="label opacity-75">Last 14 days</p><Chart option={daily} label="Cards answered and correct per day for the last 14 days" /></div>
    <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
      <div className="card-surface p-5"><p className="label opacity-75">Accuracy by syllabus head</p><Chart option={accuracy} label="Accuracy percentage for each Act" tall /></div>
      <div className="card-surface p-5"><p className="label opacity-75">Weak topics</p>{weak.length ? <ul className="mt-3 space-y-3">{weak.map(w => <li key={w.a.id}><p className="font-semibold">{w.a.full}</p><p className="text-sm opacity-80">{w.pct}% over {w.n} answers</p></li>)}</ul> : <p className="mt-3 text-sm opacity-80">Answer a few more cards and your weakest Acts will show here.</p>}
        <a href="#/games/boss" className="btn-solid mt-4 w-full">Fight today's boss on these</a>
        <p className="text-xs opacity-75 mt-4">{p.answered} answered · {p.answered ? Math.round((p.correct / p.answered) * 100) : 0}% correct · best combo {p.bestCombo}</p></div>
    </div>
    <div className="card-surface p-5"><p className="font-semibold">Backup and move devices</p><p className="text-sm opacity-80 mt-1">Download your progress as a file, then import it on another phone or browser. The file stays with you.</p>
      <div className="mt-3 flex flex-wrap gap-2"><button className="btn-solid" onClick={doExport}><Download size={16} aria-hidden />Export progress</button>
        <button className="btn-ghost" onClick={() => file.current?.click()}><Upload size={16} aria-hidden />Import progress</button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) doImport(f); e.target.value = '' }} /></div>
      {msg && <p className="text-miss text-sm mt-2" role="alert">{msg}</p>}</div>
  </div>
}
