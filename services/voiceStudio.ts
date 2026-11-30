/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * AppiX Unified Hybrid Voice-to-Text & Question/Answer Audio Engine
 * - Instant zero-lag Browser Web Speech API (SpeechSynthesis + SpeechRecognition) by default
 * - Optional AI Studio Voice via server-side Gemini TTS (gemini-3.8-flash-lite-tts)
 *   and Gemini Audio Transcription (gemini-3.5-transcribe)
 * - Indian Legal Speech Pre-Processor (expands §, BNSS, CrPC, IPC, BSA, DySP, etc.)
 * - Hands-free Quiz Command Parser ("Option A-D", "Next", "Repeat", "Play Answer", "Old vs New", etc.)
 */

import { useEffect, useState } from 'react';

export type VoiceEngineMode = 'browser' | 'ai';
export type VoicePlaybackRate = 0.9 | 1.0 | 1.25 | 1.5;
export type AiVoicePersona = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export interface VoiceStudioSettings {
  engine: VoiceEngineMode;
  autoRead: boolean;
  rate: VoicePlaybackRate;
  aiVoiceName: AiVoicePersona;
}

export interface VoiceRuntimeState {
  settings: VoiceStudioSettings;
  playbackState: 'idle' | 'loading' | 'playing' | 'error';
  activeClipId: string | null;
  playbackError: string | null;
  listeningState: 'idle' | 'listening' | 'transcribing' | 'error';
  activeMicId: string | null;
  listeningMode: 'command' | 'dictation' | null;
  interimTranscript: string;
  lastHeardCommand: string | null;
  micError: string | null;
  recordingSeconds: number;
}

export type QuizVoiceCommand =
  | { type: 'select_option'; index: number; label: string }
  | { type: 'submit'; label: string }
  | { type: 'next'; label: string }
  | { type: 'repeat_question'; label: string }
  | { type: 'play_answer'; label: string }
  | { type: 'toggle_bridge'; label: string }
  | { type: 'skip'; label: string }
  | { type: 'flip'; label: string }
  | { type: 'hint'; label: string }
  | { type: 'knew_it'; label: string }
  | { type: 'need_practice'; label: string }
  | { type: 'stop'; label: string };

const VOICE_SETTINGS_STORAGE_KEY = 'appix_voice_studio_v1';
const VOICE_STATE_EVENT = 'appix_voice_studio_state_change';
const MAX_AUDIO_CACHE_ENTRIES = 40;

const DEFAULT_SETTINGS: VoiceStudioSettings = {
  engine: 'browser',
  autoRead: false,
  rate: 1.0,
  aiVoiceName: 'Kore',
};

export const AI_VOICE_PERSONAS: Array<{ id: AiVoicePersona; label: string; tone: string }> = [
  { id: 'Kore', label: 'Kore', tone: 'Clear Educator' },
  { id: 'Puck', label: 'Puck', tone: 'Brisk Quiz Host' },
  { id: 'Charon', label: 'Charon', tone: 'Deep Courtroom' },
  { id: 'Zephyr', label: 'Zephyr', tone: 'Calm Narrator' },
  { id: 'Fenrir', label: 'Fenrir', tone: 'Firm Examiner' },
];

export const PLAYBACK_RATES: VoicePlaybackRate[] = [0.9, 1.0, 1.25, 1.5];

/**
 * Expands Indian criminal law shorthand into natural spoken phrasing
 * so both Browser TTS and Gemini Neural TTS pronounce statutes crisply.
 */
