import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { allCards, type Card } from '../lib/deck'
import { interleave, weakest, type SrsMap } from '../lib/srs'

export function GameFrame({ title, sub, right, children }: { title: string; sub: string; right?: ReactNode; children: ReactNode }) {
  return <div className="max-w-3xl mx-auto px-4 py-5">
    <div className="flex items-center gap-3"><a href="#/games" className="btn-ghost !px-3" aria-label="Back to games"><ArrowLeft size={18} /></a><div className="flex-1"><h1 className="font-display text-3xl leading-tight">{title}</h1><p className="text-sm opacity-75">{sub}</p></div>{right}</div>
    <div className="mt-5">{children}</div>
  </div>
}
/** Choice cards ordered weakest Act first, due before fresh, interleaved across Acts. */
export function weakFirst(srs: SrsMap, kinds: Card['kind'][] = ['mcq', 'threshold', 'map']) {
  const cards = allCards(Date.now() % 9973).filter(c => kinds.includes(c.kind)).sort(() => Math.random() - 0.5)
  const order = weakest(srs, cards.map(c => ({ id: c.id, group: c.act })))
  const rank = (c: Card) => order.indexOf(c.act) * 10 + (srs[c.id] ? (srs[c.id].due <= Date.now() ? 0 : 5) : 2)
  return interleave(cards.sort((a, b) => rank(a) - rank(b)), c => c.act)
}
export function Result({ big, line, children }: { big: string; line: string; children?: ReactNode }) {
  return <div className="card-surface p-7 text-center rise"><p className="font-display text-6xl">{big}</p><p className="mt-2 opacity-85">{line}</p><div className="mt-5 flex flex-wrap gap-2 justify-center">{children}</div></div>
}
