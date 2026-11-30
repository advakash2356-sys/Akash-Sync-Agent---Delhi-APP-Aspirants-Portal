/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * AppiX 2026/2027 Mobile-First One-Handed Spatial Liquid Glass Lobby + KBC Focus Arena
 * - Top Safe-Area Compact Glass Status Bar: [ E-RANK • LV.1 ]  🔥3d  [👻 4]
 * - Upper 45%: Interactive 3D Solo Leveling Tower (Drag to spin, tap floor)
 * - Lower 55%: Tactile Liquid Glass Thumb Zone with full-width 56px CTA
 * - Slide-Up KBC Liquid Glass Bottom Sheet (4 stacked 54px pills, [Old↔New], 45s timer, 750ms auto-advance)
 * - Web Audio 2D SFX (Metallic Clash, Dull Thud, Upbeat Chime) + Combat Session Tracking
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Volume2,
  VolumeX,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Scale,
  X,
  Flame,
  ShieldAlert,
  RotateCcw,
  Layers,
} from 'lucide-react';
import MobileSpatialTower3D from './MobileSpatialTower3D';
import {
  MOBILE_KBC_FLOORS,
  ALL_MOBILE_KBC_QUESTIONS,
  MobileKbcQuestion,
  MobileKbcState,
  loadMobileKbcState,
  saveMobileKbcState,
  computeKbcRank,
} from '../services/mobileKbcData';
import { animeSoundFX, SFX_TOGGLED_EVENT } from '../services/soundFX';
import { recordCombatSessionResult } from '../services/combatSessionStorage';
import {
  QuizVoiceCommand,
  useVoiceStudioState,
  voiceStudio,
} from '../services/voiceStudio';
import { VoiceQuizStrip, VoiceSpeakButton } from './VoiceStudioControls';

interface MobileSpatialLobbyKBCProps {
  userEmail?: string;
  onJumpToCampaign: () => void;
  onRewardBonusXP?: (amount: number) => void;
}

const QUESTION_TIMER_SEC = 45;