export function normalizeLegalSpeech(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(/↔|&harr;/g, ' compared to ')
    .replace(/→|&rarr;/g, ' to ')
    .replace(/≥/g, ' at least ')
    .replace(/≤/g, ' at most ')
    .replace(/§\s*(\d+[A-Za-z]?)\s*\((\d+[A-Za-z]?)\)/g, 'Section $1 sub-section $2')
    .replace(/§\s*(\d+[A-Za-z]?)/g, 'Section $1')
    .replace(/\bSec\.\s*(\d+)/gi, 'Section $1')
    .replace(/\bu\/s\s*(\d+)/gi, 'under Section $1')
    .replace(/\bBNSS\b/g, 'B N S S')
    .replace(/\bBNS\b/g, 'B N S')
    .replace(/\bBSA\b/g, 'B S A')
    .replace(/\bCrPC\b/gi, 'C R P C')
    .replace(/\bIPC\b/g, 'I P C')
    .replace(/\bIEA\b/g, 'Indian Evidence Act')
    .replace(/\bDySP\b/gi, 'Deputy Superintendent of Police')
    .replace(/\bFIR\b/g, 'F I R')
    .replace(/\bJMFC\b/g, 'Judicial Magistrate First Class')
    .replace(/\bCJM\b/g, 'Chief Judicial Magistrate')
    .replace(/\bAPP\b/g, 'Assistant Public Prosecutor')
    .replace(/\bNDPS\b/g, 'N D P S')
    .replace(/\bPOCSO\b/g, 'POCSO')
    .replace(/\bPCA\b/g, 'Prevention of Corruption Act')
    .replace(/\bPMLA\b/g, 'P M L A')
    .replace(/\bSC\b/g, 'Supreme Court')
    .replace(/\bHC\b/g, 'High Court')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parses natural spoken commands for KBC, 2D Battle Arena, and Quick-Fire quizzes.
 */
export function parseQuizVoiceCommand(rawTranscript: string): QuizVoiceCommand | null {
  const cleaned = rawTranscript
    .toLowerCase()
    .replace(/[.,!?;:'"()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return null;

  // Stop / Quiet
  if (/\b(stop|quiet|silence|mute|shut up)\b/.test(cleaned)) {
    return { type: 'stop', label: 'Stop Audio' };
  }

  // Play / Read Answer or Rule
  if (
    /\b(play answer|read answer|listen answer|read rule|play rule|explanation|read explanation|explain)\b/.test(
      cleaned
    )
  ) {
    return { type: 'play_answer', label: 'Play Answer & Rule' };
  }

  // Repeat / Read Question
  if (/\b(repeat|read question|play question|again|say again|listen question)\b/.test(cleaned)) {
    return { type: 'repeat_question', label: 'Repeat Question' };
  }

  // Old vs New Law bridge
  if (/\b(old versus new|old vs new|old new|compare|bridge|legacy)\b/.test(cleaned)) {
    return { type: 'toggle_bridge', label: 'Toggle Old ↔ New' };
  }

  // Quick-fire specific commands
  if (/\b(flip|reveal|show answer|turn card)\b/.test(cleaned)) {
    return { type: 'flip', label: 'Flip Card' };
  }
  if (/\b(hint|clue)\b/.test(cleaned)) {
    return { type: 'hint', label: 'Show Hint' };
  }
  if (/\b(knew it|i knew|mastered|got it|correct)\b/.test(cleaned)) {
    return { type: 'knew_it', label: 'I Knew It!' };
  }
  if (/\b(need practice|practice|review|didn t know|forgot)\b/.test(cleaned)) {
    return { type: 'need_practice', label: 'Need Practice' };
  }

  // Tactical Fold / Skip
  if (/\b(skip|fold|pass|tactical guard|leave)\b/.test(cleaned)) {
    return { type: 'skip', label: 'Disciplined Fold' };
  }

  // Submit / Lock
  if (/\b(submit|confirm|lock answer|final answer)\b/.test(cleaned)) {
    return { type: 'submit', label: 'Submit Answer' };
  }

  // Next question
  if (/\b(next|continue|forward|move on|go ahead)\b/.test(cleaned)) {
    return { type: 'next', label: 'Next Question' };
  }

  // Option A / B / C / D detection (explicit prefix OR clean single-word utterances)
  if (
    /\b(option|answer|choice|select|pick|lock)\s+(a|alpha|one|1|first|hey|eh)\b/.test(cleaned) ||
    /^(a|option a|answer a|alpha|first|first one|one|1)$/.test(cleaned)
  ) {
    return { type: 'select_option', index: 0, label: 'Option A' };
  }
  if (
    /\b(option|answer|choice|select|pick|lock)\s+(b|be|bee|bravo|two|2|second)\b/.test(cleaned) ||
    /^(b|be|bee|option b|answer b|bravo|second|second one|two|2)$/.test(cleaned)
  ) {
    return { type: 'select_option', index: 1, label: 'Option B' };
  }
  if (
    /\b(option|answer|choice|select|pick|lock)\s+(c|see|sea|charlie|three|3|third)\b/.test(cleaned) ||
    /^(c|see|sea|option c|answer c|charlie|third|third one|three|3)$/.test(cleaned)
  ) {
    return { type: 'select_option', index: 2, label: 'Option C' };
  }
  if (
    /\b(option|answer|choice|select|pick|lock)\s+(d|dee|delta|four|4|fourth|for)\b/.test(cleaned) ||
    /^(d|dee|option d|answer d|delta|fourth|fourth one|four|4)$/.test(cleaned)
  ) {
    return { type: 'select_option', index: 3, label: 'Option D' };
  }

  return null;
}

function loadSettings(): VoiceStudioSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = localStorage.getItem(VOICE_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<VoiceStudioSettings>;
    return {
      engine: parsed.engine === 'ai' ? 'ai' : 'browser',
      autoRead: Boolean(parsed.autoRead),
      rate: PLAYBACK_RATES.includes(parsed.rate as VoicePlaybackRate)
        ? (parsed.rate as VoicePlaybackRate)
        : 1.0,
      aiVoiceName: AI_VOICE_PERSONAS.some((p) => p.id === parsed.aiVoiceName)
        ? (parsed.aiVoiceName as AiVoicePersona)
        : 'Kore',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings: VoiceStudioSettings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(VOICE_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

function pickBestBrowserVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // Prefer Indian English voices for Delhi APP statutory clarity, then GB/US high quality
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in' && /google|natural|rishi|veena|heera/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0]
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to encode recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

function hasBrowserSpeechRecognition(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export interface ListenCallbacks {
  micId: string;
  mode: 'command' | 'dictation';
  onFinalTranscript: (text: string) => void;
  onInterimTranscript?: (text: string) => void;
  onCommandDetected?: (cmd: QuizVoiceCommand, rawTranscript: string) => void;
}

class UnifiedVoiceStudioController {
  private state: VoiceRuntimeState = {
    settings: loadSettings(),
    playbackState: 'idle',
    activeClipId: null,
    playbackError: null,
    listeningState: 'idle',
    activeMicId: null,
    listeningMode: null,
    interimTranscript: '',
    lastHeardCommand: null,
    micError: null,
    recordingSeconds: 0,
  };

  private audioElement: HTMLAudioElement | null = null;
  private ttsAbortController: AbortController | null = null;
  private ttsCache = new Map<string, string>();

  // Speech recognition & recorder refs
  private recognition: any = null;
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private recordedChunks: Blob[] = [];
  private recordTimer: number | null = null;
  private commandAutoStopTimer: number | null = null;
  private activeListenCallbacks: ListenCallbacks | null = null;
  private manualStopRequested = false;

  public getState(): VoiceRuntimeState {
    return this.state;
  }

  private emit(partial: Partial<VoiceRuntimeState>) {
    this.state = { ...this.state, ...partial };
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(VOICE_STATE_EVENT, { detail: this.state }));
    }
  }

  public updateSettings(patch: Partial<VoiceStudioSettings>): VoiceStudioSettings {
    const next: VoiceStudioSettings = { ...this.state.settings, ...patch };
    saveSettings(next);
    if (this.audioElement && patch.rate) {
      this.audioElement.playbackRate = next.rate;
    }
    this.emit({ settings: next, playbackError: null, micError: null });
    return next;
  }

  public setEngine(engine: VoiceEngineMode) {
    this.stopSpeaking();
    this.updateSettings({ engine });
  }

  public toggleAutoRead(): boolean {
    const next = !this.state.settings.autoRead;
    this.updateSettings({ autoRead: next });
    return next;
  }

  public clearErrors() {
    this.emit({ playbackError: null, micError: null });
  }

  public setCommandFeedback(label: string) {
    this.emit({ lastHeardCommand: label });
    window.setTimeout(() => {
      if (this.state.lastHeardCommand === label) {
        this.emit({ lastHeardCommand: null });
      }
    }, 2400);
  }

  public stopSpeaking() {
    if (this.ttsAbortController) {
      this.ttsAbortController.abort();
      this.ttsAbortController = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.audioElement) {
      try {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
        this.audioElement.src = '';
      } catch {
        // ignore
      }
      this.audioElement = null;
    }
    if (this.state.playbackState !== 'idle' || this.state.activeClipId !== null) {
      this.emit({
        playbackState: 'idle',
        activeClipId: null,
        playbackError: null,
      });
    }
  }

  public async speak(
    clipId: string,
    rawText: string,
    options?: { style?: string; onEnd?: () => void; toggleIfActive?: boolean }
  ): Promise<void> {
    const toggleIfActive = options?.toggleIfActive ?? true;
    if (
      toggleIfActive &&
      this.state.activeClipId === clipId &&
      (this.state.playbackState === 'playing' || this.state.playbackState === 'loading')
    ) {
      this.stopSpeaking();
      return;
    }

    const spokenText = normalizeLegalSpeech(rawText);
    if (!spokenText) return;

    this.stopSpeaking();

    if (this.state.settings.engine === 'ai') {
      await this.speakWithAi(clipId, spokenText, options?.style, options?.onEnd);
    } else {
      this.speakWithBrowser(clipId, spokenText, options?.onEnd);
    }
  }

  private speakWithBrowser(clipId: string, spokenText: string, onEnd?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.emit({
        playbackState: 'error',
        activeClipId: null,
        playbackError: 'Browser speech synthesis is unavailable on this device. Switch to AI Voice.',
      });
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spokenText);
      const voice = pickBestBrowserVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'en-IN';
      }
      utterance.rate = this.state.settings.rate;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        this.emit({
          playbackState: 'playing',
          activeClipId: clipId,
          playbackError: null,
        });
      };

      utterance.onend = () => {
        if (this.state.activeClipId === clipId) {
          this.emit({ playbackState: 'idle', activeClipId: null });
          if (onEnd) onEnd();
        }
      };

      utterance.onerror = (ev) => {
        // 'interrupted' / 'canceled' happen normally when user clicks Stop or switches clips
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        if (this.state.activeClipId === clipId) {
          this.emit({
            playbackState: 'error',
            activeClipId: null,
            playbackError: 'Browser voice could not play audio. Tap again or switch to AI Voice.',
          });
        }
      };

      this.emit({
        playbackState: 'playing',
        activeClipId: clipId,
        playbackError: null,
      });
      window.speechSynthesis.speak(utterance);
    } catch {
      this.emit({
        playbackState: 'error',
        activeClipId: null,
        playbackError: 'Failed to start browser speech playback.',
      });
    }
  }

  private async speakWithAi(
    clipId: string,
    spokenText: string,
    style?: string,
    onEnd?: () => void
  ) {
    const voiceName = this.state.settings.aiVoiceName;
    const cacheKey = `${voiceName}::${spokenText}`;

    this.emit({
      playbackState: 'loading',
      activeClipId: clipId,
      playbackError: null,
    });

    try {
      let audioBase64 = this.ttsCache.get(cacheKey);
      if (!audioBase64) {
        const controller = new AbortController();
        this.ttsAbortController = controller;

        const resp = await fetch('/api/voice/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: spokenText,
            voiceName,
            style,
          }),
          signal: controller.signal,
        });

        const data = (await resp.json().catch(() => ({}))) as {
          audioBase64?: string;
          error?: string;
        };

        if (!resp.ok || !data.audioBase64) {
          throw new Error(data.error || `AI Voice failed (HTTP ${resp.status}).`);
        }

        audioBase64 = data.audioBase64;

        // LRU-style cap on cached WAV clips
        if (this.ttsCache.size >= MAX_AUDIO_CACHE_ENTRIES) {
          const oldestKey = this.ttsCache.keys().next().value;
          if (oldestKey) this.ttsCache.delete(oldestKey);
        }
        this.ttsCache.set(cacheKey, audioBase64);
      }

      // Guard if user already stopped or switched clips while fetching
      if (this.state.activeClipId !== clipId) return;

      const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);
      audio.playbackRate = this.state.settings.rate;
      this.audioElement = audio;

      audio.onended = () => {
        if (this.state.activeClipId === clipId) {
          this.audioElement = null;
          this.emit({ playbackState: 'idle', activeClipId: null });
          if (onEnd) onEnd();
        }
      };

      audio.onerror = () => {
        if (this.state.activeClipId === clipId) {
          this.audioElement = null;
          this.emit({
            playbackState: 'error',
            activeClipId: null,
            playbackError: 'Could not decode AI audio clip. Try Instant Browser Voice.',
          });
        }
      };

      await audio.play();
      if (this.state.activeClipId === clipId) {
        this.emit({ playbackState: 'playing', activeClipId: clipId, playbackError: null });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (this.state.activeClipId === clipId) {
        const msg = err instanceof Error ? err.message : 'AI Voice playback failed.';
        this.emit({
          playbackState: 'error',
          activeClipId: null,
          playbackError: msg,
        });
      }
    }
  }

  public stopListening() {
    this.manualStopRequested = true;
    if (this.commandAutoStopTimer) {
      window.clearTimeout(this.commandAutoStopTimer);
      this.commandAutoStopTimer = null;
    }
    if (this.recordTimer) {
      window.clearInterval(this.recordTimer);
      this.recordTimer = null;
    }

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
        return; // mediaRecorder.onstop will finish transcribing & clean up
      } catch {
        // fall through to cleanup
      }
    }

    this.releaseMediaStream();
    this.activeListenCallbacks = null;
    this.emit({
      listeningState: 'idle',
      activeMicId: null,
      listeningMode: null,
      interimTranscript: '',
      recordingSeconds: 0,
    });
  }

  public cancelListening() {
    this.manualStopRequested = true;
    this.activeListenCallbacks = null;
    if (this.commandAutoStopTimer) {
      window.clearTimeout(this.commandAutoStopTimer);
      this.commandAutoStopTimer = null;
    }
    if (this.recordTimer) {
      window.clearInterval(this.recordTimer);
      this.recordTimer = null;
    }
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    if (this.mediaRecorder) {
      this.mediaRecorder.onstop = null;
      try {
        if (this.mediaRecorder.state !== 'inactive') this.mediaRecorder.stop();
      } catch {
        // ignore
      }
      this.mediaRecorder = null;
    }
    this.releaseMediaStream();
    this.emit({
      listeningState: 'idle',
      activeMicId: null,
      listeningMode: null,
      interimTranscript: '',
      recordingSeconds: 0,
    });
  }

  private releaseMediaStream() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
  }

  public async toggleListening(callbacks: ListenCallbacks): Promise<void> {
    if (
      this.state.activeMicId === callbacks.micId &&
      this.state.listeningState === 'listening'
    ) {
      this.stopListening();
      return;
    }

    // Stop active speech so the mic does not pick up our own voice
    this.stopSpeaking();
    this.cancelListening();

    this.manualStopRequested = false;
    this.activeListenCallbacks = callbacks;

    const useAiTranscribe =
      this.state.settings.engine === 'ai' || !hasBrowserSpeechRecognition();

    if (useAiTranscribe) {
      await this.startMediaRecorderTranscribe(callbacks);
    } else {
      this.startBrowserRecognition(callbacks);
    }
  }

  private startBrowserRecognition(callbacks: ListenCallbacks) {
    const win = window as unknown as {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      void this.startMediaRecorderTranscribe(callbacks);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-IN';
      rec.interimResults = true;
      rec.maxAlternatives = 2;
      rec.continuous = callbacks.mode === 'dictation';
      this.recognition = rec;

      const startedAt = Date.now();
      this.recordTimer = window.setInterval(() => {
        this.emit({ recordingSeconds: Math.floor((Date.now() - startedAt) / 1000) });
      }, 500);

      rec.onstart = () => {
        this.emit({
          listeningState: 'listening',
          activeMicId: callbacks.micId,
          listeningMode: callbacks.mode,
          interimTranscript: '',
          micError: null,
          recordingSeconds: 0,
        });
      };

      rec.onresult = (event: any) => {
        let interim = '';
        let finalChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? '';
          if (res.isFinal) {
            finalChunk += `${text} `;
          } else {
            interim += text;
          }
        }

        if (interim) {
          this.emit({ interimTranscript: interim.trim() });
          if (callbacks.onInterimTranscript) callbacks.onInterimTranscript(interim.trim());
        }

        if (finalChunk.trim()) {
          const cleanFinal = finalChunk.trim();
          this.emit({ interimTranscript: '' });
          callbacks.onFinalTranscript(cleanFinal);

          if (callbacks.mode === 'command') {
            const cmd = parseQuizVoiceCommand(cleanFinal);
            if (cmd) {
              this.setCommandFeedback(cmd.label);
              if (callbacks.onCommandDetected) callbacks.onCommandDetected(cmd, cleanFinal);
            } else {
              this.emit({
                micError: `Heard "${cleanFinal}" — say Option A/B/C/D, Next, Repeat, or Play Answer.`,
              });
            }
            this.stopListening();
          }
        }
      };

      rec.onerror = (event: any) => {
        const code = event?.error;
        if (code === 'aborted' || (code === 'no-speech' && this.manualStopRequested)) return;

        let msg = 'Voice recognition paused. Tap Mic to try again.';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          msg = 'Microphone permission blocked. Allow microphone access in your browser to use Voice-to-Text.';
        } else if (code === 'no-speech') {
          msg = 'No speech detected. Tap Mic and speak clearly near your microphone.';
        } else if (code === 'network') {
          msg = 'Browser speech network error. Try switching to AI Voice for recording transcription.';
        }

        this.cancelListening();
        this.emit({ listeningState: 'error', micError: msg });
      };

      rec.onend = () => {
        if (this.recordTimer) {
          window.clearInterval(this.recordTimer);
          this.recordTimer = null;
        }
        if (this.state.listeningState === 'listening') {
          this.emit({
            listeningState: 'idle',
            activeMicId: null,
            listeningMode: null,
            interimTranscript: '',
            recordingSeconds: 0,
          });
        }
        this.recognition = null;
      };

      rec.start();
    } catch {
      this.cancelListening();
      this.emit({
        listeningState: 'error',
        micError: 'Could not start voice recognition on this browser.',
      });
    }
  }

  private async startMediaRecorderTranscribe(callbacks: ListenCallbacks) {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      this.emit({
        listeningState: 'error',
        activeMicId: null,
        micError: 'Microphone recording is not supported in this browser.',
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;
      this.recordedChunks = [];

      const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime =
        mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      this.mediaRecorder = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          this.recordedChunks.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        if (this.recordTimer) {
          window.clearInterval(this.recordTimer);
          this.recordTimer = null;
        }
        if (this.commandAutoStopTimer) {
          window.clearTimeout(this.commandAutoStopTimer);
          this.commandAutoStopTimer = null;
        }

        const cb = this.activeListenCallbacks;
        const chunks = [...this.recordedChunks];
        const finalMime = recorder.mimeType || chosenMime || 'audio/webm';
        this.recordedChunks = [];
        this.mediaRecorder = null;
        this.releaseMediaStream();

        if (!cb || chunks.length === 0) {
          this.emit({
            listeningState: 'idle',
            activeMicId: null,
            listeningMode: null,
            recordingSeconds: 0,
          });
          return;
        }

        this.emit({
          listeningState: 'transcribing',
          activeMicId: cb.micId,
          interimTranscript: 'Transcribing with AI Studio Voice…',
        });

        try {
          const blob = new Blob(chunks, { type: finalMime });
          const audioBase64 = await blobToBase64(blob);
          const resp = await fetch('/api/voice/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64,
              mimeType: finalMime,
              mode: cb.mode,
            }),
          });

          const data = (await resp.json().catch(() => ({}))) as {
            transcript?: string;
            error?: string;
          };

          if (!resp.ok) {
            throw new Error(data.error || `Transcription failed (HTTP ${resp.status}).`);
          }

          const transcript = (data.transcript ?? '').trim();
          this.emit({
            listeningState: 'idle',
            activeMicId: null,
            listeningMode: null,
            interimTranscript: '',
            micError: null,
            recordingSeconds: 0,
          });

          if (!transcript) {
            this.emit({
              micError: 'No speech heard in clip. Tap Mic and speak clearly.',
            });
            return;
          }

          cb.onFinalTranscript(transcript);
          if (cb.mode === 'command') {
            const cmd = parseQuizVoiceCommand(transcript);
            if (cmd) {
              this.setCommandFeedback(cmd.label);
              if (cb.onCommandDetected) cb.onCommandDetected(cmd, transcript);
            } else {
              this.emit({
                micError: `Heard "${transcript}" — say Option A/B/C/D, Next, Repeat, or Play Answer.`,
              });
            }
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'AI audio transcription failed.';
          this.emit({
            listeningState: 'error',
            activeMicId: null,
            listeningMode: null,
            interimTranscript: '',
            micError: msg,
            recordingSeconds: 0,
          });
        }
      };

      const startedAt = Date.now();
      this.recordTimer = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        this.emit({ recordingSeconds: elapsed });
        if (elapsed >= 95 && this.mediaRecorder && this.mediaRecorder.state === 'recording') {
          this.stopListening();
        }
      }, 500);

      this.emit({
        listeningState: 'listening',
        activeMicId: callbacks.micId,
        listeningMode: callbacks.mode,
        interimTranscript:
          callbacks.mode === 'command'
            ? 'Speak command (auto-stops in 4s or tap Mic)…'
            : 'Recording oral answer — tap Stop when done…',
        micError: null,
        recordingSeconds: 0,
      });

      recorder.start();

      // In command mode, auto-stop cleanly after 4.5s so hands-free commands feel snappy
      if (callbacks.mode === 'command') {
        this.commandAutoStopTimer = window.setTimeout(() => {
          if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.stopListening();
          }
        }, 4500);
      }
    } catch (err) {
      this.releaseMediaStream();
      const raw = err instanceof Error ? err.message : '';
      const msg = /denied|notallowed|permission/i.test(raw)
        ? 'Microphone permission denied. Allow microphone access in your browser settings.'
        : 'Could not access microphone on this device.';
      this.emit({
        listeningState: 'error',
        activeMicId: null,
        listeningMode: null,
        micError: msg,
      });
    }
  }
}

export const voiceStudio = new UnifiedVoiceStudioController();

export function useVoiceStudioState(): VoiceRuntimeState {
  const [state, setState] = useState<VoiceRuntimeState>(() => voiceStudio.getState());

  useEffect(() => {
    const sync = () => setState(voiceStudio.getState());
    window.addEventListener(VOICE_STATE_EVENT, sync);
    // Warm up speechSynthesis voice list on mount
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => window.removeEventListener(VOICE_STATE_EVENT, sync);
  }, []);

  return state;
}
