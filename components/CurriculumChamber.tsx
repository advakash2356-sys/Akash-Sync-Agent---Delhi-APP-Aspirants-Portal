/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Brain, 
  Volume2, 
  Swords, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  ChevronRight, 
  Sparkles, 
  Flame, 
  Scale, 
  Award,
  Zap,
  ExternalLink,
  ShieldCheck,
  Shield,
  Check,
  Mic,
  MicOff,
  Copy,
  Terminal,
  FileCode
} from 'lucide-react';
import BattleArena2D from './BattleArena2D';
import RedYellowConditioningCues, { deriveConditioningCues } from './RedYellowConditioningCues';
import { CurriculumArc, DrillQuestion, AuthUser, ShinobiRank } from '../types';
import { CURRICULUM_ARCS, SHINOBI_RANKS, MASTER_SYSTEM_PROMPT } from '../services/arcCurriculumData';
import { getUserArcProgress, saveUserArcScore, isAdmin } from '../services/aspirantStorage';

interface CurriculumChamberProps {
  currentUser: AuthUser;
  onOpenWhisMatrix?: () => void;
}

export const CurriculumChamber: React.FC<CurriculumChamberProps> = ({ currentUser, onOpenWhisMatrix }) => {
  const [selectedArcIndex, setSelectedArcIndex] = useState(0);
  const [activeStage, setActiveStage] = useState<'read' | 'understand' | 'listen' | 'test'>('read');
  const [userArcScores, setUserArcScores] = useState(getUserArcProgress(currentUser.email));
  const isAdm = isAdmin(currentUser);

  // Audio Speech States
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.25);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Voice Dictation (Speech-to-Text Input) States
  const [dictationText, setDictationText] = useState('');
  const [isRecordingDictation, setIsRecordingDictation] = useState(false);
  const [dictationFeedback, setDictationFeedback] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Master System Prompt Modal State
  const [promptModalOpen, setPromptModalOpen] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);

  // Battle Drill Quiz States
  const [userAnswers, setUserAnswers] = useState<{ [qId: string]: number }>({});
  const [skippedQuestions, setSkippedQuestions] = useState<{ [qId: string]: boolean }>({});
  const [drillSubmitted, setDrillSubmitted] = useState(false);
  const [drillScore, setDrillScore] = useState<{ rawScore: number; percentage: number; passed: boolean } | null>(null);

  const currentArc: CurriculumArc = CURRICULUM_ARCS[selectedArcIndex] || CURRICULUM_ARCS[0];
  const arcProgress = userArcScores[currentArc.id] || { scorePercent: 0, passed: false, unlocked: selectedArcIndex === 0 || isAdm };
  const isArcUnlocked = isAdm || arcProgress.unlocked;

  // Calculate user Shinobi & Saiyan Rank
  const unlockedArcsCount = isAdm ? 8 : CURRICULUM_ARCS.filter(a => (userArcScores[a.id]?.unlocked)).length;
  let currentRankTier: ShinobiRank = SHINOBI_RANKS[0];
  if (unlockedArcsCount >= 8) currentRankTier = SHINOBI_RANKS[5];
  else if (unlockedArcsCount >= 6) currentRankTier = SHINOBI_RANKS[4];
  else if (unlockedArcsCount >= 4) currentRankTier = SHINOBI_RANKS[3];
  else if (unlockedArcsCount >= 3) currentRankTier = SHINOBI_RANKS[2];
  else if (unlockedArcsCount >= 2) currentRankTier = SHINOBI_RANKS[1];

  useEffect(() => {
    setUserArcScores(getUserArcProgress(currentUser.email));
  }, [currentUser]);

  // Clean up speech synthesis on unmount or tab switch
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [selectedArcIndex, activeStage]);

  // Reset quiz state when switching arcs
  const handleSelectArc = (index: number) => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
    setSelectedArcIndex(index);
    setActiveStage('read');
    setUserAnswers({});
    setSkippedQuestions({});
    setDrillSubmitted(false);
    setDrillScore(null);
  };

  // Audio Coach Controls using Web Speech API
  const handleToggleAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Your browser does not support the Web Speech API. Please view the transcript text below.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentArc.listenStage.audioTranscript);
      utterance.rate = playbackSpeed;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      speechRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentArc.listenStage.audioTranscript);
      utterance.rate = speed;
      utterance.onend = () => setIsPlayingAudio(false);
      speechRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleStopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
  };

  // Dedicated Audio Read-Aloud for Individual Questions
  const handleReadAloudQuestion = (q: DrillQuestion, idx: number) => {
    if (!('speechSynthesis' in window)) {
      alert('Web Speech API is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const textToRead = `Battle Question ${idx + 1}. ${q.question}. ${drillSubmitted ? 'Explanation: ' + q.explanation : ''}`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = playbackSpeed;
    window.speechSynthesis.speak(utterance);
  };

  // Voice Dictation (Speech-to-Text Input) using webkitSpeechRecognition
  const handleToggleDictation = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
      return;
    }

    if (isRecordingDictation) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecordingDictation(false);
    } else {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN';

        recognition.onstart = () => {
          setIsRecordingDictation(true);
          setDictationFeedback('Listening... Speak your statutory doubt, query, or answer clearly.');
        };

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setDictationText(prev => prev ? `${prev} ${transcript}` : transcript);
          setIsRecordingDictation(false);
          setDictationFeedback(`Captured: "${transcript}"`);
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event);
          setIsRecordingDictation(false);
          setDictationFeedback(`Microphone notice: ${event.error || 'Please grant microphone permissions'}`);
        };

        recognition.onend = () => {
          setIsRecordingDictation(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err: any) {
        console.error('Failed to start dictation:', err);
        setIsRecordingDictation(false);
        setDictationFeedback('Failed to access microphone. Please verify device permissions.');
      }
    }
  };

  // Drill Quiz Handler (+2.5 / -0.833 scoring)
  const handleAnswerSelect = (questionId: string, optionIndex: number) => {
    if (drillSubmitted) return;
    setUserAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
    setSkippedQuestions(prev => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  };

  const handleTacticalSkip = (questionId: string) => {
    if (drillSubmitted) return;
    setSkippedQuestions(prev => ({ ...prev, [questionId]: true }));
    setUserAnswers(prev => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  };

  const handleSubmitDrill = () => {
    const questions = currentArc.testStage.questions;
    let rawScore = 0;
    let correctCount = 0;

    questions.forEach(q => {
      if (skippedQuestions[q.id]) {
        // Tactically skipped question has zero penalty (0 marks)
        return;
      }
      const selected = userAnswers[q.id];
      if (selected !== undefined) {
        if (selected === q.correctIndex) {
          rawScore += 2.5;
          correctCount++;
        } else {
          rawScore -= 0.833;
        }
      }
    });

    const maxScore = questions.length * 2.5;
    const percentage = Math.max(0, Math.round((rawScore / maxScore) * 100));
    const passed = percentage >= 80;

    setDrillScore({ rawScore: Math.round(rawScore * 100) / 100, percentage, passed });
    setDrillSubmitted(true);

    // Save to user progress and unlock subsequent Arc if passed
    const { progress } = saveUserArcScore(currentUser.email, currentArc.id, percentage);
    setUserArcScores(progress);
  };

  const handleRetakeDrill = () => {
    setUserAnswers({});
    setSkippedQuestions({});
    setDrillSubmitted(false);
    setDrillScore(null);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(MASTER_SYSTEM_PROMPT);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2500);
  };

  return (
    <section id="mastery-chamber" className="py-12 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Shinobi & Saiyan Rank Card + Ki Power Scouter */}
      <div className="mb-8 rounded-3xl border border-amber-500/30 bg-gradient-to-r from-[#0F172A] via-[#090D16] to-[#04070D] p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono-code flex items-center gap-1.5">
                <span>Scouter Reading:</span>
                <strong className="text-white">{currentRankTier.level}</strong>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-code bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {unlockedArcsCount} of 8 Arcs Cleared
              </span>
            </div>

            <h3 className="text-2xl md:text-3xl font-bold font-serif-legal text-white flex items-center gap-2">
              <span>{currentRankTier.icon}</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200">
                {currentRankTier.name}
              </span>
            </h3>

            <p className="text-xs text-slate-300 max-w-xl">
              Power Level: <strong className="text-amber-400 font-mono-code">{currentRankTier.powerKi.toLocaleString()} Ki</strong> &bull; Supreme Jurist / Ultra Instinct Threshold: 1,250,000+ Ki. Master all 8 Arcs to achieve complete exam supremacy!
            </p>

            {/* Ki Power Meter Bar */}
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-full h-2.5 mt-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-cyan-400 via-amber-400 to-emerald-400 h-2.5 rounded-full transition-all duration-500"
                style={{ width: currentRankTier.fillPercent }}
              />
            </div>
          </div>

          {/* Master AI Prompt CTA & Whis Statutory Matrix */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => setPromptModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/70 border border-purple-500/40 text-purple-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <FileCode className="w-4 h-4 text-purple-400" />
              <span>Google AI Studio Master Prompt</span>
            </button>

            {onOpenWhisMatrix && (
              <button
                onClick={onOpenWhisMatrix}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Statutory Number Matrix</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chamber Header */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-2">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>4-Stage Learning Cycle &bull; 8-Arc Master Curriculum</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold font-serif-legal text-white mb-2">
          Delhi APP 8-Arc Mastery Chamber
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          Read the bare act ingredients, understand anime battle lore, listen to the voice coach, and clear the <strong>80% Gatekeeper Battle Drill</strong> (+2.5 / -0.833) to level up.
        </p>
      </div>

      {/* 8-Arc Selection Horizontal Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 mb-8">
        {CURRICULUM_ARCS.map((arc, idx) => {
          const prog = userArcScores[arc.id] || { scorePercent: 0, passed: false, unlocked: idx === 0 || isAdm };
          const isUnlocked = isAdm || prog.unlocked;
          const isSelected = selectedArcIndex === idx;

          return (
            <button
              key={arc.id}
              onClick={() => handleSelectArc(idx)}
              className={`p-3 rounded-2xl text-left border transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-500/20 border-amber-500/60 shadow-lg shadow-amber-950/40 text-white'
                  : isUnlocked
                  ? 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  : 'bg-slate-950/60 border-slate-900 text-slate-500 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono-code font-bold uppercase text-amber-400">
                    Arc 0{arc.arcNumber}
                  </span>
                  {isAdm ? (
                    <span className="text-[9px] text-amber-400 font-mono-code">Admin</span>
                  ) : isUnlocked ? (
                    prog.passed ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Unlock className="w-3 h-3 text-slate-400" />
                    )
                  ) : (
                    <Lock className="w-3 h-3 text-slate-600" />
                  )}
                </div>
                <div className="font-semibold text-[11px] text-white line-clamp-2 leading-tight">
                  {arc.title.split(':')[1]?.trim() || arc.title}
                </div>
              </div>

              <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[9px]">
                <span className="font-mono-code">
                  {isAdm ? 'Unlocked' : isUnlocked ? (prog.passed ? `${prog.scorePercent}% Passed` : 'Active') : 'Locked (80%)'}
                </span>
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Active Arc Chamber */}
      <div className="rounded-3xl border border-amber-500/30 bg-slate-950/90 shadow-2xl p-6 md:p-10 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Lock Overlay if Aspirant has not unlocked this Arc */}
        {!isArcUnlocked ? (
          <div className="text-center py-16 px-4 max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold font-serif-legal text-white">
              {currentArc.title} is Locked
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              To unlock this Arc, you must score at least <strong>80%</strong> on the previous Arc's <strong>Gatekeeper Battle Drill</strong> (+2.5 / -0.833 negative marking).
            </p>
            <div className="pt-2">
              <button
                onClick={() => handleSelectArc(selectedArcIndex - 1)}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-lg"
              >
                Go to Previous Arc Drill &rarr;
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Active Arc Title Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    {currentArc.subjectBadge}
                  </span>
                  {arcProgress.passed && (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Gatekeeper Passed ({arcProgress.scorePercent}%)</span>
                    </span>
                  )}
                  {isAdm && (
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      Supreme Jurist Admin Bypass
                    </span>
                  )}
                </div>
                <h3 className="text-xl md:text-2xl font-bold font-serif-legal text-white">
                  {currentArc.title}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  {currentArc.subtitle}
                </p>
              </div>

              {/* Speed Controls for TTS */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 font-mono-code">Audio Speed:</span>
                <div className="flex items-center rounded-xl bg-slate-900 p-1 border border-slate-800 text-xs">
                  {[1.0, 1.25, 1.5].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => handleSpeedChange(speed)}
                      className={`px-2.5 py-1 rounded-lg font-mono-code text-[11px] font-bold cursor-pointer transition-all ${
                        playbackSpeed === speed
                          ? 'bg-amber-500 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* The 4-Stage Learning Cycle Navigation Tabs */}
            <div className="flex rounded-2xl bg-slate-900 p-1.5 border border-slate-800 mb-8 max-w-2xl mx-auto grid grid-cols-4">
              <button
                onClick={() => setActiveStage('read')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeStage === 'read'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>1. Read</span>
              </button>
              <button
                onClick={() => setActiveStage('understand')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeStage === 'understand'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Brain className="w-3.5 h-3.5" />
                <span>2. Understand</span>
              </button>
              <button
                onClick={() => setActiveStage('listen')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeStage === 'listen'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>3. Listen</span>
              </button>
              <button
                onClick={() => setActiveStage('test')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeStage === 'test'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Swords className="w-3.5 h-3.5" />
                <span>4. Test Drill</span>
              </button>
            </div>

            {/* STAGE 1: READ */}
            {activeStage === 'read' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 leading-relaxed">
                  <strong>Stage 1 Overview:</strong> {currentArc.readStage.overview}
                </div>

                {/* Key Sections Bare Act Ingredients */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold font-serif-legal text-white uppercase tracking-wider flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-400" />
                    <span>Bare Act Ingredients &amp; Statutory Thresholds</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentArc.readStage.keySections.map((sec, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono-code font-bold text-xs text-amber-400">
                            {sec.section}
                          </span>
                          {sec.punishment && (
                            <span className="text-[10px] font-mono-code text-slate-400">
                              {sec.punishment}
                            </span>
                          )}
                        </div>

                        <div className="text-sm font-bold text-white">
                          {sec.title}
                        </div>

                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {sec.ingredients.map((ing, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-amber-400 text-[10px] mt-0.5">•</span>
                              <span>{ing}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Numerical Thresholds */}
                <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold font-mono-code text-amber-300 uppercase">
                    Mandatory Numerical Thresholds for Delhi APP Exam:
                  </h4>
                  <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                    {currentArc.readStage.numericalThresholds.map((num, i) => (
                      <li key={i}>{num}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setActiveStage('understand')}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Proceed to Stage 2: Understand (Anime Mental Model)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STAGE 2: UNDERSTAND (ANIME MENTAL MODELS) */}
            {activeStage === 'understand' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-slate-900 to-indigo-950/20 p-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 font-mono-code">
                      {currentArc.understandStage.animeConcept}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 font-serif-legal">
                      {currentArc.understandStage.doctrine}
                    </span>
                  </div>

                  <h4 className="text-xl md:text-2xl font-bold font-serif-legal text-white">
                    {currentArc.understandStage.animeModelTitle}
                  </h4>

                  <p className="text-xs md:text-sm text-slate-200 leading-relaxed">
                    {currentArc.understandStage.visualBreakdown}
                  </p>

                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-amber-200 space-y-1">
                    <strong className="text-amber-400 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>Tactical Public Prosecutor Tip:</span>
                    </strong>
                    <p className="leading-relaxed text-slate-300">
                      {currentArc.understandStage.tacticalProsecutionTip}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={() => setActiveStage('read')}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    &larr; Back to Stage 1 (Read)
                  </button>
                  <button
                    onClick={() => setActiveStage('listen')}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Proceed to Stage 3: Listen (AI Voice Coach)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STAGE 3: LISTEN (IN-BROWSER AI VOICE COACH) */}
            {activeStage === 'listen' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-6 md:p-8 space-y-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                    <Volume2 className="w-8 h-8" />
                  </div>

                  <div>
                    <h4 className="text-lg md:text-xl font-bold font-serif-legal text-white mb-1">
                      In-Browser AI Legal Voice Coach
                    </h4>
                    <p className="text-xs text-slate-400">
                      {currentArc.listenStage.voiceSummary}
                    </p>
                  </div>

                  {/* Audio Controls */}
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={handleToggleAudio}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
                    >
                      {isPlayingAudio ? (
                        <>
                          <Pause className="w-4 h-4" />
                          <span>Pause Audio Coach</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-slate-950" />
                          <span>Listen Out Loud</span>
                        </>
                      )}
                    </button>

                    {isPlayingAudio && (
                      <button
                        onClick={handleStopAudio}
                        className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <span>Stop</span>
                      </button>
                    )}
                  </div>

                  {/* Transcript Read Box */}
                  <div className="text-left p-5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono-code space-y-2">
                    <div className="text-amber-400 font-bold text-[11px] uppercase">
                      Audio Coach Briefing Transcript:
                    </div>
                    <p>{currentArc.listenStage.audioTranscript}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={() => setActiveStage('understand')}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    &larr; Back to Stage 2 (Understand)
                  </button>
                  <button
                    onClick={() => setActiveStage('test')}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Proceed to Stage 4: Battle Drill</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STAGE 4: TEST (VOICE DICTATION & BATTLE DRILL) */}
            {activeStage === 'test' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* 1. VOICE DICTATION (SPEECH-TO-TEXT INPUT) PRACTICE BAR */}
                <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>🎙️ Voice Dictation &amp; Interactive Response Bar</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono-code">
                      Speech-to-Text via Web Speech Recognition
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={dictationText}
                      onChange={(e) => setDictationText(e.target.value)}
                      placeholder="Click 'Start Voice Dictation' to speak your answer, statutory doubt, or case query..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />

                    <button
                      type="button"
                      onClick={handleToggleDictation}
                      className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isRecordingDictation
                          ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse shadow-lg shadow-red-600/30'
                          : 'bg-red-950/60 hover:bg-red-900/60 border border-red-500/50 text-red-200'
                      }`}
                    >
                      {isRecordingDictation ? (
                        <>
                          <Mic className="w-3.5 h-3.5 animate-bounce" />
                          <span>🔴 Listening... Speak Now</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          <span>🎙️ Start Voice Dictation</span>
                        </>
                      )}
                    </button>
                  </div>

                  {dictationFeedback && (
                    <div className="text-[11px] text-amber-300 font-mono-code">
                      {dictationFeedback}
                    </div>
                  )}
                </div>

                {/* 2D BATTLE ARENA WITH TIER-2 CHAMPIONS & SKIP ANIMATIONS */}
                <BattleArena2D
                  currentArcTitle={currentArc.title}
                  arcNumber={currentArc.arcNumber}
                  questions={currentArc.testStage.questions}
                  userAnswers={userAnswers}
                  skippedQuestions={skippedQuestions}
                  onSelectAnswer={handleAnswerSelect}
                  onTacticalSkip={handleTacticalSkip}
                  drillSubmitted={drillSubmitted}
                  onReadAloudQuestion={handleReadAloudQuestion}
                />

                {/* Battle Drill Banner */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-red-950/40 via-slate-900 to-amber-950/40 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                      <Swords className="w-4 h-4 text-amber-400" />
                      <span>{currentArc.testStage.drillTitle}</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Rules: <strong>+2.5 marks</strong> for correct, <strong>-0.833 marks</strong> for incorrect, <strong>0 penalty</strong> for tactical skip. Strict <strong>35-second OMR-calibrated timer</strong> with automatic dodge. 80% passing floor unlocks next Arc.
                    </p>
                  </div>

                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 font-mono-code font-bold">
                    Target: &ge; 80% (Pass &amp; Level Up)
                  </div>
                </div>

                {/* Score Result Card if Submitted */}
                {drillSubmitted && drillScore && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-6 rounded-2xl border-2 text-center space-y-3 ${
                      drillScore.passed
                        ? 'bg-emerald-950/40 border-emerald-500 text-white'
                        : 'bg-red-950/40 border-red-500 text-white'
                    }`}
                  >
                    <div className="text-2xl font-bold font-serif-legal">
                      {drillScore.passed ? '🎉 BATTLE DRILL CONQUERED! LEVEL UP!' : '⚡ ZENKAI BOOST TRIGGERED: SCORE < 80%'}
                    </div>

                    <div className="flex items-center justify-center gap-6 font-mono-code text-sm">
                      <div>
                        Score: <strong className="text-xl text-amber-300">{drillScore.rawScore} Marks</strong>
                      </div>
                      <div>
                        Percentage: <strong className={`text-xl ${drillScore.passed ? 'text-emerald-400' : 'text-red-400'}`}>{drillScore.percentage}%</strong>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 max-w-md mx-auto">
                      {drillScore.passed
                        ? 'Superb execution! You sustained zero score dilution. Your Shinobi rank and Ki power level have increased!'
                        : 'Under the Zenkai Principle, a warrior grows exponentially stronger after surviving adversity. Review the Bare Act ingredients and re-attempt the Battle Drill to unlock the next Arc.'}
                    </p>

                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        onClick={handleRetakeDrill}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-slate-700"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Re-Attempt Battle Drill (Zenkai Boost)</span>
                      </button>

                      {drillScore.passed && selectedArcIndex < CURRICULUM_ARCS.length - 1 && (
                        <button
                          onClick={() => handleSelectArc(selectedArcIndex + 1)}
                          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer shadow-lg"
                        >
                          Advance to Arc 0{selectedArcIndex + 2} &rarr;
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Questions List with 2. Dedicated "🔊 Listen Question" Button */}
                <div className="space-y-6">
                  {currentArc.testStage.questions.map((q, idx) => {
                    const selectedOpt = userAnswers[q.id];

                    return (
                      <div
                        key={q.id}
                        className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-bold font-mono-code text-amber-400">
                            Battle Question {idx + 1} of {currentArc.testStage.questions.length}
                          </span>

                          {/* Question Action Controls */}
                          <div className="flex items-center gap-2">
                            {!drillSubmitted && userAnswers[q.id] === undefined && !skippedQuestions[q.id] && (
                              <button
                                type="button"
                                onClick={() => handleTacticalSkip(q.id)}
                                className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-300 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                                title="Tactically skip this question (0 Penalty)"
                              >
                                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                                <span>Tactical Skip (0 Pen)</span>
                              </button>
                            )}

                            {skippedQuestions[q.id] && (
                              <span className="px-2 py-0.5 rounded-md bg-cyan-950/70 border border-cyan-500/50 text-cyan-300 text-[10px] font-mono-code font-bold">
                                SKIPPED (0 PEN)
                              </span>
                            )}

                            {/* 2. DEDICATED AUDIO READ-ALOUD BUTTON */}
                            <button
                              type="button"
                              onClick={() => handleReadAloudQuestion(q, idx)}
                              className="px-2.5 py-1 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/40 text-blue-300 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                              title="Read this question and explanation out loud"
                            >
                              <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                              <span>🔊 Listen Question</span>
                            </button>
                          </div>
                        </div>

                        <div className="text-xs md:text-sm font-semibold text-white leading-relaxed">
                          {q.question}
                        </div>

                        {/* Options */}
                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const isChosen = selectedOpt === optIdx;
                            const isCorrectOption = q.correctIndex === optIdx;

                            let optStyle = 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700';

                            if (drillSubmitted) {
                              if (isCorrectOption) {
                                optStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-bold';
                              } else if (isChosen && !isCorrectOption) {
                                optStyle = 'bg-red-950/60 border-red-500 text-red-200';
                              }
                            } else if (isChosen) {
                              optStyle = 'bg-amber-500/20 border-amber-500 text-white font-semibold';
                            }

                            return (
                              <button
                                key={optIdx}
                                disabled={drillSubmitted}
                                onClick={() => handleAnswerSelect(q.id, optIdx)}
                                className={`w-full p-3 rounded-xl border text-left text-xs transition-all flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${optStyle}`}
                              >
                                <span className="font-mono-code font-bold text-slate-400 text-[11px] shrink-0">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span className="leading-relaxed">{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Explanation after submit with High-Contrast Red/Yellow Conditioning */}
                        {drillSubmitted && (() => {
                          const cues = deriveConditioningCues(q.explanation, q.statutoryReference);
                          return (
                            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs space-y-2">
                              <div className="font-semibold text-zinc-300 text-[10px] font-mono-code uppercase flex items-center justify-between">
                                <span>Post-Answer Statutory Conditioning Autopsy</span>
                                <span className="text-[10px] text-[#FACC15] font-mono-code font-bold">{q.statutoryReference}</span>
                              </div>
                              <RedYellowConditioningCues
                                yellowRule={cues.yellowRule}
                                redTrap={cues.redTrap}
                                legacyBridge={cues.legacyBridge}
                                compact
                              />
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })}
                </div>

                {/* Drill Submit CTA */}
                {!drillSubmitted && (
                  <div className="pt-4 flex justify-end">
                    <button
                      onClick={handleSubmitDrill}
                      disabled={Object.keys(userAnswers).length === 0}
                      className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-bold text-xs shadow-xl shadow-red-900/30 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-40"
                    >
                      <Swords className="w-4 h-4" />
                      <span>Submit Battle Drill &amp; Evaluate Rank (+2.5 / -0.833)</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* GOOGLE AI STUDIO MASTER SYSTEM PROMPT MODAL */}
      <AnimatePresence>
        {promptModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl my-8 rounded-3xl border border-purple-500/40 bg-slate-950 p-6 md:p-8 shadow-2xl text-white overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40">
                    <Terminal className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold font-serif-legal text-white">
                      Google AI Studio Master System Prompt
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Copy and paste directly into Google AI Studio's <strong>System Instructions</strong> field.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyPrompt}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    {promptCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Prompt Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Full Prompt</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setPromptModalOpen(false)}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Prompt Text Viewer */}
              <div className="flex-1 overflow-auto my-4 p-4 rounded-2xl bg-slate-900 border border-slate-800 font-mono-code text-[11px] text-slate-200 leading-relaxed whitespace-pre-wrap select-all">
                {MASTER_SYSTEM_PROMPT}
              </div>

              <div className="pt-2 text-right text-[11px] text-slate-400">
                Configured for Delhi APP (UPSC Advt. 11/2026) &bull; Supreme Jurist / Ultra Instinct Mentorship Engine
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default CurriculumChamber;