export const MobileSpatialLobbyKBC: React.FC<MobileSpatialLobbyKBCProps> = ({
  userEmail,
  onJumpToCampaign,
  onRewardBonusXP,
}) => {
  const [kbcState, setKbcState] = useState<MobileKbcState>(() => loadMobileKbcState());
  const [selectedFloorNum, setSelectedFloorNum] = useState<number>(() => loadMobileKbcState().unlockedFloor);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => animeSoundFX.isEnabled());
  const [levelUpPulseKey, setLevelUpPulseKey] = useState<number>(0);
  const [levelUpBanner, setLevelUpBanner] = useState<string | null>(null);

  // KBC Bottom-Sheet Focus Arena states
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);
  const [arenaMode, setArenaMode] = useState<'floor' | 'shadow_mistakes'>('floor');
  const [arenaTitle, setArenaTitle] = useState<string>('FLOOR 1 • BNSS ARREST');
  const [arenaQuestions, setArenaQuestions] = useState<MobileKbcQuestion[]>([]);
  const [qIndex, setQIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(QUESTION_TIMER_SEC);
  const [showBridge, setShowBridge] = useState<boolean>(false);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [floatingXpKey, setFloatingXpKey] = useState<number>(0);

  // Live sprint telemetry for Recharts Performance Trend logging
  const sprintStatsRef = useRef({
    correctCount: 0,
    answeredCount: 0,
    totalRemainingSec: 0,
  });
  const autoAdvanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncSfx = (ev: Event) => {
      const detail = (ev as CustomEvent<{ enabled: boolean }>).detail;
      if (detail && typeof detail.enabled === 'boolean') {
        setSfxEnabled(detail.enabled);
      }
    };
    window.addEventListener(SFX_TOGGLED_EVENT, syncSfx);
    return () => window.removeEventListener(SFX_TOGGLED_EVENT, syncSfx);
  }, []);

  const voiceState = useVoiceStudioState();

  // Cleanup auto-advance timeout & active audio/mic on unmount or sheet close
  useEffect(() => {
    if (!sheetOpen) {
      voiceStudio.stopSpeaking();
      voiceStudio.cancelListening();
    }
  }, [sheetOpen]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
      voiceStudio.stopSpeaking();
      voiceStudio.cancelListening();
    };
  }, []);

  const activeFloor = useMemo(
    () =>
      MOBILE_KBC_FLOORS.find((f) => f.floorNumber === selectedFloorNum) ||
      MOBILE_KBC_FLOORS[0],
    [selectedFloorNum]
  );

  const currentQuestion: MobileKbcQuestion | undefined = arenaQuestions[qIndex];
  const isMonarchEnergy = kbcState.level >= 35 || kbcState.unlockedFloor >= 4;

  // Countdown timer inside KBC Focus Arena
  useEffect(() => {
    if (!sheetOpen || answerState !== 'idle' || !currentQuestion) return;
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          // Treat timeout as missed question so student sees the 1-line rule
          handleSelectOption(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen, answerState, qIndex, currentQuestion?.id]);

  // Laptop keyboard shortcuts 1-4 inside KBC Focus Arena
  useEffect(() => {
    if (!sheetOpen || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (answerState === 'idle') {
        if (e.key === '1') handleSelectOption(0);
        else if (e.key === '2') handleSelectOption(1);
        else if (e.key === '3') handleSelectOption(2);
        else if (e.key === '4') handleSelectOption(3);
      } else if (answerState === 'wrong' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advanceToNextOrFinish();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen, currentQuestion, answerState, qIndex, arenaQuestions]);

  const buildKbcQuestionSpeech = (q: MobileKbcQuestion) =>
    `${q.sectionTag}. ${q.question} Option A: ${q.options[0]}. Option B: ${q.options[1]}. Option C: ${q.options[2]}. Option D: ${q.options[3]}.`;

  const buildKbcAnswerSpeech = (q: MobileKbcQuestion) => {
    const letter = String.fromCharCode(65 + q.correctIndex);
    return `Correct answer is Option ${letter}: ${q.options[q.correctIndex]}. Legal rule: ${q.oneLineRule}. Comparison: ${q.oldVsNewBridge}.`;
  };

  // Auto-Read new KBC questions and revealed legal rules when Auto-Read is toggled ON
  useEffect(() => {
    if (!sheetOpen || !currentQuestion) return;
    if (!voiceState.settings.autoRead) return;

    if (answerState === 'idle') {
      void voiceStudio.speak(
        `kbc-q-${currentQuestion.id}`,
        buildKbcQuestionSpeech(currentQuestion),
        { toggleIfActive: false }
      );
    } else if (answerState === 'wrong') {
      void voiceStudio.speak(
        `kbc-ans-${currentQuestion.id}`,
        buildKbcAnswerSpeech(currentQuestion),
        { toggleIfActive: false }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen, currentQuestion?.id, answerState, voiceState.settings.autoRead]);

  const handleKbcVoiceCommand = (cmd: QuizVoiceCommand) => {
    if (!currentQuestion) return;
    if (cmd.type === 'select_option' && answerState === 'idle') {
      handleSelectOption(cmd.index);
    } else if (cmd.type === 'next' && answerState !== 'idle') {
      advanceToNextOrFinish();
    } else if (cmd.type === 'repeat_question') {
      void voiceStudio.speak(
        `kbc-q-${currentQuestion.id}`,
        buildKbcQuestionSpeech(currentQuestion),
        { toggleIfActive: false }
      );
    } else if (cmd.type === 'play_answer') {
      void voiceStudio.speak(
        `kbc-ans-${currentQuestion.id}`,
        buildKbcAnswerSpeech(currentQuestion),
        { toggleIfActive: false }
      );
    } else if (cmd.type === 'toggle_bridge') {
      setShowBridge((prev) => {
        const next = !prev;
        if (next) {
          void voiceStudio.speak(
            `kbc-bridge-${currentQuestion.id}`,
            `Statutory comparison: ${currentQuestion.oldVsNewBridge}`,
            { toggleIfActive: false }
          );
        }
        return next;
      });
    } else if (cmd.type === 'stop') {
      voiceStudio.stopSpeaking();
    }
  };

  const startFloorSprint = (floorNum: number) => {
    const floor = MOBILE_KBC_FLOORS.find((f) => f.floorNumber === floorNum) || MOBILE_KBC_FLOORS[0];
    setSelectedFloorNum(floor.floorNumber);
    setArenaMode('floor');
    setArenaTitle(floor.codeName);
    setArenaQuestions(floor.questions);
    setQIndex(0);
    setTimeLeft(QUESTION_TIMER_SEC);
    setShowBridge(false);
    setSelectedOpt(null);
    setAnswerState('idle');
    sprintStatsRef.current = { correctCount: 0, answeredCount: 0, totalRemainingSec: 0 };
    setSheetOpen(true);
  };

  const startShadowMistakeDrill = () => {
    const mistakeMap = new Map(ALL_MOBILE_KBC_QUESTIONS.map((q) => [q.id, q]));
    let pool = kbcState.shadowMistakes
      .map((id) => mistakeMap.get(id))
      .filter((q): q is MobileKbcQuestion => Boolean(q));

    if (pool.length === 0) {
      pool = ALL_MOBILE_KBC_QUESTIONS.slice(0, 4);
    } else {
      pool = pool.slice(0, 4);
    }

    setArenaMode('shadow_mistakes');
    setArenaTitle(`SHADOW MISTAKES • ${pool.length}Q PURGE`);
    setArenaQuestions(pool);
    setQIndex(0);
    setTimeLeft(QUESTION_TIMER_SEC);
    setShowBridge(false);
    setSelectedOpt(null);
    setAnswerState('idle');
    sprintStatsRef.current = { correctCount: 0, answeredCount: 0, totalRemainingSec: 0 };
    setSheetOpen(true);
  };

  const finalizeSprintAndLevelUp = () => {
    setSheetOpen(false);
    setSelectedOpt(null);
    setAnswerState('idle');

    const { correctCount, answeredCount, totalRemainingSec } = sprintStatsRef.current;
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    const avgRemain = answeredCount > 0 ? Math.round(totalRemainingSec / answeredCount) : 0;
    const netScore = correctCount * 2.5 - Math.max(0, answeredCount - correctCount) * 0.833;

    // Record to Performance Trend history (Recharts)
    recordCombatSessionResult(userEmail, {
      sourceTitle: arenaTitle,
      shortTag: arenaMode === 'shadow_mistakes' ? 'Shadow' : `Fl.${selectedFloorNum}`,
      accuracy,
      netScore,
      correctCount,
      answeredCount,
      skippedCount: 0,
      avgTimeRemainingSec: avgRemain,
    });

    // Trigger upbeat anime victory chime & 3D tower level-up sequence
    animeSoundFX.playBattleDayChime();

    setKbcState((prev) => {
      const gainedXp = correctCount * 25 + 50;
      const nextLevel = Math.min(100, prev.level + (accuracy >= 50 ? 2 : 1));
      const shouldUnlockNext =
        arenaMode === 'floor' &&
        selectedFloorNum >= prev.unlockedFloor &&
        prev.unlockedFloor < MOBILE_KBC_FLOORS.length;
      const nextUnlocked = shouldUnlockNext ? prev.unlockedFloor + 1 : prev.unlockedFloor;
      const completedFloors =
        arenaMode === 'floor' && !prev.completedFloors.includes(selectedFloorNum)
          ? [...prev.completedFloors, selectedFloorNum]
          : prev.completedFloors;

      const updated = saveMobileKbcState({
        ...prev,
        level: nextLevel,
        xp: prev.xp + gainedXp,
        rank: computeKbcRank(nextLevel),
        unlockedFloor: nextUnlocked,
        completedFloors,
        lastPlayedDate: new Date().toISOString().slice(0, 10),
      });

      if (shouldUnlockNext) {
        setSelectedFloorNum(nextUnlocked);
        setLevelUpBanner(
          `FLOOR ${nextUnlocked} RISEN! ${updated.rank} • LV.${updated.level} (+${gainedXp} XP)`
        );
      } else {
        setLevelUpBanner(
          `SPRINT CLEARED (${accuracy}%) • ${updated.rank} LV.${updated.level} (+${gainedXp} XP)`
        );
      }
      return updated;
    });

    if (onRewardBonusXP) {
      onRewardBonusXP(correctCount * 25 + 50);
    }

    // Wake 3D Tower & fire rising floor shockwave pulse
    setLevelUpPulseKey((k) => k + 1);
    window.setTimeout(() => setLevelUpBanner(null), 4200);
  };

  const advanceToNextOrFinish = () => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (qIndex + 1 < arenaQuestions.length) {
      setQIndex((prev) => prev + 1);
      setTimeLeft(QUESTION_TIMER_SEC);
      setShowBridge(false);
      setSelectedOpt(null);
      setAnswerState('idle');
    } else {
      finalizeSprintAndLevelUp();
    }
  };

  const handleSelectOption = (optIdx: number) => {
    if (answerState !== 'idle' || !currentQuestion) return;

    const isCorrect = optIdx === currentQuestion.correctIndex;
    setSelectedOpt(optIdx);
    sprintStatsRef.current.answeredCount += 1;
    sprintStatsRef.current.totalRemainingSec += timeLeft;

    if (isCorrect) {
      sprintStatsRef.current.correctCount += 1;
      setAnswerState('correct');
      setFloatingXpKey((k) => k + 1);
      // 2D Anime SFX: Metallic Clash!
      animeSoundFX.playMetallicClash();

      // Credit instant XP & clear from shadowMistakes if cured in revision
      setKbcState((prev) => {
        const nextMistakes = prev.shadowMistakes.filter((id) => id !== currentQuestion.id);
        return saveMobileKbcState({
          ...prev,
          xp: prev.xp + 25,
          shadowMistakes: nextMistakes,
        });
      });

      // Zero-Friction Auto-Advance after 750ms
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        advanceToNextOrFinish();
      }, 750);
    } else {
      setAnswerState('wrong');
      // 2D Anime SFX: Low-Frequency Dull Thud!
      animeSoundFX.playTrapHitThud();

      // Log question ID into shadowMistakes (👻)
      setKbcState((prev) => {
        if (prev.shadowMistakes.includes(currentQuestion.id)) return prev;
        return saveMobileKbcState({
          ...prev,
          shadowMistakes: [currentQuestion.id, ...prev.shadowMistakes],
        });
      });
    }
  };

  const handlePreviewStageJump = (targetFloor: number, targetLevel: number) => {
    const nextState = saveMobileKbcState({
      ...kbcState,
      level: targetLevel,
      unlockedFloor: targetFloor,
      rank: computeKbcRank(targetLevel),
    });
    setKbcState(nextState);
    setSelectedFloorNum(targetFloor);
    setLevelUpPulseKey((k) => k + 1);
  };

  return (
    <section
      className="relative w-full min-h-[100dvh] bg-[#06070B] text-[#F8FAFC] flex flex-col justify-between overflow-x-clip border-b border-white/10"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      {/* 1. TOP SAFE-AREA COMPACT LIQUID GLASS STATUS BAR */}
      <div className="relative z-20 w-full max-w-[540px] mx-auto px-4 pt-3 pb-1 flex items-center justify-between gap-2">
        {/* Left Glass Pill: [ E-RANK • LV.1 ] */}
        <div
          className={`liquid-glass-pill px-3 py-1.5 rounded-full font-mono-code text-[11px] sm:text-xs font-extrabold tracking-wide flex items-center gap-1.5 ${
            isMonarchEnergy ? 'text-purple-300 border-purple-400/35' : 'text-sky-300 border-sky-400/35'
          }`}
        >
          <span>{kbcState.rank}</span>
          <span className="opacity-50">&bull;</span>
          <span className="text-white tabular-nums">LV.{kbcState.level}</span>
        </div>

        {/* Center Pill: 🔥 3d */}
        <div className="liquid-glass-pill px-3 py-1.5 rounded-full font-mono-code text-[11px] sm:text-xs font-bold text-amber-300 flex items-center gap-1 tabular-nums">
          <span aria-hidden="true">🔥</span>
          <span>{kbcState.streakDays}d</span>
        </div>

        {/* Right Controls: [👻 N] Shadow Mistakes Drill + 2D Audio SFX Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={startShadowMistakeDrill}
            className="liquid-glass-pill px-3 py-1.5 rounded-full font-mono-code text-[11px] sm:text-xs font-extrabold text-rose-300 hover:text-white active:scale-[0.96] transition-transform cursor-pointer flex items-center gap-1.5 tabular-nums"
            title="Launch 4-question KBC Shadow Mistakes revision drill"
          >
            <span aria-hidden="true">👻</span>
            <span>{kbcState.shadowMistakes.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setSfxEnabled(animeSoundFX.toggle())}
            className="liquid-glass-pill p-1.5 rounded-full text-slate-300 hover:text-white active:scale-[0.95] transition-transform cursor-pointer"
            title={sfxEnabled ? 'Mute 2D Anime Sound FX' : 'Enable 2D Anime Sound FX'}
            aria-label={sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {sfxEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-sky-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
            )}
          </button>
        </div>
      </div>

      {/* 2. UPPER 45% VIEWPORT: LIVE 3D SOLO LEVELING TOWER STAGE */}
      <div className="relative z-10 w-full flex-1 min-h-[300px] h-[44dvh] max-h-[440px] flex items-center justify-center">
        <MobileSpatialTower3D
          unlockedFloor={kbcState.unlockedFloor}
          activeFloor={selectedFloorNum}
          level={kbcState.level}
          paused={sheetOpen}
          levelUpPulseKey={levelUpPulseKey}
          onTapFloor={(floorNum) => startFloorSprint(floorNum)}
        />

        {/* Subtle Level-Up Toast Banner when sheet closes after Q4 */}
        <AnimatePresence>
          {levelUpBanner && !sheetOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.94 }}
              className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full liquid-glass-surface border border-sky-400/50 text-xs font-mono-code font-black text-sky-200 whitespace-nowrap shadow-2xl flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{levelUpBanner}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle interactive gesture hint & quick 3D stage preview */}
        {!sheetOpen && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#06070B]/70 border border-white/10 text-[10px] font-mono-code text-slate-400">
            <span>Drag to spin &bull; Tap floor</span>
            <span className="text-slate-600">|</span>
            {[
              { label: 'F1', fl: 1, lv: 1 },
              { label: 'F3', fl: 3, lv: 15 },
              { label: 'BOSS', fl: 5, lv: 40 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePreviewStageJump(preset.fl, preset.lv)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-bold cursor-pointer transition-colors ${
                  kbcState.unlockedFloor === preset.fl
                    ? preset.fl === 5
                      ? 'bg-rose-500/25 text-rose-300'
                      : 'bg-sky-500/25 text-sky-300'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={`Preview ${preset.label} 3D Tower Stage`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. LOWER 55% THUMB-ZONE DOCK (One-Handed Liquid Glass Ergonomics) */}
      <div className="relative z-20 w-full max-w-[540px] mx-auto px-4 pb-6 pt-2 flex flex-col gap-3">
        <div className="liquid-glass-surface p-5 space-y-4">
          {/* Active Floor Title & Subtext */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono-code font-bold uppercase ${
                    activeFloor.isBossFloor
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : isMonarchEnergy
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-400/35'
                      : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                  }`}
                >
                  {activeFloor.isBossFloor ? 'CRIMSON BOSS RING' : 'ACTIVE FLOOR'}
                </span>
                <span className="text-[11px] font-mono-code text-slate-400 tabular-nums">
                  {kbcState.xp.toLocaleString()} XP
                </span>
              </div>

              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#F8FAFC]">
                {activeFloor.codeName}
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-400 font-medium">
                {activeFloor.subtitle} &bull; {activeFloor.shortTitle}
              </p>
            </div>

            {kbcState.unlockedFloor > 1 && (
              <button
                type="button"
                onClick={() => handlePreviewStageJump(1, 1)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white cursor-pointer"
                title="Reset preview to Floor 1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Unlocked Floor Selector Chips (Thumb-Friendly) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {MOBILE_KBC_FLOORS.map((fl) => {
              const unlocked = fl.floorNumber <= kbcState.unlockedFloor;
              const isSelected = fl.floorNumber === selectedFloorNum;
              const isCleared = kbcState.completedFloors.includes(fl.floorNumber);
              return (
                <button
                  key={fl.floorNumber}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => setSelectedFloorNum(fl.floorNumber)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-mono-code font-bold whitespace-nowrap transition-all active:scale-[0.97] ${
                    !unlocked
                      ? 'bg-white/[0.03] text-slate-600 border border-white/5 cursor-not-allowed'
                      : isSelected
                      ? fl.isBossFloor
                        ? 'bg-rose-500/25 text-rose-200 border border-rose-400/60 cursor-pointer'
                        : 'bg-sky-500/25 text-sky-200 border border-sky-400/60 cursor-pointer'
                      : 'bg-white/[0.06] text-slate-300 border border-white/10 hover:bg-white/10 cursor-pointer'
                  }`}
                >
                  {fl.isBossFloor ? 'F5 BOSS' : `F${fl.floorNumber}`}
                  {isCleared ? ' ✓' : ''}
                </button>
              );
            })}
          </div>

          {/* Full-Width 56px Thumb CTA Pill */}
          <button
            type="button"
            onClick={() => startFloorSprint(activeFloor.floorNumber)}
            className={`w-full min-h-[56px] rounded-2xl font-extrabold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 cursor-pointer transition-all active:scale-[0.97] shadow-xl ${
              activeFloor.isBossFloor
                ? 'bg-gradient-to-r from-rose-600 via-rose-500 to-pink-500 text-white shadow-rose-500/30 hover:brightness-110'
                : isMonarchEnergy
                ? 'bg-gradient-to-r from-purple-600 via-violet-500 to-sky-500 text-white shadow-purple-500/30 hover:brightness-110'
                : 'bg-gradient-to-r from-sky-400 via-cyan-400 to-sky-500 text-slate-950 shadow-sky-500/30 hover:brightness-105'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>START FLOOR {activeFloor.floorNumber} SPRINT</span>
          </button>
        </div>

        {/* Scroll Down Cue into Full Campaign Workspace (Guarantees Clear Scroll Affordance on Mobile) */}
        <button
          type="button"
          onClick={onJumpToCampaign}
          className="w-full py-2.5 px-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-mono-code text-slate-300 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
        >
          <Layers className="w-3.5 h-3.5 text-sky-400" />
          <span>Full 30-Day Campaign, Pinned Arsenal &amp; Boss Arena</span>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* ===================================================================== */}
      {/* STATE 2: LIQUID GLASS KBC BOTTOM-SHEET FOCUS ARENA (4 TACTILE TAPS)  */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {sheetOpen && currentQuestion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col justify-end bg-[#06070B]/45"
          >
            {/* Top 30% Spatial Context Window (3D Tower Paused & Blurred Behind) */}
            <div
              className="flex-1 min-h-[16dvh] sm:min-h-[24dvh] flex flex-col items-center justify-end pb-3 px-4"
              onClick={() => setSheetOpen(false)}
            >
              <div className="liquid-glass-pill px-3 py-1 rounded-full text-[10px] font-mono-code text-slate-300 flex items-center gap-2">
                <span className="text-sky-300 font-bold">{arenaTitle}</span>
                <span className="opacity-40">&bull;</span>
                <span>3D Engine Smart-Sleep Active</span>
              </div>
            </div>

            {/* Bottom 65-72% Tactile Liquid Glass KBC Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="w-full max-w-[540px] mx-auto liquid-glass-sheet rounded-t-[28px] sm:rounded-[28px] sm:mb-4 p-5 sm:p-6 max-h-[82dvh] overflow-y-auto relative"
              style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
            >
              {/* Floating +25 XP Pop-up on Correct */}
              <AnimatePresence>
                {answerState === 'correct' && (
                  <motion.div
                    key={floatingXpKey}
                    initial={{ opacity: 0, y: 12, scale: 0.9 }}
                    animate={{ opacity: 1, y: -14, scale: 1.05 }}
                    exit={{ opacity: 0, y: -28 }}
                    transition={{ duration: 0.55 }}
                    className="pointer-events-none absolute top-4 right-14 z-30 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 font-mono-code text-xs font-black shadow-lg shadow-emerald-500/40"
                  >
                    +25 XP
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Sheet Header: 4-Segment Progress Bar + Section Tag + [Old↔New] + 45s Timer */}
              <div className="flex items-center justify-between gap-2 mb-4">
                {/* 4-segment progress indicator [■][■][ ][ ] */}
                <div className="flex items-center gap-1.5" aria-label={`Question ${qIndex + 1} of ${arenaQuestions.length}`}>
                  {arenaQuestions.map((q, idx) => (
                    <span
                      key={q.id}
                      className={`h-2.5 w-5 rounded-[4px] border transition-colors ${
                        idx < qIndex
                          ? 'bg-emerald-400 border-emerald-300'
                          : idx === qIndex
                          ? 'bg-sky-400 border-sky-200'
                          : 'bg-white/10 border-white/15'
                      }`}
                    />
                  ))}
                </div>

                {/* Section Tag + Clickable [Old ↔ New Law] Toggle Pill */}
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-[11px] font-mono-code font-bold text-sky-300">
                    {currentQuestion.sectionTag}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowBridge((b) => !b)}
                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono-code font-bold cursor-pointer transition-colors ${
                      showBridge
                        ? 'bg-purple-500/30 border-purple-400/60 text-purple-200'
                        : 'bg-white/[0.06] border-white/15 text-slate-300 hover:text-white'
                    }`}
                  >
                    Old &harr; New
                  </button>
                </div>

                {/* 45s Timer + Close */}
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono-code text-xs font-black tabular-nums ${
                      timeLeft <= 10 ? 'text-rose-400' : 'text-slate-200'
                    }`}
                  >
                    {timeLeft}s
                  </span>
                  <button
                    type="button"
                    onClick={() => setSheetOpen(false)}
                    className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white cursor-pointer"
                    aria-label="Close KBC sprint sheet"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Optional 1-line Old ↔ New Law Comparison Pill */}
              <AnimatePresence>
                {showBridge && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-3"
                  >
                    <div className="px-3 py-2 rounded-xl bg-purple-950/50 border border-purple-400/35 text-[11px] font-mono-code text-purple-200 flex items-center gap-2">
                      <Scale className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                      <span>{currentQuestion.oldVsNewBridge}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* High-Contrast Editorial Question Body (18px mobile / 21px desktop, 1.55 line-height) */}
              <p className="text-[18px] sm:text-[21px] leading-[1.55] font-medium text-[#F8FAFC] mb-3.5">
                {currentQuestion.question}
              </p>

              {/* Hybrid Voice Action Strip: Listen to Question / Answer + Hands-Free Voice Commands */}
              <div className="mb-4">
                <VoiceQuizStrip
                  contextId={`kbc-${currentQuestion.id}`}
                  questionClipId={`kbc-q-${currentQuestion.id}`}
                  questionText={buildKbcQuestionSpeech(currentQuestion)}
                  answerClipId={`kbc-ans-${currentQuestion.id}`}
                  answerText={buildKbcAnswerSpeech(currentQuestion)}
                  showAnswerButton={true}
                  answerButtonLabel="Play Answer"
                  commandHint='Say "Option A–D", "Old vs New", "Repeat", "Play Answer", or "Next"'
                  variant="glass"
                  onCommand={(cmd) => handleKbcVoiceCommand(cmd)}
                />
              </div>

              {/* 4 Stacked Full-Width 54px Thumb Pills (A, B, C, D) */}
              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isCorrectOpt = idx === currentQuestion.correctIndex;
                  const isChosen = selectedOpt === idx;

                  let pillClass =
                    'bg-white/[0.06] hover:bg-white/[0.11] border-white/15 text-[#F8FAFC]';

                  if (answerState !== 'idle') {
                    if (isCorrectOpt) {
                      pillClass =
                        'bg-emerald-500/25 border-emerald-400 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.28)]';
                    } else if (isChosen && !isCorrectOpt) {
                      pillClass =
                        'bg-rose-500/25 border-rose-400 text-rose-100 shadow-[0_0_20px_rgba(244,63,94,0.25)]';
                    } else {
                      pillClass = 'bg-white/[0.03] border-white/5 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answerState !== 'idle'}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border text-left flex items-center gap-3 transition-all active:scale-[0.98] ${
                        answerState === 'idle' ? 'cursor-pointer' : 'cursor-default'
                      } ${pillClass}`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg font-mono-code text-xs font-black flex items-center justify-center shrink-0 ${
                          answerState !== 'idle' && isCorrectOpt
                            ? 'bg-emerald-400 text-slate-950'
                            : answerState !== 'idle' && isChosen
                            ? 'bg-rose-500 text-white'
                            : 'bg-white/10 text-sky-300'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-[15px] sm:text-base font-medium leading-snug">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Wrong-Answer 1-Line Legal Rule + Full-Width Thumb NEXT QUESTION CTA */}
              <AnimatePresence>
                {answerState === 'wrong' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 space-y-3"
                  >
                    <div className="p-3.5 rounded-2xl bg-rose-950/55 border border-rose-500/40 text-xs sm:text-[13px] text-rose-100 leading-relaxed flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5">
                        <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono-code font-bold text-rose-300 uppercase mr-1.5">
                            Rule Locked:
                          </span>
                          <span>{currentQuestion.oneLineRule}</span>
                        </div>
                      </div>
                      <VoiceSpeakButton
                        clipId={`kbc-rule-${currentQuestion.id}`}
                        text={buildKbcAnswerSpeech(currentQuestion)}
                        label="Listen Rule"
                        activeLabel="Stop"
                        variant="glass"
                        size="sm"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={advanceToNextOrFinish}
                      className="w-full min-h-[54px] rounded-2xl bg-white text-slate-950 font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      <span>
                        {qIndex + 1 < arenaQuestions.length ? 'NEXT QUESTION' : 'FINISH & RAISE FLOOR'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Subtle desktop keyboard shortcut hint */}
              {answerState === 'idle' && (
                <div className="hidden sm:flex items-center justify-between mt-4 pt-3 border-t border-white/10 text-[10px] font-mono-code text-slate-500">
                  <span>Tap A–D or press keys 1–4</span>
                  <span>Correct auto-advances in 0.75s</span>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default MobileSpatialLobbyKBC;
