/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Volume2, 
  Swords, 
  ArrowRight, 
  Sparkles, 
  Flame, 
  Scale, 
  Award, 
  RotateCcw, 
  Play, 
  Pause, 
  CheckCircle2, 
  AlertTriangle, 
  Trophy, 
  ShieldCheck, 
  Clock, 
  FileSpreadsheet,
  ChevronRight,
  Zap,
  Mic,
  MicOff,
  User
} from 'lucide-react';
import { CurriculumArc, DrillQuestion, AuthUser, ChampionArchetype, ChampionId } from '../types';
import { CURRICULUM_ARCS, CHAMPIONS } from '../services/arcCurriculumData';
import { getUserArcProgress, saveUserArcScore, isAdmin } from '../services/aspirantStorage';
import { recordCombatSessionResult } from '../services/combatSessionStorage';
import { animeSoundFX } from '../services/soundFX';
import BattleArena2D from './BattleArena2D';

interface RPGGameEngineProps {
  currentUser: AuthUser;
  currentArcIndex: number;
  onSelectLevel: (index: number) => void;
  onOpenWhisMatrix: () => void;
  onOpenQuickFire?: () => void;
  onOpenKnowledgeVault?: () => void;
  onOpenDeepFocus?: () => void;
  onCombatActivityLogged?: () => void;
}

