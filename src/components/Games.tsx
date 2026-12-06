import { Puzzle, Zap, ShieldQuestion, Swords, FileText } from 'lucide-react'
import { useProgress } from '../lib/store'
import { dayKey } from '../lib/game'

export default function Games() {
  const { p } = useProgress()
  const g = [
    { h: '#/games/match', I: Puzzle, t: 'Match-Up', d: 'Pair sections with their numbers and limits.', s: p.best.match ? `Best ${p.best.match}s` : 'Memory pairs' },
    { h: '#/games/speed', I: Zap, t: 'Speed Recall', d: '60 seconds of mixed questions, weakest Acts first.', s: p.best.speed ? `Best ${p.best.speed}` : 'Timed round' },
    { h: '#/games/spot', I: ShieldQuestion, t: 'Spot the Wrong Provision', d: 'True or false: old code to new Sanhita, and key thresholds.', s: '10 calls' },
    { h: '#/games/boss', I: Swords, t: 'Daily Boss', d: 'Ten questions on your weak topics with UPSC marking.', s: p.bossDay === dayKey() ? 'Beaten today' : '+50 XP today' },
    { h: '#/games/mock', I: FileText, t: 'Mock Paper', d: 'A timed paper with the one-third deduction.', s: 'Exam practice' },
  ]
  return <div className="max-w-5xl mx-auto px-4 py-6">
    <p className="label text-brass-deep dark:text-brass">Games</p><h1 className="font-display text-4xl sm:text-5xl">Practise to remember</h1>
    <p className="mt-2 opacity-80 max-w-2xl">Each game uses active recall: you answer before you see it. Every answer feeds the same review schedule, so what you miss comes back.</p>
    <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{g.map(({ h, I, t, d, s }, i) => <a key={h} href={h} className={`card-surface p-6 group hover:border-brass transition ${i === 3 ? 'sm:col-span-2 lg:col-span-1 bg-ink! text-parchment border-brass/40!' : ''}`}>
      <I className="text-brass" size={30} aria-hidden /><h2 className="font-display text-2xl mt-4">{t}</h2><p className="mt-1 text-sm opacity-80">{d}</p><p className="label mt-4 text-brass-deep dark:text-brass group-hover:underline">{s}</p></a>)}</div>
  </div>
}
