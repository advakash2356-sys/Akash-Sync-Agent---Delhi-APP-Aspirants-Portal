import { ExternalLink, Scale } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

export const Credit = () => <span>Made by <strong>Akash Sync Agent</strong></span>
export const PRIVACY = 'No account, no cookies. We count anonymous visits to improve the app; your progress stays on your device.'
export const Privacy = ({ className = '' }: { className?: string }) => <p className={'text-xs ' + className}><strong>Privacy:</strong> {PRIVACY} <a href="#/privacy" className="underline underline-offset-2">Privacy notice</a></p>
export const Disclaimer = ({ className = '' }: { className?: string }) => <p className={'text-xs leading-relaxed text-muted dark:text-parchment/70 ' + className}><strong>Unofficial study aid. Not legal advice.</strong> Not affiliated with UPSC or the Directorate of Prosecution, GNCTD. Practice questions and notes are original and AI-assisted, not past papers, and have not been reviewed by a lawyer. Always verify against the Bare Act on India Code and UPSC's official notices.</p>
export const Src = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline underline-offset-4 decoration-brass/60 hover:text-brass-deep dark:hover:text-brass">{children}<ExternalLink size={12} aria-hidden /></a>
export const Brand = () => <span className="font-display text-lg flex items-center gap-2 whitespace-nowrap"><Scale size={18} className="text-brass-deep dark:text-brass" aria-hidden /><span className="max-[359px]:sr-only">LawSaab</span><span className="hidden min-[400px]:inline"> Arc</span><span className="label !text-[9px] text-brass-deep dark:text-brass self-end mb-1 hidden min-[520px]:inline">Delhi APP</span></span>
export function Ring({ value, max, size = 64, stroke = 7, children }: { value: number; max: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, pct = Math.min(1, max ? value / max : 0)
  return <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <svg width={size} height={size} className="-rotate-90" aria-hidden><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth={stroke} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-brass)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset .6s ease' }} /></svg>
    <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
  </div>
}
export function Modal({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    box.current?.querySelector<HTMLElement>('button, a')?.focus()
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); prev?.focus?.() }
  }, [open, onClose])
  if (!open) return null
  return <div className="fixed inset-0 z-[80] grid place-items-center p-5 bg-ink/70 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={label} onClick={onClose}>
    <div ref={box} className="card-surface !bg-paper dark:!bg-ink-2 max-w-sm w-full p-6 text-center rise" onClick={e => e.stopPropagation()}>{children}</div>
  </div>
}
