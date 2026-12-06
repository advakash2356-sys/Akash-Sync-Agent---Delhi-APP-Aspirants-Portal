import { Zap, Sparkles, Scale, Circle } from 'lucide-react'
import { useProgress, type Theme } from '../lib/store'

export const THEME_INFO: { id: Theme; name: string; desc: string; I: typeof Zap; sw: string[] }[] = [
  { id: 'classic', name: 'Courtroom Classic', desc: 'Editorial ink and brass', I: Scale, sw: ['#0f0d0b', '#d4a24c', '#f4eee2'] },
  { id: 'power', name: 'Power-Up', desc: 'Electric glow and rank-ups', I: Zap, sw: ['#070b16', '#38bdf8', '#facc15'] },
  { id: 'glam', name: 'Glam', desc: 'Soft pastels and sparkle', I: Sparkles, sw: ['#1a0f17', '#f9a8d4', '#c4b5fd'] },
  { id: 'focus', name: 'Focus', desc: 'Calm and minimal, no particles', I: Circle, sw: ['#111315', '#a7c4a0', '#e9ecef'] },
]
export function ThemePicker({ compact = false }: { compact?: boolean }) {
  const { p, update } = useProgress()
  return <div role="radiogroup" aria-label="Choose a look" className={`grid ${compact ? 'grid-cols-4 gap-2' : 'grid-cols-2 gap-3'}`}>
    {THEME_INFO.map(t => { const on = p.settings.theme === t.id; return <button key={t.id} role="radio" aria-checked={on} onClick={() => update(o => ({ ...o, settings: { ...o.settings, theme: t.id } }))}
      className={`rounded-2xl border text-left transition ${compact ? 'p-2' : 'p-3'} ${on ? 'border-brass ring-2 ring-brass/40' : 'border-current/20 opacity-90'}`}>
      <span className="flex gap-1" aria-hidden>{t.sw.map(c => <span key={c} className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} rounded-full border border-white/20`} style={{ background: c }} />)}</span>
      <span className={`block font-semibold mt-1.5 ${compact ? 'text-[11px] leading-tight' : 'text-sm'}`}>{t.name}</span>
      {!compact && <span className="block text-xs opacity-75">{t.desc}</span>}</button> })}
  </div>
}
