/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable Hybrid Voice-to-Text & Question/Answer Audio Controls
 * Supports both 'glass' (Mobile KBC Liquid Glass) and 'anime' (2D Cel-Shaded Arena/Dojo) variants.
 * Enforces >=44px mobile touch hitboxes, single-line labels, explicit status labels, and inline error recovery.
 */

import React, { useState } from 'react';
import {
  Volume2,
  Square,
  Mic,
  MicOff,
  Loader2,
  Sparkles,
  SlidersHorizontal,
  Radio,
  Copy,
  Check,
  Trash2,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  AI_VOICE_PERSONAS,
  AiVoicePersona,
  PLAYBACK_RATES,
  QuizVoiceCommand,
  VoicePlaybackRate,
  useVoiceStudioState,
  voiceStudio,
} from '../services/voiceStudio';
import { countWords, extractDetectedStatutes } from '../services/voiceNotesStorage';

export interface VoiceSpeakButtonProps {
  clipId: string;
  text: string;
  label?: string;
  activeLabel?: string;
  stylePrompt?: string;
  variant?: 'glass' | 'anime';
  size?: 'sm' | 'md';
  className?: string;
}

export const VoiceSpeakButton: React.FC<VoiceSpeakButtonProps> = ({
  clipId,
  text,
  label = 'Listen',
  activeLabel = 'Stop',
  stylePrompt,
  variant = 'anime',
  size = 'md',
  className = '',
}) => {
  const voice = useVoiceStudioState();
  const isThisClip = voice.activeClipId === clipId;
  const isLoading = isThisClip && voice.playbackState === 'loading';
  const isPlaying = isThisClip && voice.playbackState === 'playing';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    void voiceStudio.speak(clipId, text, { style: stylePrompt, toggleIfActive: true });
  };

  const baseStyle =
    variant === 'glass'
      ? isPlaying || isLoading
        ? 'bg-sky-500/25 border-sky-400 text-sky-100'
        : 'bg-white/[0.07] hover:bg-white/[0.13] border-white/15 text-slate-100'
      : isPlaying || isLoading
      ? 'bg-[#38BDF8] text-black border-2 border-black shadow-[2px_2px_0px_#000]'
      : 'bg-slate-900 hover:bg-slate-800 text-sky-200 border-2 border-black shadow-[2px_2px_0px_#000]';

  const sizeClass =
    size === 'sm'
      ? 'min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs'
      : 'min-h-[44px] px-3.5 py-2 text-xs';

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border font-bold whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] transition-all ${sizeClass} ${baseStyle} ${className}`}
      aria-label={isPlaying ? activeLabel : label}
      title={
        voice.settings.engine === 'ai'
          ? `${label} (AI Studio Voice: ${voice.settings.aiVoiceName})`
          : `${label} (Instant Browser Voice)`
      }
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : isPlaying ? (
        <Square className="w-3.5 h-3.5 fill-current shrink-0" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>{isLoading ? 'Loading…' : isPlaying ? activeLabel : label}</span>
    </button>
  );
};

export interface VoiceQuizStripProps {
  contextId: string;
  questionClipId: string;
  questionText: string;
  answerClipId?: string;
  answerText?: string;
  showAnswerButton?: boolean;
  answerButtonLabel?: string;
  commandHint?: string;
  variant?: 'glass' | 'anime';
  onCommand: (cmd: QuizVoiceCommand, rawTranscript: string) => void;
}

export const VoiceQuizStrip: React.FC<VoiceQuizStripProps> = ({
  contextId,
  questionClipId,
  questionText,
  answerClipId,
  answerText,
  showAnswerButton = true,
  answerButtonLabel = 'Play Answer',
  commandHint = 'Say "Option A–D", "Next", "Repeat", or "Play Answer"',
  variant = 'glass',
  onCommand,
}) => {
  const voice = useVoiceStudioState();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const micId = `quiz-mic-${contextId}`;
  const isListeningHere =
    voice.activeMicId === micId &&
    (voice.listeningState === 'listening' || voice.listeningState === 'transcribing');
  const isTranscribingHere =
    voice.activeMicId === micId && voice.listeningState === 'transcribing';

  const handleToggleMic = () => {
    void voiceStudio.toggleListening({
      micId,
      mode: 'command',
      onFinalTranscript: () => {
        // handled via onCommandDetected
      },
      onCommandDetected: (cmd, raw) => {
        onCommand(cmd, raw);
      },
    });
  };

  const surfaceClass =
    variant === 'glass'
      ? 'bg-white/[0.04] border border-white/12 rounded-2xl p-2.5'
      : 'bg-slate-950 border-2 border-black shadow-[3px_3px_0px_#000] rounded-xl p-2.5';

  const btnNeutral =
    variant === 'glass'
      ? 'bg-white/[0.07] hover:bg-white/[0.13] border border-white/15 text-slate-200'
      : 'bg-slate-900 hover:bg-slate-800 border-2 border-black shadow-[2px_2px_0px_#000] text-slate-100';

  const activeError = voice.playbackError || voice.micError;

  return (
    <div className={`${surfaceClass} space-y-2`}>
      {/* Primary Single-Row Thumb Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Play Question */}
          <VoiceSpeakButton
            clipId={questionClipId}
            text={questionText}
            label="Play Q"
            activeLabel="Stop Q"
            variant={variant}
            size="sm"
          />

          {/* Play Answer / Rule on demand */}
          {showAnswerButton && answerClipId && answerText && (
            <VoiceSpeakButton
              clipId={answerClipId}
              text={answerText}
              label={answerButtonLabel}
              activeLabel="Stop Ans"
              variant={variant}
              size="sm"
            />
          )}

          {/* Hands-Free Voice Command Mic */}
          <button
            type="button"
            onClick={handleToggleMic}
            className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] transition-all ${
              isListeningHere
                ? 'bg-rose-500 text-white border-2 border-rose-300 shadow-lg shadow-rose-500/30'
                : btnNeutral
            }`}
            title={commandHint}
            aria-label={isListeningHere ? 'Stop listening for voice command' : 'Speak voice command'}
          >
            {isTranscribingHere ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : isListeningHere ? (
              <MicOff className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Mic className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            )}
            <span>
              {isTranscribingHere
                ? 'Transcribing…'
                : isListeningHere
                ? `Listening (${voice.recordingSeconds}s)`
                : 'Voice Cmd'}
            </span>
          </button>
        </div>

        {/* Right Controls: Auto-Read + Engine / Speed Settings */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => voiceStudio.toggleAutoRead()}
            className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-mono-code font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              voice.settings.autoRead
                ? variant === 'glass'
                  ? 'bg-emerald-500/25 border border-emerald-400/60 text-emerald-200'
                  : 'bg-[#22C55E] text-black border-2 border-black shadow-[2px_2px_0px_#000]'
                : btnNeutral
            }`}
            title="Automatically read new questions and revealed answers aloud"
          >
            <Radio className="w-3.5 h-3.5 shrink-0" />
            <span>Auto-Read: {voice.settings.autoRead ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl text-[11px] font-mono-code font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              voice.settings.engine === 'ai'
                ? variant === 'glass'
                  ? 'bg-purple-500/25 border border-purple-400/60 text-purple-200'
                  : 'bg-purple-600 text-white border-2 border-black shadow-[2px_2px_0px_#000]'
                : btnNeutral
            }`}
            title="Switch between Instant Browser Voice and AI Studio Voice, or adjust playback speed"
          >
            {voice.settings.engine === 'ai' ? (
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="tabular-nums">
              {voice.settings.engine === 'ai' ? 'AI' : 'Fast'} · {voice.settings.rate}x
            </span>
          </button>
        </div>
      </div>

      {/* Live Voice Feedback / Recognized Command / Interim Transcript */}
      {(isListeningHere || voice.lastHeardCommand) && (
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/10 text-[11px] font-mono-code">
          <span className="text-slate-200 truncate">
            {voice.lastHeardCommand ? (
              <span className="text-emerald-300 font-bold">
                Heard command: {voice.lastHeardCommand}
              </span>
            ) : voice.interimTranscript ? (
              <span className="text-sky-200">Hearing: &ldquo;{voice.interimTranscript}&rdquo;</span>
            ) : (
              <span className="text-slate-300">{commandHint}</span>
            )}
          </span>
          {isListeningHere && (
            <button
              type="button"
              onClick={() => voiceStudio.stopListening()}
              className="text-rose-300 hover:text-white font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      )}

      {/* Compact Inline Voice Settings Drawer (Hybrid Engine + Speed + AI Persona) */}
      {settingsOpen && (
        <div className="p-3 rounded-xl bg-[#090D16] border border-white/15 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-code text-[11px] font-bold text-slate-300">
              Voice Engine &amp; Speed
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close voice settings"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Engine Selector */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10">
            <button
              type="button"
              onClick={() => voiceStudio.setEngine('browser')}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                voice.settings.engine === 'browser'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Instant Browser (Default)
            </button>
            <button
              type="button"
              onClick={() => voiceStudio.setEngine('ai')}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                voice.settings.engine === 'ai'
                  ? 'bg-purple-500 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>AI Studio Voice</span>
            </button>
          </div>

          {/* Speed Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400 font-mono-code">Speed:</span>
            <div className="flex items-center gap-1">
              {PLAYBACK_RATES.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => voiceStudio.updateSettings({ rate: rate as VoicePlaybackRate })}
                  className={`min-h-[34px] px-2.5 rounded-lg font-mono-code text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                    voice.settings.rate === rate
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/[0.06] text-slate-300 hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* AI Voice Persona (only when AI Voice active) */}
          {voice.settings.engine === 'ai' && (
            <div className="space-y-1.5 pt-1 border-t border-white/10">
              <div className="text-[11px] text-slate-400 font-mono-code">
                AI Narrator Persona (Gemini Neural TTS):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AI_VOICE_PERSONAS.map((persona) => (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() =>
                      voiceStudio.updateSettings({ aiVoiceName: persona.id as AiVoicePersona })
                    }
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                      voice.settings.aiVoiceName === persona.id
                        ? 'bg-purple-500 text-white'
                        : 'bg-white/[0.06] text-slate-300 hover:text-white'
                    }`}
                  >
                    {persona.label} · {persona.tone}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="text-[11px] text-slate-400 leading-snug pt-0.5">
            {commandHint}
          </div>
        </div>
      )}

      {/* Explicit Error Bar with One-Tap Fallback Recovery */}
      {activeError && (
        <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/45 text-[11px] text-rose-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-1.5 min-w-0 flex-1">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span className="leading-snug">{activeError}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {voice.settings.engine === 'ai' && (
              <button
                type="button"
                onClick={() => {
                  voiceStudio.setEngine('browser');
                  voiceStudio.clearErrors();
                }}
                className="px-2.5 py-1 rounded-lg bg-sky-400 text-slate-950 font-bold text-[10px] whitespace-nowrap cursor-pointer"
              >
                Switch to Browser Voice
              </button>
            )}
            <button
              type="button"
              onClick={() => voiceStudio.clearErrors()}
              className="p-1 rounded-lg bg-white/10 text-rose-200 hover:text-white cursor-pointer"
              aria-label="Dismiss voice notice"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export interface VoiceDictationPadProps {
  padId: string;
  title: string;
  subtitle?: string;
  placeholder: string;
  value: string;
  onChange: (nextText: string) => void;
  showStatuteScanner?: boolean;
  onStartDictation?: () => void;
  onStopDictation?: (durationSec: number) => void;
}

export const VoiceDictationPad: React.FC<VoiceDictationPadProps> = ({
  padId,
  title,
  subtitle,
  placeholder,
  value,
  onChange,
  showStatuteScanner = true,
  onStartDictation,
  onStopDictation,
}) => {
  const voice = useVoiceStudioState();
  const [copied, setCopied] = useState(false);
  const latestValueRef = React.useRef(value);
  latestValueRef.current = value;

  const micId = `dictation-${padId}`;
  const isListeningHere =
    voice.activeMicId === micId && voice.listeningState === 'listening';
  const isTranscribingHere =
    voice.activeMicId === micId && voice.listeningState === 'transcribing';

  const words = countWords(value);
  const statutes = showStatuteScanner ? extractDetectedStatutes(value) : [];

  const handleToggleDictate = () => {
    if (isListeningHere) {
      const elapsed = voice.recordingSeconds;
      voiceStudio.stopListening();
      if (onStopDictation) onStopDictation(elapsed);
      return;
    }

    if (onStartDictation) onStartDictation();
    void voiceStudio.toggleListening({
      micId,
      mode: 'dictation',
      onFinalTranscript: (chunk) => {
        const current = latestValueRef.current.trim();
        const combined = current ? `${current} ${chunk}` : chunk;
        latestValueRef.current = combined;
        onChange(combined);
      },
    });
  };

  const handleCopy = async () => {
    if (!value.trim() || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-[#0C1220] border-2 border-black shadow-[4px_4px_0px_#000] space-y-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-extrabold text-white">{title}</h4>
          {subtitle && (
            <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Quick Engine Switcher */}
          <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => voiceStudio.setEngine('browser')}
              className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                voice.settings.engine === 'browser'
                  ? 'bg-sky-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Live Browser
            </button>
            <button
              type="button"
              onClick={() => voiceStudio.setEngine('ai')}
              className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                voice.settings.engine === 'ai'
                  ? 'bg-purple-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>AI Transcribe</span>
            </button>
          </div>

          {/* Primary Start / Stop Dictation CTA */}
          <button
            type="button"
            disabled={isTranscribingHere}
            onClick={handleToggleDictate}
            className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer border-2 border-black shadow-[2px_2px_0px_#000] transition-all disabled:opacity-60 ${
              isListeningHere
                ? 'bg-[#EF4444] text-white'
                : 'bg-[#FACC15] hover:bg-yellow-300 text-black'
            }`}
          >
            {isTranscribingHere ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : isListeningHere ? (
              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
            ) : (
              <Mic className="w-4 h-4 shrink-0" />
            )}
            <span className="tabular-nums">
              {isTranscribingHere
                ? 'Transcribing…'
                : isListeningHere
                ? `Stop (${voice.recordingSeconds}s)`
                : 'Start Voice-to-Text'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Interim Speech Stream Indicator */}
      {(isListeningHere || isTranscribingHere) && (
        <div className="px-3 py-2 rounded-xl bg-slate-950 border border-rose-500/40 text-xs text-sky-200 font-mono-code">
          {voice.interimTranscript || 'Listening… speak clearly into your microphone.'}
        </div>
      )}

      {/* Editable Transcript Area */}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder={placeholder}
        className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-sky-400 focus:outline-none p-3 text-sm text-slate-100 placeholder:text-slate-500 leading-relaxed resize-y"
      />

      {/* Footer Metadata (Clean Unboxed Separators) + Playback / Utility Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-code text-slate-400">
          <span className="tabular-nums text-slate-200 font-semibold">{words} words</span>
          {statutes.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-300 font-semibold">
                Cited: {statutes.join(', ')}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {value.trim().length > 0 && (
            <>
              <VoiceSpeakButton
                clipId={`play-dictation-${padId}`}
                text={value}
                label="Play Back"
                activeLabel="Stop"
                variant="anime"
                size="sm"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border-2 border-black shadow-[2px_2px_0px_#000] text-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950 border-2 border-black shadow-[2px_2px_0px_#000] text-rose-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title="Clear transcript"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline Error Notice */}
      {voice.micError && (
        <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/45 text-[11px] text-rose-100 flex items-center justify-between gap-2">
          <div className="flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
            <span>{voice.micError}</span>
          </div>
          <button
            type="button"
            onClick={() => voiceStudio.clearErrors()}
            className="p-1 text-rose-200 hover:text-white cursor-pointer"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
