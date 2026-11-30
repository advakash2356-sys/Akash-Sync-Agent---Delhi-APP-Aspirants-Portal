/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mic,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  Sparkles,
  AlertTriangle,
  Scale,
  ThumbsUp,
  Wrench,
} from 'lucide-react';
import { VivaRating } from '../types';
import {
  PROSECUTOR_VIVA_QUESTIONS,
  VIVA_FRAMING_CHECKLIST,
  getVivaRatings,
  saveVivaRating,
  VivaRatingsMap,
  VIVA_RATINGS_UPDATED_EVENT,
} from '../services/vivaDojoData';
import { voiceStudio } from '../services/voiceStudio';
import {
  getVivaTranscripts,
  saveVivaTranscript,
  VivaTranscriptMap,
} from '../services/voiceNotesStorage';
import { VoiceDictationPad, VoiceSpeakButton } from './VoiceStudioControls';

interface VivaDojoModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
  initialQuestionId?: string;
}

const VIVA_TIMER_SECONDS = 90;

export const VivaDojoModal: React.FC<VivaDojoModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  initialQuestionId,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(() => {
    if (initialQuestionId) {
      const idx = PROSECUTOR_VIVA_QUESTIONS.findIndex(q => q.id === initialQuestionId);
      if (idx >= 0) return idx;
    }
    return 0;
  });

  const [secondsLeft, setSecondsLeft] = useState<number>(VIVA_TIMER_SECONDS);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [showModelPoints, setShowModelPoints] = useState<boolean>(false);
  const [ratings, setRatings] = useState<VivaRatingsMap>(() => getVivaRatings(userEmail));
  const [transcripts, setTranscripts] = useState<VivaTranscriptMap>(() =>
    getVivaTranscripts(userEmail)
  );

  useEffect(() => {
    if (isOpen && initialQuestionId) {
      const idx = PROSECUTOR_VIVA_QUESTIONS.findIndex(q => q.id === initialQuestionId);
      if (idx >= 0) setActiveIdx(idx);
    }
  }, [isOpen, initialQuestionId]);

  useEffect(() => {
    setRatings(getVivaRatings(userEmail));
    setTranscripts(getVivaTranscripts(userEmail));
    const handleSync = () => setRatings(getVivaRatings(userEmail));
    window.addEventListener(VIVA_RATINGS_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(VIVA_RATINGS_UPDATED_EVENT, handleSync);
  }, [userEmail, isOpen]);

  // Stop voice & mic cleanly on close or unmount
  useEffect(() => {
    if (!isOpen) {
      voiceStudio.stopSpeaking();
      voiceStudio.cancelListening();
    }
    return () => {
      voiceStudio.stopSpeaking();
      voiceStudio.cancelListening();
    };
  }, [isOpen]);

  // Reset per-question timer & checklist when switching question
  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(VIVA_TIMER_SECONDS);
    setCheckedSteps([]);
    setShowModelPoints(false);
    voiceStudio.stopSpeaking();
    voiceStudio.cancelListening();
  }, [activeIdx]);

  // 90-Second Oral Response Timer
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  if (!isOpen) return null;

  const activeQ = PROSECUTOR_VIVA_QUESTIONS[activeIdx] || PROSECUTOR_VIVA_QUESTIONS[0];
  const currentRating = ratings[activeQ.id]?.rating;
  const crispCount = PROSECUTOR_VIVA_QUESTIONS.filter(q => ratings[q.id]?.rating === 'crisp').length;

  const handleToggleStep = (stepNum: number) => {
    setCheckedSteps(prev =>
      prev.includes(stepNum) ? prev.filter(s => s !== stepNum) : [...prev, stepNum]
    );
  };

  const handleRate = (rating: VivaRating) => {
    const updated = saveVivaRating(userEmail, activeQ.id, rating);
    setRatings(updated);
  };

  const activeTranscript = transcripts[activeQ.id]?.transcript ?? '';

  const handleUpdateTranscript = (nextText: string, durationSec = 0) => {
    const updated = saveVivaTranscript(userEmail, activeQ.id, nextText, durationSec);
    setTranscripts(updated);
  };

  const boardQuestionSpeech = `UPSC Board Question ${activeQ.number}, ${activeQ.category}, ${activeQ.statuteRef}. ${activeQ.question}`;

  const modelAnswerSpeech = `Model prosecutorial answer for ${activeQ.statuteRef}. ${activeQ.modelAnswerPoints
    .map((pt, i) => `Point ${i + 1}: ${pt}`)
    .join('. ')}. Closing Prosecutor Stance: ${activeQ.prosecutorStance}. Board trap to avoid: ${activeQ.trapWarning}`;

  const progressPct = Math.round((secondsLeft / VIVA_TIMER_SECONDS) * 100);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-5xl max-h-[90vh] rounded-2xl bg-[#090D16] anime-card-phase flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#0D1320] border-b-2 border-black flex items-center justify-between gap-4 scouter-scanline-bar">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/50 flex items-center justify-center text-red-400">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base md:text-lg font-extrabold text-white font-serif-legal">
                  Prosecutor Viva Dojo (25% Merit Interview)
                </h2>
                <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-full bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/40">
                  12 CORE BOARD QUESTIONS &bull; {crispCount}/12 CRISP
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono-code mt-0.5">
                90-second structured oral drill &bull; Issue &rarr; Exact Section &rarr; Proviso/Precedent &rarr; Prosecutor&apos;s Stance
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Split: Left 12-Question Selector | Right Active Oral Drill */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          {/* Left Sidebar: 12 Core Prosecutorial Board Questions */}
          <div className="md:w-72 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950/70 overflow-y-auto p-3 space-y-1.5 max-h-44 md:max-h-none">
            {PROSECUTOR_VIVA_QUESTIONS.map((q, idx) => {
              const isSelected = idx === activeIdx;
              const qRating = ratings[q.id]?.rating;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-red-950/35 border-red-500/60 text-white'
                      : 'bg-zinc-900/60 border-zinc-800/80 text-zinc-400 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono-code font-bold text-red-400">
                      Q{String(q.number).padStart(2, '0')} &bull; {q.statuteRef}
                    </div>
                    <div className="text-xs font-semibold truncate mt-0.5">{q.category}</div>
                    {transcripts[q.id]?.transcript?.trim() && (
                      <div className="text-[10px] font-mono-code text-sky-400 mt-0.5">
                        Spoken note ({transcripts[q.id].wordCount}w)
                      </div>
                    )}
                  </div>
                  {qRating === 'crisp' && (
                    <span className="shrink-0 text-[9px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      CRISP
                    </span>
                  )}
                  {qRating === 'needs_sharpening' && (
                    <span className="shrink-0 text-[9px] font-mono-code font-bold px-1.5 py-0.5 rounded bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/40">
                      SHARPEN
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Main Oral Drill Workspace */}
          <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-5">
            {/* 90-Second Oral Response Timer */}
            <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
                      secondsLeft <= 20
                        ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444] animate-pulse'
                        : 'bg-zinc-950 border-zinc-700 text-[#FACC15]'
                    }`}
                  >
                    <Timer className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold font-mono-code text-white">
                      90-SECOND UPSC BOARD RESPONSE TIMER
                    </div>
                    <div className="text-[11px] font-mono-code text-zinc-400">
                      Speak aloud cleanly; aim to conclude all 4 framing pillars within 90s
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-xl font-mono-code text-sm font-black border ${
                      secondsLeft <= 20
                        ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]'
                        : 'bg-zinc-950 border-zinc-700 text-white'
                    }`}
                  >
                    {secondsLeft}s / 90s
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning(r => !r)}
                    className="px-3 py-1.5 rounded-xl bg-[#EF4444] hover:bg-red-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer anime-btn-sm"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timerRunning ? 'Pause' : 'Start 90s'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(VIVA_TIMER_SECONDS);
                    }}
                    className="p-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-zinc-200 cursor-pointer anime-btn-sm"
                    title="Reset 90-second timer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="w-full h-2 bg-zinc-950 overflow-hidden border-2 border-black">
                <div
                  className={`h-full transition-all duration-500 ${
                    secondsLeft <= 20 ? 'bg-[#EF4444]' : secondsLeft <= 45 ? 'bg-[#FACC15]' : 'bg-[#22C55E]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Active Board Question */}
            <div className="p-5 rounded-xl bg-[#0F1524] border-l-4 border-l-[#FACC15] anime-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/40 text-red-300 font-bold">
                    Board Question #{activeQ.number} &bull; {activeQ.category}
                  </span>
                  <span className="text-[#FACC15] font-bold">{activeQ.statuteRef}</span>
                </div>
                <VoiceSpeakButton
                  clipId={`viva-q-${activeQ.id}`}
                  text={boardQuestionSpeech}
                  label="Play Question"
                  activeLabel="Stop"
                  stylePrompt="Formal UPSC interview board chairman asking a crisp criminal law viva question"
                  variant="anime"
                  size="sm"
                />
              </div>
              <p className="text-base md:text-lg font-bold text-white leading-relaxed font-serif-legal">
                &ldquo;{activeQ.question}&rdquo;
              </p>
            </div>

            {/* Voice-to-Text Oral Answer Dictation Studio (Synced with 90s Timer) */}
            <VoiceDictationPad
              padId={`viva-${activeQ.id}`}
              title="Voice-to-Text Oral Answer Studio"
              subtitle="Speak your 90-second submission aloud — auto-saves transcript and highlights cited statutes"
              placeholder="Tap 'Start Voice-to-Text' to dictate your spoken courtroom answer (or type edits anytime)..."
              value={activeTranscript}
              onChange={(next) => handleUpdateTranscript(next)}
              showStatuteScanner={true}
              onStartDictation={() => {
                if (!timerRunning && secondsLeft > 0) {
                  setTimerRunning(true);
                }
              }}
              onStopDictation={(elapsed) => {
                handleUpdateTranscript(activeTranscript, elapsed);
              }}
            />

            {/* 4-Step Prosecutorial Framing Checklist */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold font-mono-code uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>4-Step Prosecutorial Framing Checklist</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {VIVA_FRAMING_CHECKLIST.map(item => {
                  const checked = checkedSteps.includes(item.step);
                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => handleToggleStep(item.step)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                        checked
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-100'
                          : 'bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-extrabold">{item.label}</div>
                        <div className="text-[11px] text-zinc-400 mt-0.5 leading-snug">{item.hint}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reveal Model Answer Points Toggle & Self-Rating Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowModelPoints(v => !v)}
                className="px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-black text-xs font-black font-mono-code flex items-center gap-2 cursor-pointer anime-btn"
              >
                {showModelPoints ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{showModelPoints ? 'Hide Model Answer Points' : 'Reveal Model Answer Points'}</span>
              </button>

              {/* Self-Rating Buttons: Crisp / Needs Sharpening */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono-code text-zinc-300 font-bold">Self-Rating:</span>
                <button
                  type="button"
                  onClick={() => handleRate('crisp')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer anime-btn-sm ${
                    currentRating === 'crisp'
                      ? 'bg-[#22C55E] text-black'
                      : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Crisp</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('needs_sharpening')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer anime-btn-sm ${
                    currentRating === 'needs_sharpening'
                      ? 'bg-[#FACC15] text-black'
                      : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Needs Sharpening</span>
                </button>
              </div>
            </div>

            {/* Model Answer Points Panel */}
            <AnimatePresence>
              {showModelPoints && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="p-4 rounded-2xl bg-zinc-900/90 border border-[#FACC15]/40 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold font-mono-code text-[#FACC15] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>MODEL PROSECUTORIAL ANSWER POINTS</span>
                    </div>
                    <VoiceSpeakButton
                      clipId={`viva-model-${activeQ.id}`}
                      text={modelAnswerSpeech}
                      label="Play Model Answer"
                      activeLabel="Stop Audio"
                      stylePrompt="Confident senior Indian public prosecutor delivering a structured oral viva model answer"
                      variant="anime"
                      size="sm"
                    />
                  </div>
                  <ul className="space-y-2 text-xs text-zinc-200 leading-relaxed">
                    {activeQ.modelAnswerPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono-code font-bold text-[#FACC15] shrink-0">{i + 1}.</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2 border-t border-zinc-800">
                    <div className="p-3 rounded-xl bg-emerald-950/25 border border-emerald-500/35 text-xs">
                      <div className="text-[10px] font-mono-code font-bold uppercase text-emerald-400 mb-1">
                        Closing Prosecutor&apos;s Stance
                      </div>
                      <p className="text-zinc-200 leading-relaxed">{activeQ.prosecutorStance}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/40 text-xs">
                      <div className="text-[10px] font-mono-code font-bold uppercase text-[#EF4444] flex items-center gap-1 mb-1">
                        <AlertTriangle className="w-3 h-3" /> Viva Board Trap to Avoid
                      </div>
                      <p className="text-red-100 leading-relaxed">{activeQ.trapWarning}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default VivaDojoModal;
