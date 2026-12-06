// Browser Web Speech API (speechSynthesis) only. No server, no keys.
export type VoiceInfo = { name: string; lang: string }
export type SynthLike = {
  speak: (u: SpeechSynthesisUtterance) => void
  cancel: () => void
  getVoices?: () => Array<{ name: string; lang: string }>
  addEventListener?: (e: string, fn: () => void) => void
  removeEventListener?: (e: string, fn: () => void) => void
}

export const speechSupported = (synth?: SynthLike | null) =>
  !!synth && typeof synth.speak === 'function' && typeof synth.cancel === 'function'

export const clampRate = (n: unknown, fallback = 1) => {
  const x = typeof n === 'number' && Number.isFinite(n) ? n : fallback
  return Math.min(1.2, Math.max(0.8, Math.round(x * 20) / 20))
}

/** Prefer a saved voice; otherwise en-IN, then any English, then a Hindi voice as a last resort, then the first voice. */
export function pickPreferredVoice(voices: VoiceInfo[], preferredName?: string | null): VoiceInfo | null {
  if (!voices.length) return null
  if (preferredName) {
    const exact = voices.find(v => v.name === preferredName)
    if (exact) return exact
  }
  const rank = (v: VoiceInfo) => {
    const l = v.lang.toLowerCase()
    if (l.startsWith('en-in')) return 0
    if (l.startsWith('en')) return 1
    if (l.startsWith('hi')) return 2
    return 3
  }
  return [...voices].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))[0]
}

export const listVoices = (synth?: SynthLike | null): VoiceInfo[] => {
  try { return (synth?.getVoices?.() ?? []).map(v => ({ name: v.name, lang: v.lang })) } catch { return [] }
}

export const readOptions = (options: string[]) => options.map((o, i) => `${'ABCD'[i]}. ${o}`).join('. ')

type UtteranceFactory = (text: string) => SpeechSynthesisUtterance
type State = { id: string | null; speaking: boolean }
let state: State = { id: null, speaking: false }
const subs = new Set<() => void>()
const notify = () => { for (const s of subs) s() }
export const getSpeechState = () => state
export const onSpeechState = (fn: () => void) => { subs.add(fn); return () => { subs.delete(fn) } }

export const getBrowserSynth = (): SynthLike | null => {
  try { return typeof speechSynthesis !== 'undefined' ? (speechSynthesis as unknown as SynthLike) : null } catch { return null }
}

export function stopSpeech(synth: SynthLike | null = getBrowserSynth()) {
  try { synth?.cancel() } catch { /* unsupported */ }
  if (state.speaking || state.id) { state = { id: null, speaking: false }; notify() }
}

/** Returns false when the browser has no speechSynthesis (the fallback). */
export function speakText(
  text: string,
  opts: { rate?: number; voiceName?: string | null; id?: string; lang?: string } = {},
  synth: SynthLike | null = getBrowserSynth(),
  makeUtterance?: UtteranceFactory,
): boolean {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  if (!trimmed || !speechSupported(synth)) return false
  stopSpeech(synth)
  try {
    const Utter = makeUtterance ?? ((t: string) => new SpeechSynthesisUtterance(t))
    const u = Utter(trimmed)
    const voice = pickPreferredVoice(listVoices(synth), opts.voiceName)
    if (voice) {
      const raw = synth!.getVoices?.().find(v => v.name === voice.name)
      if (raw) (u as SpeechSynthesisUtterance).voice = raw as SpeechSynthesisVoice
      ;(u as SpeechSynthesisUtterance).lang = voice.lang
    } else {
      ;(u as SpeechSynthesisUtterance).lang = opts.lang ?? 'en-IN'
    }
    ;(u as SpeechSynthesisUtterance).rate = clampRate(opts.rate)
    const id = opts.id ?? 'anon'
    ;(u as SpeechSynthesisUtterance).onend = () => { if (state.id === id) { state = { id: null, speaking: false }; notify() } }
    ;(u as SpeechSynthesisUtterance).onerror = () => { if (state.id === id) { state = { id: null, speaking: false }; notify() } }
    state = { id, speaking: true }; notify()
    synth!.speak(u)
    return true
  } catch {
    state = { id: null, speaking: false }; notify()
    return false
  }
}

let navHooked = false
export function hookSpeechToNavigation() {
  if (navHooked || typeof window === 'undefined') return
  navHooked = true
  const stop = () => stopSpeech()
  addEventListener('hashchange', stop)
  addEventListener('visibilitychange', () => { if (document.hidden) stop() })
}