export const RPGGameEngine: React.FC<RPGGameEngineProps> = ({
  currentUser,
  currentArcIndex,
  onSelectLevel,
  onOpenWhisMatrix,
  onOpenQuickFire,
  onOpenKnowledgeVault,
  onOpenDeepFocus,
  onCombatActivityLogged
}) => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [userArcScores, setUserArcScores] = useState(getUserArcProgress(currentUser.email));
  const isAdm = isAdmin(currentUser);

  // Active Champion state
  const [selectedChampion, setSelectedChampion] = useState<ChampionArchetype>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('akash_selected_champion_id');
      if (saved) {
        const found = CHAMPIONS.find(c => c.id === saved);
        if (found) return found;
      }
    }
    return CHAMPIONS[0];
  });

  // Audio Coach States (Web Speech API)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.25);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  // 2D Battle Drill State
  const [userAnswers, setUserAnswers] = useState<{ [qId: string]: number }>({});
  const [skippedQuestions, setSkippedQuestions] = useState<{ [qId: string]: boolean }>({});
  const [drillSubmitted, setDrillSubmitted] = useState(false);
  const [lastScoreResult, setLastScoreResult] = useState<{
    rawScore: number;
    percentage: number;
    passed: boolean;
  } | null>(null);

  // Victory and Zenkai Modal States
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [showZenkaiModal, setShowZenkaiModal] = useState(false);

  const currentArc: CurriculumArc = CURRICULUM_ARCS[currentArcIndex] || CURRICULUM_ARCS[0];
  const arcProgress = userArcScores[currentArc.id] || { scorePercent: 0, passed: false, unlocked: currentArcIndex === 0 || isAdm };

  // Reset stage & quiz when switching levels
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
    setActiveStep(1);
    setUserAnswers({});
    setSkippedQuestions({});
    setDrillSubmitted(false);
    setLastScoreResult(null);
    setShowVictoryModal(false);
    setShowZenkaiModal(false);
  }, [currentArcIndex]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Web Speech API synthesis controls
  const handleToggleAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Your browser does not support the Web Speech API. Please read the written transcript below.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentArc.listenStage.audioTranscript);
    utterance.rate = playbackSpeed;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setIsPlayingAudio(false);
    };
    utterance.onerror = () => {
      setIsPlayingAudio(false);
    };

    speechRef.current = utterance;
    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (isPlayingAudio && speechRef.current) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentArc.listenStage.audioTranscript);
      utterance.rate = speed;
      speechRef.current = utterance;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Switch Combat Avatar
  const handleSwitchChampion = (champ: ChampionArchetype) => {
    setSelectedChampion(champ);
    if (typeof window !== 'undefined') {
      localStorage.setItem('akash_selected_champion_id', champ.id);
    }
  };

  // 2D Duel Answer handlers
  const handleSelectAnswer = (qId: string, optIndex: number) => {
    setUserAnswers(prev => ({ ...prev, [qId]: optIndex }));
    setSkippedQuestions(prev => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
  };

  const handleTacticalSkip = (qId: string) => {
    setSkippedQuestions(prev => ({ ...prev, [qId]: true }));
    setUserAnswers(prev => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
  };

  // Calculate & Submit Battle Drill
  const handleCalculateScore = () => {
    const questions = currentArc.testStage.questions;
    let rawScore = 0;
    let correctCount = 0;
    let answeredCount = 0;
    let skippedCount = 0;
    const maxScore = questions.length * 2.5;

    questions.forEach((q) => {
      if (skippedQuestions[q.id]) {
        skippedCount++;
      } else if (userAnswers[q.id] !== undefined) {
        answeredCount++;
        if (userAnswers[q.id] === q.correctIndex) {
          rawScore += 2.5;
          correctCount++;
        } else {
          rawScore -= 0.833;
        }
      }
    });

    const percentage = Math.max(0, Math.round((Math.max(0, rawScore) / maxScore) * 100));
    const passed = percentage >= 80;
    const sessionAccuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : percentage;

    const result = { rawScore: Number(rawScore.toFixed(3)), percentage, passed };
    setLastScoreResult(result);
    setDrillSubmitted(true);

    // Log session to Recharts Performance Trend (last 5 combat sessions + INT/AGI growth)
    recordCombatSessionResult(currentUser.email, {
      sourceTitle: `Arc ${currentArc.arcNumber}: ${currentArc.title}`,
      shortTag: `L${currentArc.arcNumber}`,
      accuracy: sessionAccuracy,
      netScore: rawScore,
      correctCount,
      answeredCount,
      skippedCount,
      avgTimeRemainingSec: passed ? 26 : 16,
    });

    // Save score in local storage & unlock next level if >= 80%
    const updated = saveUserArcScore(currentUser.email, currentArc.id, percentage);
    setUserArcScores(updated.progress);

    if (onCombatActivityLogged) {
      onCombatActivityLogged();
    }

    if (passed) {
      animeSoundFX.playBattleDayChime();
      setShowVictoryModal(true);
    } else {
      animeSoundFX.playTrapHitThud();
      setShowZenkaiModal(true);
    }
  };

  // Reset drill for retry
  const handleRetryDrill = () => {
    setUserAnswers({});
    setSkippedQuestions({});
    setDrillSubmitted(false);
    setLastScoreResult(null);
    setShowZenkaiModal(false);
  };

  return (
    <div className="w-full space-y-6">
      {/* LEVEL BANNER & 3-STEP STAGE TABS */}
      <div className="rounded-3xl border border-amber-500/30 bg-slate-950/90 p-5 sm:p-7 shadow-2xl relative overflow-hidden">
        {/* Level Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-3 py-0.5 rounded-full text-[10px] font-mono-code font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {currentArc.subjectBadge}
              </span>
              <span className="text-xs text-slate-400 font-mono-code">
                Level {currentArc.arcNumber} of 8
              </span>
              {arcProgress.passed && (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono-code text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Cleared ({arcProgress.scorePercent}%)</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold font-serif-legal text-white">
              {currentArc.title}
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {currentArc.subtitle}
            </p>
          </div>

          {/* Quick Champion Avatar Selector Badge */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-2 shrink-0">
            <span className="text-xs text-slate-400 font-medium pl-1">Champion:</span>
            <div className="flex items-center gap-1">
              {CHAMPIONS.map((champ) => {
                const isSelected = selectedChampion.id === champ.id;
                return (
                  <button
                    key={champ.id}
                    onClick={() => handleSwitchChampion(champ)}
                    title={`Switch to ${champ.name}`}
                    className={`p-1.5 rounded-xl transition-all cursor-pointer text-sm ${
                      isSelected
                        ? 'bg-amber-500/20 border border-amber-500 shadow-md scale-105'
                        : 'hover:bg-slate-800 border border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <span>{champ.icon}</span>
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-amber-300 pr-1">{selectedChampion.name}</span>
          </div>
        </div>

        {/* 3-STEP PROGRESSIVE STAGE SWITCHER */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-5">
          {/* Step 1 */}
          <button
            onClick={() => setActiveStep(1)}
            className={`py-3 px-3 sm:px-4 rounded-2xl text-left border transition-all cursor-pointer flex items-center gap-3 ${
              activeStep === 1
                ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-950/40'
                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
              activeStep === 1 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}>
              1
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">Scroll of Knowledge</div>
              <div className="text-[10px] text-slate-400 truncate hidden sm:block">Bare Act &amp; Anime Lore</div>
            </div>
          </button>

          {/* Step 2 */}
          <button
            onClick={() => setActiveStep(2)}
            className={`py-3 px-3 sm:px-4 rounded-2xl text-left border transition-all cursor-pointer flex items-center gap-3 ${
              activeStep === 2
                ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-950/40'
                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
              activeStep === 2 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}>
              2
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">Audio Sensei</div>
              <div className="text-[10px] text-slate-400 truncate hidden sm:block">In-Browser Voice Briefing</div>
            </div>
          </button>

          {/* Step 3 */}
          <button
            onClick={() => setActiveStep(3)}
            className={`py-3 px-3 sm:px-4 rounded-2xl text-left border transition-all cursor-pointer flex items-center gap-3 ${
              activeStep === 3
                ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-950/40'
                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
              activeStep === 3 ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}>
              3
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">Boss Duel (2D Arena)</div>
              <div className="text-[10px] text-slate-400 truncate hidden sm:block">35s OMR Clock Duel</div>
            </div>
          </button>
        </div>
      </div>

      {/* ACTIVE STAGE CONTENT */}
      {/* STEP 1: SCROLL OF KNOWLEDGE */}
      {activeStep === 1 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* Statutory Bare Act Provisions */}
          <div className="rounded-3xl border border-amber-500/30 bg-slate-950/90 p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-bold font-serif-legal text-white">
                  Statutory Bare Act Ingredients (Zero Fluff)
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenDeepFocus && (
                  <button
                    onClick={onOpenDeepFocus}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                    title="Start a 25-minute Deep Focus block on this module"
                  >
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Deep Focus</span>
                  </button>
                )}

                {onOpenKnowledgeVault && (
                  <button
                    onClick={onOpenKnowledgeVault}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
                    title="Consult Static PDFs and Case Briefs in the Knowledge Vault"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Vault PDFs</span>
                  </button>
                )}

                {onOpenQuickFire && (
                  <button
                    onClick={onOpenQuickFire}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
                    title="Practice Rapid-Fire Recall of CrPC and IPC sections with snappy 2D card reveals"
                  >
                    <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>Quick-Fire</span>
                  </button>
                )}

                <button
                  onClick={onOpenWhisMatrix}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  <span>Statutory Matrix</span>
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
              {currentArc.readStage.overview}
            </p>

            {/* Key Sections Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentArc.readStage.keySections.map((sec, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-amber-300 font-mono-code px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                      {sec.section}
                    </span>
                    {sec.punishment && (
                      <span className="text-[10px] text-slate-400 font-mono-code">
                        {sec.punishment}
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-xs text-white">
                    {sec.title}
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {sec.ingredients.map((ing, iIdx) => (
                      <li key={iIdx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                        <span className="leading-relaxed">{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Numerical Thresholds Ribbon */}
            <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-2">
              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5 font-mono-code">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>UPSC NUMERICAL THRESHOLDS (MEMORIZE VERBATIM)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
                {currentArc.readStage.numericalThresholds.map((num, nIdx) => (
                  <div key={nIdx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="font-mono-code text-[11px]">{num}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Anime Combat Lore Translation */}
          <div className="rounded-3xl border border-indigo-500/30 bg-slate-950/90 p-6 sm:p-8 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold font-serif-legal text-white">
                Anime Combat Heuristic: {currentArc.understandStage.animeModelTitle}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                <span className="text-[10px] font-mono-code text-indigo-400 uppercase font-bold">Anime Technique</span>
                <p className="text-slate-200 font-semibold">{currentArc.understandStage.animeConcept}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                <span className="text-[10px] font-mono-code text-amber-400 uppercase font-bold">Legal Doctrine</span>
                <p className="text-slate-200 font-semibold">{currentArc.understandStage.doctrine}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed p-4 rounded-2xl bg-slate-900/50 border border-slate-800">
              {currentArc.understandStage.visualBreakdown}
            </p>

            <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong>Tactical Prosecution Strategy:</strong> {currentArc.understandStage.tacticalProsecutionTip}
              </div>
            </div>
          </div>

          {/* Advance CTA */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setActiveStep(2)}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs tracking-wide shadow-xl shadow-amber-500/20 flex items-center gap-2 cursor-pointer transition-all"
            >
              <span>Scroll Mastered &rarr; Proceed to Audio Sensei</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 2: AUDIO SENSEI */}
      {activeStep === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          <div className="rounded-3xl border border-amber-500/30 bg-slate-950/90 p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Web Speech API &bull; Hands-Free Auditory Learning</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold font-serif-legal text-white">
                  Audio Sensei Voice Coach Briefing
                </h3>
              </div>

              {/* Speed Controls */}
              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-1">
                <span className="text-[10px] text-slate-400 font-mono-code px-2">Speed:</span>
                {[1.0, 1.25, 1.5].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => handleSpeedChange(speed)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono-code font-bold transition-all cursor-pointer ${
                      playbackSpeed === speed
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>

            {/* Audio Player Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 flex flex-col items-center text-center space-y-4">
              {/* Animated Wave Bars */}
              <div className="flex items-center gap-1 h-8">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      isPlayingAudio
                        ? 'bg-cyan-400 animate-pulse'
                        : 'bg-slate-700 h-2'
                    }`}
                    style={{
                      height: isPlayingAudio ? `${Math.sin(i * 0.8) * 16 + 18}px` : '6px',
                      animationDelay: `${i * 100}ms`
                    }}
                  />
                ))}
              </div>

              <div className="max-w-md">
                <div className="text-sm font-bold text-white mb-1">
                  {currentArc.listenStage.voiceSummary}
                </div>
                <div className="text-xs text-slate-400">
                  Phonetic statutory reading calibrated for cognitive retention.
                </div>
              </div>

              {/* Play / Stop Button */}
              <button
                onClick={handleToggleAudio}
                className={`px-8 py-3 rounded-2xl font-bold text-xs tracking-wide flex items-center gap-2.5 cursor-pointer shadow-xl transition-all ${
                  isPlayingAudio
                    ? 'bg-red-500 hover:bg-red-400 text-white shadow-red-500/25'
                    : 'bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-slate-950 shadow-cyan-500/25'
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause Audio Briefing</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-slate-950" />
                    <span>Listen to Sensei Briefing</span>
                  </>
                )}
              </button>
            </div>

            {/* Written Spoken Script */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono-code text-slate-400 uppercase font-bold">
                Spoken Script Transcript:
              </span>
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans">
                {currentArc.listenStage.audioTranscript}
              </div>
            </div>
          </div>

          {/* Advance CTA */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setActiveStep(1)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-all"
            >
              &larr; Back to Scroll
            </button>

            <button
              onClick={() => setActiveStep(3)}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs tracking-wide shadow-xl shadow-amber-500/20 flex items-center gap-2 cursor-pointer transition-all"
            >
              <span>Tactical Briefing Clear &rarr; Enter 2D Boss Duel</span>
              <Swords className="w-4 h-4 text-slate-950" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: BOSS DUEL (2D COMBAT ARENA) */}
      {activeStep === 3 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {/* 2D Combat Arena Component */}
          <BattleArena2D
            currentArcTitle={currentArc.title}
            arcNumber={currentArc.arcNumber}
            questions={currentArc.testStage.questions}
            userAnswers={userAnswers}
            skippedQuestions={skippedQuestions}
            onSelectAnswer={handleSelectAnswer}
            onTacticalSkip={handleTacticalSkip}
            drillSubmitted={drillSubmitted}
            onCompleteDrill={handleCalculateScore}
          />

          {/* Submit Drill & Scoring Bar */}
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <Swords className="w-4 h-4 text-amber-400" />
                <span>UPSC Delhi APP Negative Marking Rules:</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                +2.5 Marks per Hit &bull; -0.833 Marks per Error &bull; 0 Penalty for Tactical Dodge Skips &bull; 80% Passing Floor.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {drillSubmitted ? (
                <button
                  onClick={handleRetryDrill}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                  <span>Retry Boss Duel</span>
                </button>
              ) : (
                <button
                  onClick={handleCalculateScore}
                  className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Trophy className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                  <span>Submit Boss Battle</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* VICTORY FANFARE MODAL */}
      <AnimatePresence>
        {showVictoryModal && lastScoreResult && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg rounded-3xl border border-emerald-500/50 bg-[#070D18] p-7 text-center text-white shadow-2xl relative overflow-hidden"
            >
              {/* Glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

              <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-amber-400" />
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>LEVEL CLEARED! VICTORY FANFARE</span>
              </div>

              <h2 className="text-2xl font-bold font-serif-legal text-white mb-1">
                {currentArc.title} Conquered!
              </h2>

              <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed mb-5">
                Whis Sensei: &quot;Ho-ho! Impeccable statutory discipline. Your decision speed on the operative words was worthy of the Top 1%.&quot;
              </p>

              {/* Score Card */}
              <div className="grid grid-cols-2 gap-3 mb-6 bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-400 font-mono-code uppercase">Score Percentage</div>
                  <div className="text-2xl font-black text-emerald-400 font-mono-code">
                    {lastScoreResult.percentage}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-mono-code uppercase">Power Ki Surge</div>
                  <div className="text-2xl font-black text-amber-400 font-mono-code">
                    +5,000 Ki
                  </div>
                </div>
              </div>

              {/* Advance Button */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setShowVictoryModal(false)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Review Answers
                </button>

                {currentArcIndex < 7 ? (
                  <button
                    onClick={() => {
                      setShowVictoryModal(false);
                      onSelectLevel(currentArcIndex + 1);
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                  >
                    <span>Advance to Level {currentArcIndex + 2} &rarr;</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => setShowVictoryModal(false)}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    All 8 Levels Cleared! Ultra Instinct Master!
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ZENKAI BOOST RETRY MODAL (When Score < 80%) */}
      <AnimatePresence>
        {showZenkaiModal && lastScoreResult && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg rounded-3xl border border-red-500/40 bg-[#120808] p-7 text-center text-white shadow-2xl relative overflow-hidden"
            >
              <div className="w-16 h-16 rounded-3xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-semibold mb-2">
                <Flame className="w-3.5 h-3.5 text-red-400" />
                <span>ZENKAI BOOST REQUIRED (&lt; 80% SCORE)</span>
              </div>

              <h2 className="text-2xl font-bold font-serif-legal text-white mb-2">
                Trial Incomplete: {lastScoreResult.percentage}%
              </h2>

              <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed mb-5">
                Whis Sensei: &quot;Ho-ho! You rushed your decision before checking the operative exception. In the actual UPSC examination, unforced guesses cost 0.833 marks. To join the top 1%, 80% is the non-negotiable threshold. Let us dust off your techniques and retry!&quot;
              </p>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => {
                    setShowZenkaiModal(false);
                    setActiveStep(1);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Review Scroll (Step 1)
                </button>

                <button
                  onClick={handleRetryDrill}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <RotateCcw className="w-4 h-4 text-slate-950" />
                  <span>Activate Zenkai Boost &amp; Retry Duel</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RPGGameEngine;
