// Feedback effects: haptics, optional sound (off by default), self-hosted confetti.
export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export function haptic(pattern: number | number[], on = true) { if (on && 'vibrate' in navigator) try { navigator.vibrate(pattern) } catch { /* unsupported */ } }

let ac: AudioContext | null = null
export function tone(kind: 'right' | 'wrong' | 'level' | 'chest', on: boolean) {
  if (!on) return
  try {
    ac ??= new AudioContext()
    const notes = { right: [660, 880], wrong: [220, 180], level: [523, 659, 784, 1047], chest: [784, 988, 1175] }[kind]
    notes.forEach((f, i) => {
      const o = ac!.createOscillator(); const g = ac!.createGain(); const t = ac!.currentTime + i * 0.09
      o.type = kind === 'wrong' ? 'triangle' : 'sine'; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
      o.connect(g).connect(ac!.destination); o.start(t); o.stop(t + 0.25)
    })
  } catch { /* audio blocked */ }
}

export function confetti(amount = 120, origin?: { x: number; y: number }) {
  const theme = document.documentElement.dataset.theme
  if (reducedMotion() || theme === 'focus') return
  const c = document.createElement('canvas'); const dpr = Math.min(2, devicePixelRatio || 1)
  c.width = innerWidth * dpr; c.height = innerHeight * dpr
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '90' })
  c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c)
  const ctx = c.getContext('2d')!; const colors = theme === 'glam' ? ['#f9a8d4', '#fdf0f6', '#c4b5fd', '#fbcfe8', '#fde68a'] : theme === 'power' ? ['#38bdf8', '#e8f1ff', '#facc15', '#818cf8', '#34d399'] : ['#d4a24c', '#f4eee2', '#34d399', '#f59e0b', '#fb7185']
  const ox = (origin?.x ?? innerWidth / 2) * dpr, oy = (origin?.y ?? innerHeight / 3) * dpr
  const ps = Array.from({ length: amount }, () => ({ x: ox, y: oy, vx: (Math.random() - 0.5) * 14 * dpr, vy: (Math.random() * -12 - 4) * dpr, r: Math.random() * 6 + 3, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, col: colors[(Math.random() * colors.length) | 0] }))
  let frame = 0
  const tick = () => {
    ctx.clearRect(0, 0, c.width, c.height)
    for (const p of ps) { p.vy += 0.35 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r / 2, p.r * 2 * dpr / 1.5, p.r * dpr / 1.5); ctx.restore() }
    if (++frame < 110) requestAnimationFrame(tick); else c.remove()
  }
  requestAnimationFrame(tick)
}
