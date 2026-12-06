import { useEffect, useState } from 'react'
import { Volume2, VolumeX, Square } from 'lucide-react'
import { useProgress } from '../lib/store'
import { clampRate, getBrowserSynth, getSpeechState, hookSpeechToNavigation, listVoices, onSpeechState, speakText, speechSupported, stopSpeech, type VoiceInfo } from '../lib/speech'

hookSpeechToNavigation()

/** Some browsers load voices late. After `voiceschanged` or this wait, an empty list means the device has no voice installed. */
export const VOICE_WAIT_MS = 1500
let settledOnce = false // later buttons need not wait again
if (typeof window !== 'undefined') setTimeout(() => { settledOnce = true }, VOICE_WAIT_MS)

export function useSpeechSupport() {
  const [supported] = useState(() => speechSupported(getBrowserSynth()))
  const [voices, setVoices] = useState<VoiceInfo[]>(() => listVoices(getBrowserSynth()))
  const [settled, setSettled] = useState(() => settledOnce || listVoices(getBrowserSynth()).length > 0)
  useEffect(() => {
    const synth = getBrowserSynth(); if (!synth) return
    const refresh = () => { const v = listVoices(synth); setVoices(v); if (v.length) { settledOnce = true; setSettled(true) } }
    refresh(); synth.addEventListener?.('voiceschanged', refresh)
    const t = setTimeout(() => { refresh(); settledOnce = true; setSettled(true) }, VOICE_WAIT_MS)
    return () => { clearTimeout(t); synth.removeEventListener?.('voiceschanged', refresh) }
  }, [])
  return { supported, voices, noVoice: supported && settled && voices.length === 0 }
}

export function useSpeech() {
  const { p } = useProgress()
  const { supported, voices, noVoice } = useSpeechSupport()
  const [st, setSt] = useState(getSpeechState())
  useEffect(() => onSpeechState(() => setSt(getSpeechState())), [])
  const speak = (text: string, id?: string) => speakText(text, { rate: p.settings.speechRate, voiceName: p.settings.voiceName || null, id })
  return { supported, voices, noVoice, speaking: st.speaking, speakingId: st.id, speak, stop: () => stopSpeech(), rate: clampRate(p.settings.speechRate), voiceName: p.settings.voiceName, autoRead: p.settings.autoRead }
}

/** Hidden entirely when the browser has no speechSynthesis. */
export function ListenButton({ text, id, label = 'Listen', compact = false, className = '' }: { text: string; id?: string; label?: string; compact?: boolean; className?: string }) {
  const { supported, noVoice, speaking, speakingId, speak, stop } = useSpeech()
  if (!supported || !text.trim()) return null
  if (noVoice) return <button type="button" disabled title="No voice installed on this device" aria-label="Listen unavailable: no voice installed on this device"
    className={`${compact ? 'btn-ghost !px-2.5 min-h-9' : 'btn-ghost text-sm min-h-10 px-4'} opacity-50 cursor-not-allowed ${className}`}><VolumeX size={15} aria-hidden />{!compact && 'No voice'}</button>
  const on = speaking && (!id || speakingId === id)
  return <button type="button" className={`${compact ? 'btn-ghost !px-2.5 min-h-9' : 'btn-ghost text-sm min-h-10 px-4'} ${on ? '!border-brass text-brass-deep dark:text-brass' : ''} ${className}`}
    aria-pressed={on} aria-label={on ? 'Stop reading' : label} onClick={() => on ? stop() : speak(text, id)}>
    {on ? <Square size={15} aria-hidden /> : <Volume2 size={15} aria-hidden />}{!compact && (on ? 'Stop' : label)}
  </button>
}
