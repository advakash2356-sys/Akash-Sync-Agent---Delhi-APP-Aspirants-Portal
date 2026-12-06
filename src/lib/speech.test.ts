import { describe, it, expect } from 'vitest'
import { speechSupported, clampRate, pickPreferredVoice, speakText, stopSpeech, getSpeechState, listVoices } from './speech'

describe('speech fallback', () => {
  it('reports unsupported and refuses to speak when speechSynthesis is missing', () => {
    expect(speechSupported(undefined)).toBe(false)
    expect(speechSupported(null)).toBe(false)
    expect(speakText('Hello from the Bare Act', {}, null)).toBe(false)
    expect(getSpeechState().speaking).toBe(false)
  })
  it('reports unsupported when speak or cancel is missing', () => {
    expect(speechSupported({} as never)).toBe(false)
    expect(speechSupported({ speak() {} } as never)).toBe(false)
  })
})

describe('voice and rate', () => {
  it('clamps rate to 0.8–1.2', () => {
    expect(clampRate(0.5)).toBe(0.8)
    expect(clampRate(2)).toBe(1.2)
    expect(clampRate(1)).toBe(1)
    expect(clampRate(1.05)).toBe(1.05)
    expect(clampRate('fast')).toBe(1)
  })
  it('prefers en-IN, then any English, and Hindi only as a last resort', () => {
    const voices = [
      { name: 'Samantha', lang: 'en-US' },
      { name: 'Raveena', lang: 'en-IN' },
      { name: 'Lekha', lang: 'hi-IN' },
    ]
    expect(pickPreferredVoice(voices)?.name).toBe('Raveena')
    expect(pickPreferredVoice(voices.filter(v => v.lang !== 'en-IN'))?.name).toBe('Samantha')
    expect(pickPreferredVoice([{ name: 'Lekha', lang: 'hi-IN' }, { name: 'Daniel', lang: 'en-GB' }])?.name).toBe('Daniel')
    expect(pickPreferredVoice([{ name: 'Lekha', lang: 'hi-IN' }, { name: 'English', lang: 'en' }])?.name).toBe('English')
    expect(pickPreferredVoice([{ name: 'Lekha', lang: 'hi-IN' }, { name: 'Google हिन्दी', lang: 'hi' }])?.name).toBe('Google हिन्दी')
    expect(pickPreferredVoice([{ name: 'Lekha', lang: 'hi-IN' }])?.name).toBe('Lekha')
    expect(pickPreferredVoice(voices, 'Samantha')?.name).toBe('Samantha')
    expect(pickPreferredVoice(voices, 'Missing')?.name).toBe('Raveena')
    expect(pickPreferredVoice([])).toBeNull()
  })
})

describe('speak with a stub synth', () => {
  it('speaks, tracks playing state, and stops', () => {
    const spoken: string[] = []
    let ended: (() => void) | undefined
    const synth = {
      speak(u: SpeechSynthesisUtterance) { spoken.push(u.text); ended = u.onend as () => void },
      cancel() { spoken.push('cancel') },
      getVoices: () => [{ name: 'Raveena', lang: 'en-IN' }],
    }
    const make = (t: string) => ({ text: t, lang: '', rate: 1, voice: null, onend: null, onerror: null }) as unknown as SpeechSynthesisUtterance
    expect(speakText('Section 20', { rate: 1, voiceName: 'Raveena', id: 'q1' }, synth, make)).toBe(true)
    expect(getSpeechState()).toEqual({ id: 'q1', speaking: true })
    expect(spoken[spoken.length - 1]).toBe('Section 20')
    ended?.()
    expect(getSpeechState().speaking).toBe(false)
    speakText('Again', { id: 'q2' }, synth, make)
    stopSpeech(synth)
    expect(spoken).toContain('cancel')
    expect(getSpeechState().speaking).toBe(false)
    expect(listVoices(synth)[0].lang).toBe('en-IN')
  })
})
