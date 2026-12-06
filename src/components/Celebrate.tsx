import { useEffect, useState } from 'react'
import { Gift, Award, Trophy, Snowflake } from 'lucide-react'
import { BADGES } from '../lib/game'
import { confetti, tone, haptic } from '../lib/fx'
import { useProgress, DAILY_GOAL } from '../lib/store'
import type { AnswerResult } from '../lib/store'
import { Modal } from './ui'

type Ev = { type: 'xp'; xp: number; combo: number; lucky?: boolean } | { type: 'level'; level: number } | { type: 'badge'; id: string } | { type: 'chest' } | { type: 'freeze' } | { type: 'toast'; text: string }
const bus = new EventTarget()
export const emit = (e: Ev) => bus.dispatchEvent(new CustomEvent('c', { detail: e }))
/** Fan an answer result out to the celebration layer. */
export function celebrate(r: AnswerResult, lucky?: boolean) {
  if (r.xp > 2) emit({ type: 'xp', xp: r.xp, combo: r.combo, lucky })
  if (r.usedFreeze) emit({ type: 'freeze' })
  r.badges.forEach(id => emit({ type: 'badge', id }))
  if (r.levelUp) emit({ type: 'level', level: r.levelUp })
  if (r.goalHit) emit({ type: 'chest' })
}

export function CelebrationLayer() {
  const { p, bonus, update } = useProgress()
  const [floats, setFloats] = useState<{ k: number; text: string }[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const [level, setLevel] = useState<number | null>(null)
  const [chest, setChest] = useState<null | 'closed' | number>(null)
  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<Ev>).detail
      if (d.type === 'xp') { const k = Date.now() + Math.random(); setFloats(f => [...f, { k, text: `+${d.xp} XP${d.combo >= 3 ? ` · combo ×${d.combo}` : ''}${d.lucky ? ' · lucky!' : ''}` }]); setTimeout(() => setFloats(f => f.filter(x => x.k !== k)), 1100) }
      if (d.type === 'badge') { const b = BADGES.find(x => x.id === d.id); setToast(`Badge earned: ${b?.name ?? d.id}`); setTimeout(() => setToast(null), 3200) }
      if (d.type === 'freeze') { setToast('Streak freeze used. Your streak is safe.'); setTimeout(() => setToast(null), 3200) }
      if (d.type === 'toast') { setToast(d.text); setTimeout(() => setToast(null), 3200) }
      if (d.type === 'level') { setLevel(d.level); confetti(160); tone('level', p.settings.sound); haptic([30, 40, 30, 40, 60], p.settings.haptics) }
      if (d.type === 'chest') setChest('closed')
    }
    bus.addEventListener('c', h); return () => bus.removeEventListener('c', h)
  }, [p.settings.sound, p.settings.haptics])
  const openChest = () => {
    if (p.daily.chest) { setChest(null); return }
    const xp = 20 + Math.floor(Math.random() * 41)
    update(o => ({ ...o, daily: { ...o.daily, chest: true } }))
    const l = bonus(xp); setChest(xp); confetti(100); tone('chest', p.settings.sound); haptic([20, 30, 50], p.settings.haptics)
    if (l) setTimeout(() => emit({ type: 'level', level: l }), 900)
  }
  return <>
    <div className="pointer-events-none fixed left-1/2 top-24 z-[70]" aria-live="polite">{floats.map(f => <div key={f.k} className="floatup absolute left-0 whitespace-nowrap rounded-full bg-brass text-ink px-4 py-1.5 text-sm font-bold shadow-lg">{f.text}</div>)}</div>
    {toast && <div role="status" className="fixed z-[75] left-1/2 -translate-x-1/2 top-2 rise max-w-[92vw] whitespace-nowrap rounded-full glass px-5 py-3 text-sm font-semibold flex items-center gap-2 shadow-xl"><Award size={16} className="text-brass" aria-hidden />{toast}</div>}
    <Modal open={level !== null} onClose={() => setLevel(null)} label="Level up">
      <Trophy className="mx-auto text-brass" size={44} aria-hidden /><p className="label text-brass mt-3">Level up</p>
      <p className="font-display text-6xl mt-1">{level}</p><p className="mt-2 text-sm opacity-80">Your recall is getting sharper. Keep the cards coming back on schedule.</p>
      <button className="btn-solid mt-5 w-full" onClick={() => setLevel(null)}>Continue</button>
    </Modal>
    <Modal open={chest !== null} onClose={() => setChest(null)} label="Daily chest">
      <Gift className="mx-auto text-brass" size={48} aria-hidden />
      <p className="label text-brass mt-3">Daily goal: {DAILY_GOAL} cards done</p>
      {chest === 'closed' ? <><p className="font-display text-3xl mt-2">Your chest is ready</p><button className="btn-solid mt-5 w-full" onClick={openChest}>Open chest</button></>
        : <><p className="font-display text-5xl mt-2">+{chest} XP</p><p className="text-sm mt-2 opacity-80">See you tomorrow for the next one. More cards are here if you want them.</p><button className="btn-ghost mt-5 w-full" onClick={() => setChest(null)}>Keep going</button></>}
    </Modal>
  </>
}
export const FreezeIcon = Snowflake
