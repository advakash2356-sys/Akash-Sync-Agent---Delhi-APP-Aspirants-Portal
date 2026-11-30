/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  RotateCw, 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Timer, 
  ArrowRight, 
  ArrowLeft, 
  Filter, 
  BookOpen, 
  Flame, 
  HelpCircle,
  Lightbulb,
  Award,
  RefreshCw,
  Shuffle
} from 'lucide-react';
import { QUICK_FIRE_CARDS, QuickFireCard } from '../services/quickFireData';
import {
  QuizVoiceCommand,
  useVoiceStudioState,
  voiceStudio,
} from '../services/voiceStudio';
import { VoiceQuizStrip } from './VoiceStudioControls';

interface StatutoryQuickFireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCombatActivityLogged?: () => void;
}

export const StatutoryQuickFireModal: React.FC<StatutoryQuickFireModalProps> = ({
  isOpen,
  onClose,
  onCombatActivityLogged
}) => {
  const [filterStatute, setFilterStatute] = useState<'ALL' | 'CrPC' | 'IPC'>('ALL');
  const [deck, setDeck] = useState<QuickFireCard[]>(QUICK_FIRE_CARDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [reviewIds, setReviewIds] = useState<Set<string>>(new Set());
  const voiceState = useVoiceStudioState();

  // Filter deck whenever statute filter changes
  useEffect(() => {
    let filtered = QUICK_FIRE_CARDS;
    if (filterStatute === 'CrPC') {
      filtered = QUICK_FIRE_CARDS.filter(c => c.statute === 'CrPC');
    } else if (filterStatute === 'IPC') {
      filtered = QUICK_FIRE_CARDS.filter(c => c.statute === 'IPC');
    }
    setDeck(filtered);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setTimeLeft(15);
  }, [filterStatute]);

  const currentCard: QuickFireCard | undefined = deck[currentIndex];

  // Optional 15s Timer per card
  useEffect(() => {
    if (!isOpen || !timerEnabled || isFlipped) return;

    if (timeLeft <= 0) {
      // Auto flip on timeout
      setIsFlipped(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, timerEnabled, timeLeft, isFlipped]);

  // Stop voice cleanly on modal close / unmount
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

  // Reset timer on card change
  useEffect(() => {
    setTimeLeft(15);
    setIsFlipped(false);
    setShowHint(false);
    voiceStudio.stopSpeaking();
  }, [currentIndex]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped(prev => !prev);
      } else if (e.code === 'ArrowRight' && isFlipped) {
        e.preventDefault();
        handleAnswer(true);
      } else if (e.code === 'ArrowLeft' && isFlipped) {
        e.preventDefault();
        handleAnswer(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFlipped, currentCard]);

  // Web Audio Synth for feedback
  const playAudioChime = (success: boolean) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (success) {
        // High ascending twin chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        // Low reminder note
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.2);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    } catch {}
  };

  const buildCardQuestionSpeech = (card: QuickFireCard) =>
    `${card.statute} ${card.section}. ${card.prompt}`;

  const buildCardAnswerSpeech = (card: QuickFireCard) =>
    `${card.section}: ${card.subjectTitle}. Essential ingredients: ${card.operativeIngredients.join('. ')}. New 2023 law is ${card.newStatuteCounterpart.statute} ${card.newStatuteCounterpart.section}. Key change: ${card.newStatuteCounterpart.keyChange}. Mnemonic: ${card.memoryHook}`;

  // Auto-Read card prompt or revealed analysis when Auto-Read is ON
  useEffect(() => {
    if (!isOpen || !currentCard || !voiceState.settings.autoRead) return;
    if (isFlipped) {
      void voiceStudio.speak(`qf-ans-${currentCard.id}`, buildCardAnswerSpeech(currentCard), {
        toggleIfActive: false,
      });
    } else {
      void voiceStudio.speak(`qf-q-${currentCard.id}`, buildCardQuestionSpeech(currentCard), {
        toggleIfActive: false,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, currentCard?.id, isFlipped, voiceState.settings.autoRead]);

  // Unified Hybrid TTS Pronunciation / Briefing
  const handleSpeakCard = () => {
    if (!currentCard) return;
    if (isFlipped) {
      void voiceStudio.speak(`qf-ans-${currentCard.id}`, buildCardAnswerSpeech(currentCard));
    } else {
      void voiceStudio.speak(`qf-q-${currentCard.id}`, buildCardQuestionSpeech(currentCard));
    }
  };

  const handleQuickFireVoiceCommand = (cmd: QuizVoiceCommand) => {
    if (!currentCard) return;
    if (cmd.type === 'flip') {
      setIsFlipped((prev) => !prev);
    } else if (cmd.type === 'hint') {
      setShowHint(true);
      void voiceStudio.speak(`qf-hint-${currentCard.id}`, `Examiner hint: ${currentCard.hint}`, {
        toggleIfActive: false,
      });
    } else if (cmd.type === 'knew_it') {
      handleAnswer(true);
    } else if (cmd.type === 'need_practice') {
      handleAnswer(false);
    } else if (cmd.type === 'next' || cmd.type === 'skip') {
      setCurrentIndex((prev) => (prev + 1 < deck.length ? prev + 1 : 0));
    } else if (cmd.type === 'repeat_question') {
      void voiceStudio.speak(`qf-q-${currentCard.id}`, buildCardQuestionSpeech(currentCard), {
        toggleIfActive: false,
      });
    } else if (cmd.type === 'play_answer') {
      setIsFlipped(true);
      void voiceStudio.speak(`qf-ans-${currentCard.id}`, buildCardAnswerSpeech(currentCard), {
        toggleIfActive: false,
      });
    } else if (cmd.type === 'stop') {
      voiceStudio.stopSpeaking();
    }
  };

  const handleAnswer = (knewIt: boolean) => {
    if (!currentCard) return;

    if (knewIt) {
      setMasteredIds(prev => new Set(prev).add(currentCard.id));
      setReviewIds(prev => {
        const next = new Set(prev);
        next.delete(currentCard.id);
        return next;
      });
      playAudioChime(true);
      if (onCombatActivityLogged) {
        onCombatActivityLogged();
      }
    } else {
      setReviewIds(prev => new Set(prev).add(currentCard.id));
      playAudioChime(false);
    }

    // Advance to next card
    if (currentIndex + 1 < deck.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Loop or finish
      setCurrentIndex(0);
    }
  };

  const handleShuffleDeck = () => {
    const shuffled = [...deck].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          className="relative w-full max-w-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border border-amber-500/40 rounded-3xl shadow-2xl shadow-amber-500/10 overflow-hidden z-10 flex flex-col max-h-[94vh]"
        >
          {/* 1. Modal Top Control Bar */}
          <div className="p-4 sm:px-6 border-b border-slate-800 bg-slate-900/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <Zap className="w-5 h-5 fill-amber-500" />
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-bold font-serif-legal text-white flex items-center gap-2">
                  <span>Statutory Quick-Fire Recall</span>
                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    CrPC & IPC
                  </span>
                </h2>
                <div className="text-xs text-slate-400 font-mono-code">
                  Rapid card-flipping mastery with BNS & BNSS statutory crosswalks
                </div>
              </div>
            </div>

            {/* Utility Toggles */}
            <div className="flex items-center gap-2">
              {/* Timer Toggle */}
              <button
                type="button"
                onClick={() => setTimerEnabled(!timerEnabled)}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono-code flex items-center gap-1.5 cursor-pointer transition-colors ${
                  timerEnabled 
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
                title="15-Second Rapid Recall Clock"
              >
                <Timer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{timerEnabled ? '15s Clock: ON' : 'Clock: OFF'}</span>
              </button>

              {/* Sound Toggle */}
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
                title="Audio sound feedback"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                title="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. Filter Navigation & Mastery Score Bar */}
          <div className="px-4 sm:px-6 py-2.5 bg-slate-900/40 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            {/* Statute Filter Tabs */}
            <div className="flex items-center gap-1.5 p-0.5 bg-slate-950 border border-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setFilterStatute('ALL')}
                className={`px-3 py-1 rounded-lg font-mono-code font-bold transition-all cursor-pointer ${
                  filterStatute === 'ALL'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All Sections ({QUICK_FIRE_CARDS.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatute('CrPC')}
                className={`px-3 py-1 rounded-lg font-mono-code font-bold transition-all cursor-pointer ${
                  filterStatute === 'CrPC'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                CrPC Procedure
              </button>
              <button
                type="button"
                onClick={() => setFilterStatute('IPC')}
                className={`px-3 py-1 rounded-lg font-mono-code font-bold transition-all cursor-pointer ${
                  filterStatute === 'IPC'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                IPC Substantive
              </button>
            </div>

            {/* Score & Counter */}
            <div className="flex items-center gap-4 text-xs font-mono-code">
              <div>
                Card: <strong className="text-white">{currentIndex + 1}</strong> / {deck.length}
              </div>
              <div className="text-emerald-400">
                Mastered: <strong>{masteredIds.size}</strong>
              </div>
              <div className="text-amber-400">
                Review: <strong>{reviewIds.size}</strong>
              </div>
              <button
                type="button"
                onClick={handleShuffleDeck}
                className="hover:text-amber-300 text-slate-400 flex items-center gap-1 cursor-pointer transition-colors"
                title="Shuffle card order"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Shuffle</span>
              </button>
            </div>
          </div>

          {/* 3. 2D CEL-SHADED MANGA FLASHCARD CONTAINER */}
          <div className="p-4 sm:p-6 flex-1 flex flex-col items-center justify-center overflow-y-auto">
            {currentCard && (
              <div className="w-full max-w-xl">
                {/* 15s Timer countdown progress bar */}
                {timerEnabled && !isFlipped && (
                  <div className="w-full h-2 bg-slate-900 border border-black mb-3 overflow-hidden">
                    <motion.div
                      className={`h-full ${timeLeft <= 5 ? 'bg-[#EF4444]' : 'bg-[#FACC15]'}`}
                      style={{ width: `${(timeLeft / 15) * 100}%` }}
                      transition={{ duration: 0.25 }}
                    />
                  </div>
                )}

                {/* PURE 2D CARD SNAP CONTAINER (ZERO 3D / ZERO PERSPECTIVE) */}
                <div
                  className="w-full min-h-[300px] sm:min-h-[340px] cursor-pointer"
                  onClick={() => setIsFlipped(!isFlipped)}
                >
                  <AnimatePresence mode="wait">
                    {!isFlipped ? (
                      <motion.div
                        key={`front-${currentCard.id}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.14 }}
                        className={`w-full min-h-[300px] sm:min-h-[340px] p-6 sm:p-8 rounded-2xl flex flex-col justify-between select-none anime-card ${
                          currentCard.statute === 'CrPC'
                            ? 'bg-[#0C1424] border-l-4 border-l-[#38BDF8]'
                            : 'bg-[#17120B] border-l-4 border-l-[#FACC15]'
                        }`}
                      >
                        {/* Card Top Metadata */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded text-[10px] font-black font-mono-code border-2 border-black uppercase shadow-[2px_2px_0px_#000] ${
                                currentCard.statute === 'CrPC'
                                  ? 'bg-[#38BDF8] text-black'
                                  : 'bg-[#FACC15] text-black'
                              }`}
                            >
                              {currentCard.statute}
                            </span>
                            <span className="text-xs text-slate-300 font-semibold">
                              {currentCard.category}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSpeakCard();
                              }}
                              className={`p-1.5 rounded-lg text-xs cursor-pointer anime-btn-sm ${
                                voiceState.activeClipId === `qf-q-${currentCard.id}` &&
                                voiceState.playbackState === 'playing'
                                  ? 'bg-[#FACC15] text-black'
                                  : 'bg-slate-800 text-slate-200 hover:text-white'
                              }`}
                              title="Play Card Prompt"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>

                            <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-black">
                              {currentCard.difficulty}
                            </span>
                          </div>
                        </div>

                        {/* Center Section Number & Recall Prompt */}
                        <div className="my-6 text-center space-y-3">
                          <div
                            className={`text-2xl sm:text-3xl font-extrabold font-serif-legal tracking-wide ${
                              currentCard.statute === 'CrPC' ? 'text-[#38BDF8]' : 'text-[#FACC15]'
                            }`}
                          >
                            {currentCard.section}
                          </div>

                          <p className="text-sm sm:text-base text-slate-100 font-medium leading-relaxed max-w-md mx-auto">
                            {currentCard.prompt}
                          </p>

                          {/* Hint Accordion */}
                          {showHint ? (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="p-3 rounded-xl anime-yellow-cue text-amber-100 text-xs text-left max-w-md mx-auto flex items-start gap-2"
                            >
                              <Lightbulb className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                              <span><strong>Hint:</strong> {currentCard.hint}</span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowHint(true);
                              }}
                              className="text-xs text-[#FACC15] hover:text-yellow-300 inline-flex items-center gap-1 font-bold cursor-pointer transition-colors"
                            >
                              <Lightbulb className="w-3.5 h-3.5" />
                              <span>Show Examiner Hint</span>
                            </button>
                          )}
                        </div>

                        {/* Bottom Reveal Reminder */}
                        <div className="flex items-center justify-between text-[11px] text-slate-300 border-t-2 border-slate-800 pt-3 font-mono-code">
                          <span>Spacebar or click to reveal</span>
                          <span className="text-[#FACC15] font-black flex items-center gap-1">
                            Snap to Reveal <RotateCw className="w-3 h-3" />
                          </span>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`back-${currentCard.id}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.14 }}
                        className="w-full min-h-[300px] sm:min-h-[340px] p-6 sm:p-7 rounded-2xl bg-[#0D1320] border-l-4 border-l-[#FACC15] anime-card flex flex-col justify-between select-none overflow-y-auto"
                      >
                        {/* Top Header */}
                        <div className="flex items-center justify-between border-b-2 border-slate-800 pb-2.5">
                          <div>
                            <div className="text-xs text-[#FACC15] font-mono-code font-black uppercase">
                              {currentCard.section} Core Analysis
                            </div>
                            <div className="text-sm font-bold text-white font-serif-legal">
                              {currentCard.subjectTitle}
                            </div>
                          </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSpeakCard();
                            }}
                            className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                              voiceState.activeClipId === `qf-ans-${currentCard.id}` &&
                              voiceState.playbackState === 'playing'
                                ? 'bg-amber-500 text-slate-950 border-amber-400' 
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                            title="Play Revealed Analysis"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>

                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono-code border border-emerald-500/30">
                            Verified Rule
                          </span>
                        </div>
                      </div>

                      {/* Ingredients List */}
                      <div className="my-3 space-y-2.5 text-xs">
                        <div>
                          <div className="font-bold text-slate-300 text-[11px] uppercase tracking-wider mb-1">
                            Essential Ingredients:
                          </div>
                          <ul className="space-y-1 text-slate-300 list-disc list-inside">
                            {currentCard.operativeIngredients.map((ing, idx) => (
                              <li key={idx} className="leading-relaxed">
                                {ing}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* New 2023 Statutory Counterpart Box */}
                        <div className="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/40 text-emerald-300 text-xs">
                          <div className="font-bold flex items-center justify-between text-white">
                            <span>New Law: {currentCard.newStatuteCounterpart.statute} — {currentCard.newStatuteCounterpart.section}</span>
                            <span className="text-[10px] px-1.5 py-0.2 bg-emerald-500 text-slate-950 font-bold rounded font-mono-code">
                              2023 ACT
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                            {currentCard.newStatuteCounterpart.keyChange}
                          </p>
                        </div>

                        {/* UPSC Trap & Memory Hook */}
                        <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-[11px] flex items-start gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span><strong>Mnemonic Hook:</strong> {currentCard.memoryHook}</span>
                        </div>
                      </div>

                      {/* Bottom Footer */}
                      <div className="text-[11px] text-slate-300 border-t-2 border-slate-800 pt-2 flex items-center justify-between font-mono-code">
                        <span>Click card to snap back</span>
                        <span className="text-slate-200 font-bold">Rate your recall below</span>
                      </div>
                    </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Flip Action Button */}
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer anime-btn-sm"
                  >
                    <RotateCw className="w-3 h-3 text-[#FACC15]" />
                    <span>{isFlipped ? 'Snap Back to Prompt' : 'Snap Card to Reveal'}</span>
                    <span className="text-[10px] text-slate-300 font-mono-code ml-1">(Space)</span>
                  </button>
                </div>

                {/* Hybrid Voice Studio Controls (Play Prompt / Answer + Voice Commands) */}
                <div className="mt-3">
                  <VoiceQuizStrip
                    contextId={`quickfire-${currentCard.id}`}
                    questionClipId={`qf-q-${currentCard.id}`}
                    questionText={buildCardQuestionSpeech(currentCard)}
                    answerClipId={`qf-ans-${currentCard.id}`}
                    answerText={buildCardAnswerSpeech(currentCard)}
                    showAnswerButton={true}
                    answerButtonLabel="Play Answer"
                    commandHint='Say "Flip", "Hint", "Knew It", "Practice", "Repeat", or "Play Answer"'
                    variant="anime"
                    onCommand={(cmd) => handleQuickFireVoiceCommand(cmd)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Bottom Response Controls */}
          <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            {/* Prev Card */}
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 border border-slate-700 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {/* Response Buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleAnswer(false)}
                className="px-4 sm:px-5 py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/40 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all shadow-md"
              >
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>Need Practice</span>
                <span className="text-[10px] text-rose-400 font-mono-code hidden sm:inline">(←)</span>
              </button>

              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="px-5 sm:px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white border border-emerald-400/50 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-emerald-500/20"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>I Knew It!</span>
                <span className="text-[10px] text-emerald-200 font-mono-code hidden sm:inline">(→)</span>
              </button>
            </div>

            {/* Next Card */}
            <button
              type="button"
              onClick={() => {
                if (currentIndex + 1 < deck.length) {
                  setCurrentIndex(prev => prev + 1);
                } else {
                  setCurrentIndex(0);
                }
              }}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 border border-slate-700 cursor-pointer transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
