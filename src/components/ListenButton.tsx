import { useEffect, useState } from 'react'
import { Volume2, Square } from 'lucide-react'
import { useProgress } from '../lib/store'
import { clampRate, getBrowserSynth, getSpeechState, hookSpeechToNavigation, listVoices, onSpeechState, speakText, speechSupported, stopSpeech, type VoiceInfo } from '../lib/speech'

hookSpeechToNavigation()

export function useSpeechSupport() {
  const [supported] = useState(() => speechSupported(getBrowserSynth()))
  const [voices, setVoices] = useState<VoiceInfo[]>(() => listVoices(getBrowserSynth()))
  useEffect(() => {
    const synth = getBrowserSynth(); if (!synth) return
    const refresh = () => setVoices(listVoices(synth))
    refresh(); synth.addEventListener?.('voiceschanged', refresh)
    return () => synth.removeEventListener?.('voiceschanged', refresh)
  }, [])
  return { supported, voices }
}

export function useSpeech() {
  const { p } = useProgress()
  const { supported, voices } = useSpeechSupport()
  const [st, setSt] = useState(getSpeechState())
  useEffect(() => onSpeechState(() => setSt(getSpeechState())), [])
  const speak = (text: string, id?: string) => speakText(text, { rate: p.settings.speechRate, voiceName: p.settings.voiceName || null, id })
  return { supported, voices, speaking: st.speaking, speakingId: st.id, speak, stop: () => stopSpeech(), rate: clampRate(p.settings.speechRate), voiceName: p.settings.voiceName, autoRead: p.settings.autoRead }
}

/** Hidden entirely when the browser has no speechSynthesis. */
export function ListenButton({ text, id, label = 'Listen', compact = false, className = '' }: { text: string; id?: string; label?: string; compact?: boolean; className?: string }) {
  const { supported, speaking, speakingId, speak, stop } = useSpeech()
  if (!supported || !text.trim()) return null
  const on = speaking && (!id || speakingId === id)
  return <button type="button" className={`${compact ? 'btn-ghost !px-2.5 min-h-9' : 'btn-ghost text-sm min-h-10 px-4'} ${on ? '!border-brass text-brass-deep dark:text-brass' : ''} ${className}`}
    aria-pressed={on} aria-label={on ? 'Stop reading' : label} onClick={() => on ? stop() : speak(text, id)}>
    {on ? <Square size={15} aria-hidden /> : <Volume2 size={15} aria-hidden />}{!compact && (on ? 'Stop' : label)}
  </button>
}
