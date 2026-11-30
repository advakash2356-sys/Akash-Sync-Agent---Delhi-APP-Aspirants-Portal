/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Swords, 
  Shield, 
  Zap, 
  RotateCcw, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Flame, 
  Wind, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Award,
  Timer,
  Clock,
  Pause,
  Play,
  AlertTriangle,
  FileSpreadsheet,
  Info,
  CircleDot,
  Flag,
  ShieldAlert,
  Check,
  X,
  ArrowRight
} from 'lucide-react';
import { ChampionArchetype, DrillQuestion } from '../types';
import { CHAMPIONS } from '../services/arcCurriculumData';
import RedYellowConditioningCues, { deriveConditioningCues } from './RedYellowConditioningCues';
import { getCurrentUser } from '../services/aspirantStorage';
import {
  getRedTrapVault,
  getRedTrapCounts,
  logRedTrap,
  removeLuckyGuessFlag,
  RED_TRAP_VAULT_UPDATED_EVENT,
} from '../services/redTrapVaultStorage';
import RedTrapVaultModal from './RedTrapVaultModal';
import PerformanceTrendChart from './PerformanceTrendChart';
import { animeSoundFX, SFX_TOGGLED_EVENT } from '../services/soundFX';
import {
  QuizVoiceCommand,
  useVoiceStudioState,
  voiceStudio,
} from '../services/voiceStudio';
import { VoiceQuizStrip, VoiceSpeakButton } from './VoiceStudioControls';

const QUESTION_TIME_LIMIT = 50;

interface BattleArena2DProps {
  currentArcTitle: string;
  arcNumber: number;
  questions: DrillQuestion[];
  userAnswers: { [qId: string]: number };
  skippedQuestions: { [qId: string]: boolean };
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onTacticalSkip: (questionId: string) => void;
  drillSubmitted: boolean;
  onReadAloudQuestion?: (q: DrillQuestion, index: number) => void;
  onCompleteDrill?: () => void;
  userEmail?: string;
}

// Web Audio API Synthesizer for sound effects
class BattleSoundFX {
  private ctx: AudioContext | null = null;
  public soundEnabled: boolean = true;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTick() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {}
  }

  playSignatureHit(championId: string) {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (championId === 'vidyut') {
        // High energy Ki Beam sweep
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      } else if (championId === 'astra') {
        // Double laser photon blast
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.25);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (championId === 'nyaya') {
        // Chakra Vortex / Storm Blade Cyclone whirl
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.2);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.45);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      } else {
        // Heavenly Quake Punch impact
        osc.type = 'square';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch {
      // Audio context error ignore
    }
  }

  playTacticalSkip(championId: string) {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (championId === 'vidyut') {
        // Instant transmission chirp & teleport
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(1800, now + 0.15);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (championId === 'astra') {
        // Energy barrier hum
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.setValueAtTime(340, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (championId === 'nyaya') {
        // Tactical decoy log substitution "poof"
        osc.type = 'sine';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.2);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        // Sovereign healing veil chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch {
      // Audio context error ignore
    }
  }

  playDamageRecoil() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.2);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {}
  }

  playChargeWhoosh() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.25);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {}
  }

  playBeamBlast() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.35);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch {}
  }

  playImpactExplosion() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.4);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch {}
  }

  playVictoryFanfare() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime + idx * 0.12;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.22);
      });
    } catch {}
  }

  playDodgeWhoosh() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch {}
  }
}

const soundFX = new BattleSoundFX();

export const BattleArena2D: React.FC<BattleArena2DProps> = ({
  currentArcTitle,
  arcNumber,
  questions,
  userAnswers,
  skippedQuestions,
  onSelectAnswer,
  onTacticalSkip,
  drillSubmitted,
  onReadAloudQuestion,
  onCompleteDrill,
  userEmail,
}) => {
  const effectiveUserEmail = userEmail || getCurrentUser()?.email;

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
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(() => animeSoundFX.isEnabled());
  const [impactFeedback, setImpactFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [impactBurstKey, setImpactBurstKey] = useState(0);

  // Phase 3: Staged option selection, option strike-through elimination, Lucky Guess flags & Red Trap Vault
  const [pendingOptionIndex, setPendingOptionIndex] = useState<number | null>(null);
  const [eliminatedOptions, setEliminatedOptions] = useState<Record<string, number[]>>({});
  const [redTrapModalOpen, setRedTrapModalOpen] = useState(false);
  const [redTrapEntries, setRedTrapEntries] = useState(() => getRedTrapVault(effectiveUserEmail));

  useEffect(() => {
    setRedTrapEntries(getRedTrapVault(effectiveUserEmail));
    const handleVaultSync = () => {
      setRedTrapEntries(getRedTrapVault(effectiveUserEmail));
    };
    window.addEventListener(RED_TRAP_VAULT_UPDATED_EVENT, handleVaultSync);
    return () => window.removeEventListener(RED_TRAP_VAULT_UPDATED_EVENT, handleVaultSync);
  }, [effectiveUserEmail]);

  const redTrapCounts = getRedTrapCounts(redTrapEntries, effectiveUserEmail);

  // Switch combat avatar
  const handleSwitchChampion = (champ: ChampionArchetype) => {
    setSelectedChampion(champ);
    if (typeof window !== 'undefined') {
      localStorage.setItem('akash_selected_champion_id', champ.id);
    }
    soundFX.playSignatureHit(champ.id);
    setCombatMessage(`COMBAT AVATAR SWITCHED: ${champ.name.toUpperCase()} DEPLOYED!`);
  };

  // Test tactical skip move on demand
  const handleTestSkipAnimation = (champ: ChampionArchetype) => {
    setSelectedChampion(champ);
    if (typeof window !== 'undefined') {
      localStorage.setItem('akash_selected_champion_id', champ.id);
    }
    setBattleState('skip');
    setCombatMarkDelta('0.00 FOLD');
    setCombatMessage(`TACTICAL TEST: ${champ.name.toUpperCase()} ACTIVATED ${champ.skipAnimationName.toUpperCase()}!`);
    soundFX.playTacticalSkip(champ.id);

    setTimeout(() => {
      setBattleState('idle');
      setCombatMarkDelta(null);
    }, 2400);
  };

  // 50-Second UPSC Countdown Ring States
  const [timeLeft, setTimeLeft] = useState<number>(QUESTION_TIME_LIMIT);
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const [showOMRBudget, setShowOMRBudget] = useState<boolean>(false);
  const [showOMRGrid, setShowOMRGrid] = useState<boolean>(true);

  // Animation states on the 2D Arena Canvas
  const [battleState, setBattleState] = useState<'idle' | 'charge' | 'attack' | 'skip' | 'recoil'>('idle');
  const [combatMessage, setCombatMessage] = useState<string>('ARENA READY: SELECT OPTION + SUBMIT OR DISCIPLINED FOLD (50s RING RUNNING)');
  const [combatMarkDelta, setCombatMarkDelta] = useState<string | null>(null);
  const [targetBossNodeIndex, setTargetBossNodeIndex] = useState<number | null>(null);
  const screenShakeRef = useRef<number>(0);
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    alpha: number;
    fade: number;
  }>>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Sound enable sync with global animeSoundFX engine
  useEffect(() => {
    soundFX.soundEnabled = soundOn;
    if (animeSoundFX.isEnabled() !== soundOn) {
      animeSoundFX.setEnabled(soundOn);
    }
  }, [soundOn]);

  useEffect(() => {
    const onGlobalSfxToggle = (ev: Event) => {
      const detail = (ev as CustomEvent<{ enabled: boolean }>).detail;
      if (detail && typeof detail.enabled === 'boolean') {
        setSoundOn(detail.enabled);
        soundFX.soundEnabled = detail.enabled;
      }
    };
    window.addEventListener(SFX_TOGGLED_EVENT, onGlobalSfxToggle);
    return () => window.removeEventListener(SFX_TOGGLED_EVENT, onGlobalSfxToggle);
  }, []);

  const activeQuestion: DrillQuestion | undefined = questions[currentQIndex];
  const voiceState = useVoiceStudioState();

  const buildArenaQuestionSpeech = (q: DrillQuestion, idx: number) =>
    `Question ${idx + 1}. ${q.question} Option A: ${q.options[0]}. Option B: ${q.options[1]}. Option C: ${q.options[2]}. Option D: ${q.options[3]}.`;

  const buildArenaAnswerSpeech = (q: DrillQuestion) => {
    const letter = String.fromCharCode(65 + q.correctIndex);
    return `Correct answer is Option ${letter}: ${q.options[q.correctIndex]}. Statutory reference: ${q.statutoryReference}. Explanation: ${q.explanation}`;
  };

  // Stop voice cleanly on unmount
  useEffect(() => {
    return () => {
      voiceStudio.stopSpeaking();
      voiceStudio.cancelListening();
    };
  }, []);

  // Reset 50-second timer, staged option, and 2D impact feedback on question change
  useEffect(() => {
    setTimeLeft(QUESTION_TIME_LIMIT);
    setPendingOptionIndex(null);
    setImpactFeedback(null);
    voiceStudio.stopSpeaking();
  }, [currentQIndex]);

  // Auto-Read active question or revealed statutory explanation when Auto-Read is ON
  useEffect(() => {
    if (!activeQuestion || !voiceState.settings.autoRead) return;
    const isResolvedNow =
      userAnswers[activeQuestion.id] !== undefined || Boolean(skippedQuestions[activeQuestion.id]);
    if (isResolvedNow || drillSubmitted) {
      void voiceStudio.speak(
        `arena-ans-${activeQuestion.id}`,
        buildArenaAnswerSpeech(activeQuestion),
        { toggleIfActive: false }
      );
    } else {
      void voiceStudio.speak(
        `arena-q-${activeQuestion.id}`,
        buildArenaQuestionSpeech(activeQuestion, currentQIndex),
        { toggleIfActive: false }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeQuestion?.id,
    currentQIndex,
    userAnswers[activeQuestion?.id ?? ''],
    skippedQuestions[activeQuestion?.id ?? ''],
    drillSubmitted,
    voiceState.settings.autoRead,
  ]);

  // 50-Second Countdown Ring Interval with Auto-Fold Trigger
  useEffect(() => {
    if (drillSubmitted || !activeQuestion) return;
    const isAnswered = userAnswers[activeQuestion.id] !== undefined;
    const isSkipped = skippedQuestions[activeQuestion.id];
    if (isAnswered || isSkipped || timerPaused) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // AUTO-FOLD TRIGGER: If 50 seconds elapse without submitting, execute Disciplined Fold (0.00)!
          handleSkipClick(true);
          return 0;
        }
        if (prev <= 6 && prev > 1 && soundOn) {
          soundFX.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentQIndex, activeQuestion, userAnswers, skippedQuestions, timerPaused, drillSubmitted, soundOn]);

  // Calculate live UPSC -1/3rd session stats
  let answeredCount = 0;
  let correctCount = 0;
  let skippedCount = 0;
  let incorrectCount = 0;
  let currentRawMarks = 0;
  let resolvedWithElimination = 0;

  questions.forEach(q => {
    const elimCount = eliminatedOptions[q.id]?.length ?? 0;
    if (skippedQuestions[q.id]) {
      skippedCount++;
      if (elimCount > 0) resolvedWithElimination++;
    } else if (userAnswers[q.id] !== undefined) {
      answeredCount++;
      if (elimCount > 0) resolvedWithElimination++;
      if (userAnswers[q.id] === q.correctIndex) {
        correctCount++;
        currentRawMarks += 2.5;
      } else {
        incorrectCount++;
        currentRawMarks -= 0.833;
      }
    }
  });

  const resolvedCount = answeredCount + skippedCount;
  const maxSessionMarks = parseFloat((questions.length * 2.5).toFixed(1));
  const netScoreValue = parseFloat(currentRawMarks.toFixed(2));
  const formattedNetScore = `${netScoreValue >= 0 ? '+' : ''}${netScoreValue.toFixed(2)}`;
  const accuracyPercent = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const activeEliminatedQs = questions.filter(q => (eliminatedOptions[q.id]?.length ?? 0) > 0).length;
  const eliminationRate =
    resolvedCount > 0
      ? Math.round((resolvedWithElimination / resolvedCount) * 100)
      : activeEliminatedQs > 0
      ? 100
      : 0;
  const marksSavedByFolding = parseFloat((skippedCount * 0.833).toFixed(2));

  // Toggle strike-through elimination on a distractor option
  const toggleEliminateOption = (qId: string, optIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (drillSubmitted || userAnswers[qId] !== undefined || skippedQuestions[qId]) return;
    setEliminatedOptions(prev => {
      const current = prev[qId] || [];
      const exists = current.includes(optIdx);
      const next = exists ? current.filter(i => i !== optIdx) : [...current, optIdx];
      return { ...prev, [qId]: next };
    });
    if (pendingOptionIndex === optIdx) {
      setPendingOptionIndex(null);
    }
  };

  // Toggle "Flag Lucky Guess" on a correctly answered question
  const handleToggleLuckyGuess = (q: DrillQuestion) => {
    const existing = redTrapEntries.find(e => e.id === q.id && !e.cleared && e.reason === 'lucky_guess');
    if (existing) {
      const updated = removeLuckyGuessFlag(effectiveUserEmail, q.id);
      setRedTrapEntries(updated);
    } else {
      const updated = logRedTrap(effectiveUserEmail, {
        id: q.id,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        statutoryReference: q.statutoryReference,
        sourceArcTitle: currentArcTitle,
        reason: 'lucky_guess',
      });
      setRedTrapEntries(updated);
    }
  };

  // Trigger Action Animations & Submit Selected Answer (+2.5 / -0.833)
  const handleSubmitAnswer = () => {
    if (drillSubmitted || !activeQuestion || pendingOptionIndex === null) return;
    if (userAnswers[activeQuestion.id] !== undefined || skippedQuestions[activeQuestion.id]) return;

    const optIdx = pendingOptionIndex;
    const isCorrect = optIdx === activeQuestion.correctIndex;
    setTargetBossNodeIndex(optIdx);
    onSelectAnswer(activeQuestion.id, optIdx);

    // 2D Cel-Shaded Impact Feedback (+2.5 POWER UP! gold flash or 180ms manga impact-shake)
    setImpactFeedback(isCorrect ? 'correct' : 'wrong');
    setImpactBurstKey(k => k + 1);
    setTimeout(() => {
      setImpactFeedback(null);
    }, 1500);

    // Auto-log wrong answers directly to Red Trap Vault for T-3 mandatory retest
    if (!isCorrect) {
      const updated = logRedTrap(effectiveUserEmail, {
        id: activeQuestion.id,
        question: activeQuestion.question,
        options: activeQuestion.options,
        correctIndex: activeQuestion.correctIndex,
        explanation: activeQuestion.explanation,
        statutoryReference: activeQuestion.statutoryReference,
        sourceArcTitle: currentArcTitle,
        reason: 'wrong_answer',
        selectedWrongIndex: optIdx,
      });
      setRedTrapEntries(updated);
    }

    // Phase 1: Hero charges energy orb at hip (250ms)
    setBattleState('charge');
    soundFX.playChargeWhoosh();

    setTimeout(() => {
      // Phase 2: Hero thrusts palms forward and fires projectile beam (350ms)
      setBattleState('attack');
      soundFX.playBeamBlast();
      screenShakeRef.current = 10;

      // Spawn impact particles at targeted boss node
      const canvas = canvasRef.current;
      if (canvas) {
        const w = canvas.width;
        const targetX = (w / 4) * optIdx + (w / 8);
        const targetY = 55;
        const color = isCorrect ? '#FACC15' : '#EF4444';
        for (let i = 0; i < 22; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 6 + 2;
          particlesRef.current.push({
            x: targetX,
            y: targetY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 4 + 2,
            color,
            alpha: 1,
            fade: Math.random() * 0.04 + 0.02
          });
        }
      }

      setTimeout(() => {
        // Phase 3: Impact Explosion & Conditioned Score Banner + 2D Anime Sound FX
        if (isCorrect) {
          animeSoundFX.playMetallicClash();
          setCombatMarkDelta('+2.5 MARKS');
          setCombatMessage('LOCKED [YELLOW]. Exact statutory trigger spotted. +2.5 marks banked.');
        } else {
          animeSoundFX.playTrapHitThud();
          setCombatMarkDelta('-0.833 MARKS');
          setCombatMessage('TRAP HIT [RED] (-0.833). Logged to Red Trap Vault for T-3 retest.');
        }

        setTimeout(() => {
          setBattleState('idle');
          setCombatMarkDelta(null);
          setTargetBossNodeIndex(null);
        }, 1200);
      }, 350);
    }, 250);
  };

  const handleSkipClick = (isAutoDodge = false) => {
    if (drillSubmitted || !activeQuestion) return;
    if (userAnswers[activeQuestion.id] !== undefined || skippedQuestions[activeQuestion.id]) return;

    setPendingOptionIndex(null);
    onTacticalSkip(activeQuestion.id);
    setBattleState('skip');
    setCombatMarkDelta('0.00 FOLD');
    animeSoundFX.playDisciplinedFold();

    if (isAutoDodge) {
      setCombatMessage('50s TIMEOUT -> DISCIPLINED FOLD (0.00). Zero options eliminated = zero blind gamble.');
    } else {
      setCombatMessage('DISCIPLINED FOLD (0.00). Zero options eliminated = zero blind gamble.');
    }

    setTimeout(() => {
      setBattleState('idle');
      setCombatMarkDelta(null);
      setTargetBossNodeIndex(null);
    }, 1800);
  };

  const handleAdvanceNext = () => {
    if (currentQIndex + 1 < questions.length) {
      setCurrentQIndex(prev => prev + 1);
    } else {
      animeSoundFX.playBattleDayChime();
      if (onCompleteDrill) {
        onCompleteDrill();
      }
    }
  };

  const handleArenaVoiceCommand = (cmd: QuizVoiceCommand) => {
    if (!activeQuestion) return;
    const isResolvedNow =
      userAnswers[activeQuestion.id] !== undefined || Boolean(skippedQuestions[activeQuestion.id]);

    if (cmd.type === 'select_option' && !drillSubmitted && !isResolvedNow) {
      if (pendingOptionIndex === cmd.index) {
        handleSubmitAnswer();
      } else {
        setPendingOptionIndex(cmd.index);
        const letter = String.fromCharCode(65 + cmd.index);
        setCombatMessage(
          `VOICE SELECTED OPTION ${letter} — SAY "SUBMIT" (OR REPEAT OPTION ${letter}) TO LOCK ANSWER.`
        );
      }
    } else if (cmd.type === 'submit' && !drillSubmitted && !isResolvedNow) {
      if (pendingOptionIndex !== null) {
        handleSubmitAnswer();
      } else {
        setCombatMessage('VOICE NOTICE: SAY "OPTION A/B/C/D" FIRST BEFORE SUBMITTING.');
      }
    } else if (cmd.type === 'skip' && !drillSubmitted && !isResolvedNow) {
      handleSkipClick(false);
    } else if (cmd.type === 'next') {
      handleAdvanceNext();
    } else if (cmd.type === 'repeat_question') {
      void voiceStudio.speak(
        `arena-q-${activeQuestion.id}`,
        buildArenaQuestionSpeech(activeQuestion, currentQIndex),
        { toggleIfActive: false }
      );
    } else if (cmd.type === 'play_answer') {
      void voiceStudio.speak(
        `arena-ans-${activeQuestion.id}`,
        buildArenaAnswerSpeech(activeQuestion),
        { toggleIfActive: false }
      );
    } else if (cmd.type === 'stop') {
      voiceStudio.stopSpeaking();
    }
  };

  // Canvas 2D Drawing Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const render = () => {
      time += 0.04;
      const width = canvas.width;
      const height = canvas.height;

      ctx.save();
      // Screen Shake translation with dampening
      if (screenShakeRef.current > 0) {
        const sx = (Math.random() - 0.5) * screenShakeRef.current;
        const sy = (Math.random() - 0.5) * screenShakeRef.current;
        ctx.translate(sx, sy);
        screenShakeRef.current *= 0.88;
        if (screenShakeRef.current < 0.5) screenShakeRef.current = 0;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Atmospheric Thematic Level Background based on arcNumber
      if (arcNumber === 1) {
        // Sunset Mountain Citadel (Dusk gradient + parallax mountain peaks)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
        skyGrad.addColorStop(0, '#1e1b4b');
        skyGrad.addColorStop(0.45, '#7c2d12');
        skyGrad.addColorStop(1, '#18181b');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        // Dusk solar halo
        ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
        ctx.beginPath();
        ctx.arc(width * 0.78, height * 0.42, 34, 0, Math.PI * 2);
        ctx.fill();

        // Parallax mountain ridges
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        ctx.moveTo(0, height - 30);
        ctx.lineTo(width * 0.22, height - 105);
        ctx.lineTo(width * 0.5, height - 55);
        ctx.lineTo(width * 0.8, height - 115);
        ctx.lineTo(width, height - 40);
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.fill();
      } else if (arcNumber === 2) {
        // Stormy Lightning Canyon
        ctx.fillStyle = '#070b14';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(width * 0.25, height - 120);
        ctx.lineTo(width * 0.55, height - 70);
        ctx.lineTo(width * 0.8, height - 125);
        ctx.lineTo(width, height);
        ctx.fill();
        // Occasional lightning flash
        if (Math.sin(time * 8) > 0.95) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(width * 0.55, 0);
          ctx.lineTo(width * 0.5, 40);
          ctx.lineTo(width * 0.6, 95);
          ctx.stroke();
        }
      } else if (arcNumber === 3) {
        // Central Deep Vault Prison (Chains + torch ambiance)
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = 3.5;
        for (let cx = 80; cx < width; cx += 180) {
          ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx + 15, 110); ctx.stroke();
        }
      } else if (arcNumber === 4) {
        // Grand Court of Justice (Marble pillars + judicial scales)
        ctx.fillStyle = '#0c1322';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        for (let px = 60; px < width; px += 160) {
          ctx.fillRect(px, 15, 26, height - 20);
        }
      } else if (arcNumber === 5) {
        // Shrines of Truth (Mystic shrine + lanterns)
        ctx.fillStyle = '#060a14';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(width * 0.44, 15, width * 0.12, height - 30);
      } else if (arcNumber === 6) {
        // Imperial Spires (Gold crest citadel + spires)
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
        for (let sx = 90; sx < width; sx += 210) {
          ctx.beginPath();
          ctx.moveTo(sx, height);
          ctx.lineTo(sx + 20, 25);
          ctx.lineTo(sx + 40, height);
          ctx.fill();
        }
      } else if (arcNumber === 7) {
        // Null-Stone Labyrinth (Cyber Grids + shackles)
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < width; gx += 45) {
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, height); ctx.stroke();
        }
      } else {
        // Cosmic Summits (Nebula auroras + star field)
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#020617');
        grad.addColorStop(0.5, '#1e1b4b');
        grad.addColorStop(1, '#030712');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Ground battle floor
      const groundY = height * 0.74;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();

      // Perspective Grid Lines on Ground
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
      ctx.lineWidth = 1;
      for (let x = -width; x <= width * 2; x += 45) {
        ctx.beginPath();
        ctx.moveTo(width / 2, groundY);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Top 4 Floating Boss Adversaries (representing Options A, B, C, D)
      const bossNodes = [
        { name: 'Procedural Mirage', color: '#a855f7', icon: '👿' },
        { name: 'Ambiguity Specter', color: '#22c55e', icon: '🤖' },
        { name: 'Statutory Trap', color: '#ef4444', icon: '👹' },
        { name: 'Distractor Phantom', color: '#38bdf8', icon: '💀' }
      ];

      const vSpacing = width / 4;
      bossNodes.forEach((b, i) => {
        const bx = vSpacing * i + vSpacing / 2;
        const bob = Math.sin(time * 3 + i) * 5;
        const by = 48 + bob;

        // Aura
        ctx.fillStyle = `${b.color}25`;
        ctx.beginPath();
        ctx.arc(bx, by, 25, 0, Math.PI * 2);
        ctx.fill();

        // Node Body
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(bx, by, 18, 0, Math.PI * 2);
        ctx.fill();

        // Icon
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.icon, bx, by + 6);

        // Header
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.fillText(`Option ${String.fromCharCode(65 + i)}`, bx, by + 30);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px Inter, sans-serif';
        ctx.fillText(b.name, bx, by + 42);

        // Targeted Ring
        if (targetBossNodeIndex === i) {
          ctx.strokeStyle = activeQuestion && activeQuestion.correctIndex === i ? '#34d399' : '#ef4444';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(bx, by, 27, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      // Update & Draw Particles
      for (let pIdx = particlesRef.current.length - 1; pIdx >= 0; pIdx--) {
        const p = particlesRef.current[pIdx];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.fade;
        if (p.alpha <= 0) {
          particlesRef.current.splice(pIdx, 1);
        } else {
          ctx.save();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. LEFT SIDE: CHAMPION SPRITE / AVATAR
      const champBaseX = width * 0.22;
      const champBaseY = groundY - 10;
      let champX = champBaseX;
      let champY = champBaseY;

      // Subtle breathing idle float
      const idleBob = Math.sin(time * 3) * 4;
      champY += idleBob;

      // Stance modification based on battleState
      if (battleState === 'attack') {
        champX += 25; // Lunging forward
      } else if (battleState === 'recoil') {
        champX -= 15; // Knocks back
      }

      // Draw Champion Aura
      const auraColor = selectedChampion.themeColor;
      const auraGrad = ctx.createRadialGradient(champX, champY - 40, 10, champX, champY - 40, 70);
      auraGrad.addColorStop(0, `${auraColor}66`);
      auraGrad.addColorStop(0.7, `${auraColor}22`);
      auraGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(champX, champY - 40, 70 + Math.sin(time * 5) * 6, 0, Math.PI * 2);
      ctx.fill();

      // Draw Character Body/Silhouette
      // Character Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(champX, groundY + 4, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // SKIP ANIMATION SPECIAL RENDERING
      if (battleState === 'skip') {
        if (selectedChampion.id === 'vidyut') {
          // Instant Transmission: Quantum particles & afterimage
          ctx.save();
          ctx.globalAlpha = 0.4;
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(champBaseX - 30, champBaseY - 40, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Flash particles
          for (let p = 0; p < 8; p++) {
            const angle = p * (Math.PI / 4) + time * 4;
            const dist = 35 + Math.sin(time * 10 + p) * 15;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(champX + Math.cos(angle) * dist, champY - 40 + Math.sin(angle) * dist, 3, 3);
          }
        } else if (selectedChampion.id === 'astra') {
          // Infinite Android Barrier: Pulsing neon cyan/gold sphere
          ctx.save();
          const shieldRadius = 55 + Math.sin(time * 8) * 4;
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(champX, champY - 40, shieldRadius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
          ctx.fill();
          ctx.restore();
        } else if (selectedChampion.id === 'nyaya') {
          // Tactical Decoy: Wooden Log + Puff of Smoke
          // Draw Wooden Log
          ctx.save();
          ctx.fillStyle = '#854d0e';
          ctx.beginPath();
          ctx.roundRect(champX - 16, champY - 70, 32, 60, 6);
          ctx.fill();
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Log tree rings
          ctx.fillStyle = '#a16207';
          ctx.beginPath();
          ctx.ellipse(champX, champY - 70, 16, 6, 0, 0, Math.PI * 2);
          ctx.fill();

          // Smoke clouds
          ctx.fillStyle = 'rgba(226, 232, 240, 0.7)';
          for (let s = 0; s < 5; s++) {
            const sx = champX + Math.sin(time * 4 + s) * 24;
            const sy = champY - 40 + Math.cos(time * 4 + s) * 20;
            ctx.beginPath();
            ctx.arc(sx, sy, 18, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (selectedChampion.id === 'sannin') {
          // Mitotic Chakra Ward: Sovereign Healing Seal
          ctx.save();
          const sealSize = 50 + Math.sin(time * 6) * 5;
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 15;
          ctx.strokeRect(champX - sealSize / 2, champY - 40 - sealSize / 2, sealSize, sealSize);

          // Diamond seal
          ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
          ctx.beginPath();
          ctx.moveTo(champX, champY - 40 - sealSize / 2);
          ctx.lineTo(champX + sealSize / 2, champY - 40);
          ctx.lineTo(champX, champY - 40 + sealSize / 2);
          ctx.lineTo(champX - sealSize / 2, champY - 40);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // If NOT substituting with log, draw champion vector figure
      if (!(battleState === 'skip' && selectedChampion.id === 'nyaya')) {
        // Robe / Body
        ctx.fillStyle = battleState === 'recoil' ? '#ef4444' : '#1e293b';
        ctx.beginPath();
        ctx.roundRect(champX - 18, champY - 60, 36, 55, 8);
        ctx.fill();
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // White Collar Advocate Band / Gi Belt
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(champX - 6, champY - 55, 12, 10);

        // Head
        ctx.fillStyle = '#fbd5b5';
        ctx.beginPath();
        ctx.arc(champX, champY - 75, 15, 0, Math.PI * 2);
        ctx.fill();

        // Headband / Hair / Features
        ctx.fillStyle = selectedChampion.gender === 'Female' ? '#38bdf8' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(champX, champY - 82, 14, Math.PI, 0);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(champX - 5, champY - 76, 3, 3);
        ctx.fillRect(champX + 2, champY - 76, 3, 3);

        // Champion Badge icon
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(selectedChampion.icon, champX, champY - 95);

        // Articulated Arms & Hands based on Stance
        if (battleState === 'charge') {
          // Hands cupped at hip gathering glowing energy orb
          ctx.fillStyle = auraColor;
          ctx.beginPath(); ctx.arc(champX + 14, champY - 45, 6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(champX + 18, champY - 50, 5, 0, Math.PI * 2); ctx.fill();
          // Glowing energy orb expanding between palms
          ctx.fillStyle = selectedChampion.themeColor;
          ctx.beginPath(); ctx.arc(champX + 18, champY - 47, 10 + Math.sin(time * 15) * 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(champX + 18, champY - 47, 5, 0, Math.PI * 2); ctx.fill();
        } else if (battleState === 'attack') {
          // Thrust both hands forward toward target
          ctx.fillStyle = auraColor;
          ctx.beginPath(); ctx.arc(champX + 22, champY - 48, 6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(champX + 24, champY - 42, 6, 0, Math.PI * 2); ctx.fill();
        } else {
          // Idle arms at sides
          ctx.fillStyle = auraColor;
          ctx.beginPath(); ctx.arc(champX - 18, champY - 35, 5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(champX + 18, champY - 35, 5, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Champion Label
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillStyle = auraColor;
      ctx.textAlign = 'center';
      ctx.fillText(selectedChampion.name.toUpperCase(), champX, groundY + 22);

      ctx.font = '10px Inter, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(selectedChampion.gender === 'Female' ? 'Female Archetype' : 'Male Archetype', champX, groundY + 35);

      // 3. RIGHT SIDE: PROSECUTORIAL OBSTACLE (OPPONENT / EXAM BARRIER)
      const enemyBaseX = width * 0.78;
      const enemyBaseY = groundY - 10;
      let enemyX = enemyBaseX;
      let enemyY = enemyBaseY;

      // Opponent Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(enemyX, groundY + 4, 38, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Opponent Aura (Dark Purple / Red)
      const enemyAuraGrad = ctx.createRadialGradient(enemyX, enemyY - 45, 10, enemyX, enemyY - 45, 75);
      enemyAuraGrad.addColorStop(0, 'rgba(168, 85, 247, 0.35)');
      enemyAuraGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.15)');
      enemyAuraGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = enemyAuraGrad;
      ctx.beginPath();
      ctx.arc(enemyX, enemyY - 45, 75, 0, Math.PI * 2);
      ctx.fill();

      // Opponent Figure (Prosecutorial Obstacle Phantom)
      ctx.fillStyle = battleState === 'attack' ? '#ef4444' : '#1e1b4b';
      ctx.beginPath();
      ctx.roundRect(enemyX - 22, enemyY - 65, 44, 60, 10);
      ctx.fill();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Enemy core / glowing eye
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(enemyX, enemyY - 80, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(enemyX - 6, enemyY - 82, 4, 4);
      ctx.fillRect(enemyX + 2, enemyY - 82, 4, 4);

      // Enemy Headgear / Scales of Doubt
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚖️', enemyX, enemyY - 102);

      // Enemy Name
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillStyle = '#c084fc';
      ctx.fillText(`ARC 0${arcNumber} OBSTACLE`, enemyX, groundY + 22);

      ctx.font = '10px Inter, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Trial Doubt / Question Barrier', enemyX, groundY + 35);

      // 4. ATTACK BEAM / PROJECTILE ANIMATION
      if (battleState === 'attack') {
        const beamStartX = champX + 24;
        const beamStartY = champY - 45;
        const targetX = targetBossNodeIndex !== null
          ? (width / 4) * targetBossNodeIndex + (width / 8)
          : enemyX - 20;
        const targetY = targetBossNodeIndex !== null
          ? 48 + Math.sin(time * 3 + targetBossNodeIndex) * 5
          : champY - 45;
        const beamEndX = targetX;
        const beamEndY = targetY;

        // Dynamic parabolic control point
        const ctrlX = (beamStartX + beamEndX) / 2;
        const ctrlY = Math.min(beamStartY, beamEndY) - 40;

        ctx.save();
        if (selectedChampion.id === 'vidyut') {
          // Solar Ki Radiance Arc with Spiral Energy Rings
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 8 + Math.sin(time * 20) * 3;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 24;
          ctx.beginPath();
          ctx.moveTo(beamStartX, beamStartY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, beamEndX, beamEndY);
          ctx.stroke();

          // Inner white core arc
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(beamStartX, beamStartY);
          ctx.quadraticCurveTo(ctrlX, ctrlY, beamEndX, beamEndY);
          ctx.stroke();

          // Traveling energy orbs along the arc
          for (let o = 0; o < 3; o++) {
            const t = ((time * 2 + o * 0.33) % 1);
            const ox = Math.pow(1 - t, 2) * beamStartX + 2 * (1 - t) * t * ctrlX + Math.pow(t, 2) * beamEndX;
            const oy = Math.pow(1 - t, 2) * beamStartY + 2 * (1 - t) * t * ctrlY + Math.pow(t, 2) * beamEndY;
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(ox, oy, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (selectedChampion.id === 'astra') {
          // Photon Blitz Dual Curved Laser Array
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 5;
          ctx.shadowColor = '#06b6d4';
          ctx.shadowBlur = 18;

          ctx.beginPath();
          ctx.moveTo(beamStartX, beamStartY - 6);
          ctx.quadraticCurveTo(ctrlX - 10, ctrlY - 10, beamEndX, beamEndY);
          ctx.stroke();

          ctx.strokeStyle = '#ec4899';
          ctx.beginPath();
          ctx.moveTo(beamStartX, beamStartY + 6);
          ctx.quadraticCurveTo(ctrlX + 10, ctrlY + 10, beamEndX, beamEndY);
          ctx.stroke();
        } else if (selectedChampion.id === 'nyaya') {
          // Dual Whirling Chakra Storm Blades
          for (let w = 0; w < 2; w++) {
            const t = ((time * 2.5 + w * 0.5) % 1);
            const discX = Math.pow(1 - t, 2) * beamStartX + 2 * (1 - t) * t * ctrlX + Math.pow(t, 2) * beamEndX;
            const discY = Math.pow(1 - t, 2) * beamStartY + 2 * (1 - t) * t * ctrlY + Math.pow(t, 2) * beamEndY;

            ctx.fillStyle = 'rgba(6, 182, 212, 0.85)';
            ctx.beginPath();
            ctx.arc(discX, discY, 18, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2.5;
            for (let b = 0; b < 4; b++) {
              const rot = b * (Math.PI / 2) + time * 18 + w;
              ctx.beginPath();
              ctx.moveTo(discX, discY);
              ctx.lineTo(discX + Math.cos(rot) * 26, discY + Math.sin(rot) * 26);
              ctx.stroke();
            }
          }
        } else if (selectedChampion.id === 'sannin') {
          // Heavenly Sovereign Gavel Shockwave descending directly from sky
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 6;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 20;

          // Lightning crash down from sky onto target
          ctx.beginPath();
          ctx.moveTo(beamEndX, 0);
          ctx.lineTo(beamEndX + 15, beamEndY * 0.4);
          ctx.lineTo(beamEndX - 10, beamEndY * 0.7);
          ctx.lineTo(beamEndX, beamEndY);
          ctx.stroke();

          // Shockwave ring around target
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(beamEndX, beamEndY, 25 + Math.sin(time * 12) * 8, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Hit explosion spark on target
        ctx.fillStyle = '#ffffff';
        for (let sp = 0; sp < 14; sp++) {
          const spAngle = sp * (Math.PI / 7);
          const spDist = 18 + Math.sin(time * 12 + sp) * 14;
          ctx.beginPath();
          ctx.arc(beamEndX + Math.cos(spAngle) * spDist, beamEndY + Math.sin(spAngle) * spDist, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. COMBAT FLOATING TEXT IN CENTER
      if (combatMarkDelta) {
        ctx.save();
        ctx.font = 'bold 16px Inter, sans-serif';
        ctx.textAlign = 'center';

        if (combatMarkDelta.includes('+')) {
          ctx.fillStyle = '#34d399';
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 10;
        } else if (combatMarkDelta.includes('-')) {
          ctx.fillStyle = '#f87171';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 10;
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#0284c7';
          ctx.shadowBlur = 10;
        }

        ctx.fillText(combatMarkDelta, width / 2, height * 0.32);
        ctx.restore();
      }

      ctx.restore(); // Restore screen shake canvas transform

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [selectedChampion, battleState, arcNumber, combatMarkDelta, targetBossNodeIndex, activeQuestion]);

  return (
    <div className="space-y-6">
      {/* 1. INTERACTIVE CHAMPION SELECTOR TOOLBAR */}
      <div className="p-5 rounded-3xl bg-slate-950/85 border border-amber-500/30 backdrop-blur-md shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <Swords className="w-4 h-4" />
              </span>
              <h3 className="text-sm md:text-base font-bold font-serif-legal text-white">
                Interactive Champion Selector (4 Inclusive Anime Archetypes)
              </h3>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Switch your combat avatar below. Each champion features an exclusive signature strike (+2.5) and tactical skip evasion (0 penalty).
            </p>
          </div>

          {/* Sound & Active Avatar Status */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 border border-slate-700/80 text-[11px] font-mono-code text-slate-300">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: selectedChampion.themeColor }} />
              <span>Avatar: <strong className="text-white">{selectedChampion.name}</strong></span>
            </div>

            <button
              type="button"
              onClick={() => setSoundOn(!soundOn)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Toggle Arcade Sound Effects"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
              <span className="text-[11px] font-mono-code">{soundOn ? 'SFX ON' : 'MUTED'}</span>
            </button>
          </div>
        </div>

        {/* 4 Champion Selector Cards & Switch Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {CHAMPIONS.map((champ) => {
            const isSelected = selectedChampion.id === champ.id;

            return (
              <div
                key={champ.id}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 relative overflow-hidden ${
                  isSelected
                    ? 'bg-slate-900/95 border-amber-400 shadow-xl shadow-amber-500/20 ring-1 ring-amber-400/50'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50 text-slate-400'
                }`}
              >
                {/* Active Indicator Top Bar */}
                {isSelected && (
                  <motion.div
                    layoutId="active-champion-bar"
                    className="absolute top-0 left-0 right-0 h-1.5 shadow-md"
                    style={{ backgroundColor: champ.themeColor }}
                  />
                )}

                {/* Champion Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl p-1 rounded-xl bg-slate-900/80 border border-slate-800">{champ.icon}</span>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1">
                        <span>{champ.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono-code">
                        {champ.gender} • {champ.inspiration}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="text-[9px] font-mono-code px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50 font-bold shrink-0">
                      ACTIVE
                    </span>
                  )}
                </div>

                {/* Combat Stats Matrix */}
                <div className="text-[10px] text-slate-400 space-y-1 border-t border-slate-800/80 pt-2 font-mono-code">
                  <div className="text-emerald-400 font-medium truncate flex items-center justify-between">
                    <span>Hit (+2.5):</span>
                    <strong className="text-emerald-300">{champ.signatureHit}</strong>
                  </div>
                  <div className="text-cyan-400 font-medium truncate flex items-center justify-between">
                    <span>Skip (0 Pen):</span>
                    <strong className="text-cyan-300">{champ.tacticalSkip}</strong>
                  </div>
                </div>

                {/* Action Buttons: Switch Avatar & Test Skip Move */}
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSwitchChampion(champ)}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold font-mono-code transition-all cursor-pointer flex items-center justify-center gap-1 ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 shadow-md'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    {isSelected ? '✓ CURRENT AVATAR' : 'SELECT AVATAR'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTestSkipAnimation(champ)}
                    className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
                    title={`Test ${champ.name}'s ${champ.tacticalSkip} skip animation`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. THE 2D CEL-SHADED ANIME COMBAT ARENA (ZERO WEBGL) */}
      <div className="anime-card-phase rounded-2xl bg-slate-950 overflow-hidden relative">
        {/* Arena Top Scouter HUD */}
        <div className="scouter-scanline-bar px-4 py-2.5 bg-slate-900 border-b-2 border-black flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-black" />
            <span className="font-black text-white font-mono-code tracking-tight">
              2D ANIME COMBAT ARENA: {selectedChampion.name.toUpperCase()} VS {currentArcTitle.toUpperCase()}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[#FACC15] text-black border-2 border-black text-[10px] font-mono-code font-black uppercase tracking-wider">
              CEL-SHADED 2D
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-code">
            <div>
              Net Score:{' '}
              <strong className={`font-black text-sm ${netScoreValue >= 0 ? 'text-[#FACC15]' : 'text-[#EF4444]'}`}>
                {formattedNetScore}
              </strong>{' '}
              / {maxSessionMarks}
            </div>
            <div>
              Acc: <strong className="text-emerald-400">{accuracyPercent}%</strong>
            </div>
            <div>
              Folds: <strong className="text-[#94A3B8]">{skippedCount}</strong>
            </div>
            <button
              type="button"
              onClick={() => setRedTrapModalOpen(true)}
              className="anime-btn-sm px-2.5 py-1 rounded-lg bg-[#EF4444]/20 hover:bg-[#EF4444]/30 text-red-100 font-extrabold flex items-center gap-1.5 cursor-pointer"
              title="Open Red Trap Error Vault (T-3 Mandatory Retest Queue)"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#EF4444]" />
              <span>Red Trap Vault</span>
              <span className="px-1.5 py-0.5 rounded bg-[#EF4444] text-white border border-black text-[10px] leading-none font-black">
                {redTrapCounts.activeCount}
              </span>
            </button>
          </div>
        </div>

        {/* Pure 2D Tactical Canvas Display with Tactical Skip Overlays */}
        <div className="relative w-full min-h-[17rem] md:min-h-[20rem] bg-slate-950 flex items-center justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            width={850}
            height={280}
            className="w-full h-full object-cover"
          />

          {/* Combat Overlay HUD Banner */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-lg bg-slate-950/95 border-2 border-black shadow-[3px_3px_0px_#000000] text-[11px] font-mono-code font-bold text-slate-200 pointer-events-none text-center z-10">
            {combatMessage}
          </div>

          {/* ============================================================== */}
          {/* FRAMER MOTION TACTICAL SKIP ENTRANCE & EXIT ANIMATIONS OVERLAY */}
          {/* ============================================================== */}
          <AnimatePresence>
            {battleState === 'skip' && (
              <motion.div
                key="tactical-skip-container"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center"
              >
                {/* 1. NYAYA SHINOBI: TACTICAL DECOY LOG SUBSTITUTION (SMOKE PUFF + WOODEN LOG) */}
                {selectedChampion.id === 'nyaya' && (
                  <motion.div
                    key="nyaya-skip"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {/* Billowing Smoke Puffs */}
                    <div className="absolute left-[20%] md:left-[22%] top-[55%] -translate-y-1/2 -translate-x-1/2 w-48 h-48 flex items-center justify-center">
                      {[
                        { x: -30, y: -25, s: 1.4, d: 0 },
                        { x: 35, y: -20, s: 1.6, d: 0.05 },
                        { x: -15, y: 35, s: 1.5, d: 0.1 },
                        { x: 30, y: 30, s: 1.3, d: 0.15 },
                        { x: 0, y: -40, s: 1.7, d: 0.08 },
                        { x: -35, y: 15, s: 1.5, d: 0.12 },
                      ].map((puff, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{
                            scale: [0, puff.s, puff.s * 1.3],
                            opacity: [0, 0.95, 0],
                            x: [0, puff.x],
                            y: [0, puff.y],
                          }}
                          transition={{ duration: 1.9, delay: puff.d, ease: "easeOut" }}
                          className="absolute w-28 h-28 rounded-full bg-gradient-to-br from-slate-100 via-slate-300 to-slate-400/80 blur-md shadow-2xl"
                        />
                      ))}

                      {/* Center Tactical Decoy Wooden Substitution Log */}
                      <motion.div
                        initial={{ y: -80, scale: 0.2, rotate: -25, opacity: 0 }}
                        animate={{
                          y: [-80, 0, 0],
                          scale: [0.2, 1.2, 1],
                          rotate: [-25, 8, 0],
                          opacity: 1,
                        }}
                        exit={{ scale: 0.5, opacity: 0, y: 20 }}
                        transition={{ duration: 0.6, ease: "backOut" }}
                        className="relative z-10 flex flex-col items-center justify-center"
                      >
                        <svg width="68" height="92" viewBox="0 0 68 92" className="drop-shadow-2xl">
                          <rect x="10" y="16" width="48" height="68" rx="6" fill="#854d0e" stroke="#451a03" strokeWidth="2.5" />
                          <line x1="22" y1="20" x2="22" y2="78" stroke="#5c330a" strokeWidth="2" strokeDasharray="6 4" />
                          <line x1="36" y1="22" x2="36" y2="76" stroke="#5c330a" strokeWidth="1.5" strokeDasharray="8 6" />
                          <line x1="48" y1="20" x2="48" y2="78" stroke="#5c330a" strokeWidth="2" strokeDasharray="5 5" />
                          <ellipse cx="34" cy="18" rx="24" ry="10" fill="#a16207" stroke="#451a03" strokeWidth="2.5" />
                          <ellipse cx="34" cy="18" rx="16" ry="6.5" fill="#ca8a04" stroke="#713f12" strokeWidth="1.5" />
                          <ellipse cx="34" cy="18" rx="8" ry="3" fill="#854d0e" />
                          <rect x="9" y="46" width="50" height="8" rx="2" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
                        </svg>
                      </motion.div>

                      {/* Swirling Shinobi Autumn Leaves */}
                      {[
                        { x: -55, y: -45, r: 180, d: 0.1, leaf: '🍃' },
                        { x: 60, y: -40, r: -120, d: 0.15, leaf: '🍂' },
                        { x: -65, y: 35, r: 240, d: 0.2, leaf: '🍃' },
                        { x: 70, y: 30, r: -200, d: 0.25, leaf: '🍂' },
                      ].map((l, i) => (
                        <motion.span
                          key={i}
                          initial={{ scale: 0, x: 0, y: 0, opacity: 0 }}
                          animate={{
                            scale: [0, 1.2, 0.9],
                            x: l.x,
                            y: l.y,
                            rotate: l.r,
                            opacity: [0, 1, 0],
                          }}
                          transition={{ duration: 1.6, delay: l.d }}
                          className="absolute text-xl z-20"
                        >
                          {l.leaf}
                        </motion.span>
                      ))}
                    </div>

                    {/* Shinobi Tactical Evasion Badge */}
                    <motion.div
                      initial={{ scale: 0.7, y: 25, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ delay: 0.15, duration: 0.35 }}
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-950/95 border border-cyan-400 text-cyan-300 shadow-2xl flex items-center gap-2 text-xs font-mono-code backdrop-blur-md"
                    >
                      <span className="text-sm">🍥</span>
                      <span className="font-bold">TACTICAL LOG SUBSTITUTION:</span>
                      <span className="text-white">DECOY EVASION (0 PENALTY)</span>
                    </motion.div>
                  </motion.div>
                )}

                {/* 2. ASTRA-18: INFINITE ANDROID BARRIER (FORCEFIELD FLICKER) */}
                {selectedChampion.id === 'astra' && (
                  <motion.div
                    key="astra-skip"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="absolute left-[20%] md:left-[22%] top-[55%] -translate-y-1/2 -translate-x-1/2 flex items-center justify-center">
                      {/* Expanding Ripple Ring */}
                      <motion.div
                        initial={{ scale: 0.3, opacity: 0.9 }}
                        animate={{ scale: [0.3, 1.4, 1.8], opacity: [0.9, 0.4, 0] }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
                        className="absolute w-48 h-48 rounded-full border-2 border-cyan-400 shadow-[0_0_35px_#06b6d4]"
                      />

                      {/* Main Forcefield Sphere with Hexagonal Grid */}
                      <motion.div
                        initial={{ scale: 0.2, opacity: 0 }}
                        animate={{
                          scale: [0.2, 1.15, 1],
                          opacity: [0, 1, 0.95],
                        }}
                        exit={{ scale: 1.25, opacity: 0 }}
                        transition={{ duration: 0.45, ease: "backOut" }}
                        className="relative w-44 h-44 rounded-full border-2 border-cyan-300 bg-cyan-950/40 backdrop-blur-xs flex items-center justify-center overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.6)]"
                      >
                        <svg className="absolute inset-0 w-full h-full opacity-60">
                          <defs>
                            <pattern id="hex-grid-astra" width="16" height="28" patternUnits="userSpaceOnUse">
                              <path d="M8 0 L16 4.6 L16 13.8 L8 18.5 L0 13.8 L0 4.6 Z" fill="none" stroke="#22d3ee" strokeWidth="1" />
                              <path d="M8 18.5 L16 23.2 L16 32.3 L8 37 L0 32.3 L0 23.2 Z" fill="none" stroke="#ec4899" strokeWidth="1" />
                            </pattern>
                          </defs>
                          <rect width="100%" height="100%" fill="url(#hex-grid-astra)" />
                        </svg>

                        {/* Forcefield Flicker Oscillating Glitch Overlay */}
                        <motion.div
                          animate={{
                            opacity: [0.3, 0.95, 0.4, 1, 0.5],
                          }}
                          transition={{ duration: 0.3, repeat: Infinity }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/20 via-pink-500/20 to-cyan-500/20"
                        />

                        <div className="relative z-10 text-3xl drop-shadow-[0_0_12px_#22d3ee]">
                          ⚡
                        </div>
                      </motion.div>

                      {/* Deflection Sparks */}
                      {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{
                            scale: [0, 1.2, 0],
                            opacity: [0, 1, 0],
                            x: Math.cos((deg * Math.PI) / 180) * 85,
                            y: Math.sin((deg * Math.PI) / 180) * 85,
                          }}
                          transition={{ duration: 0.8, delay: i * 0.08, repeat: Infinity }}
                          className="absolute w-2 h-2 rounded-full bg-pink-400 shadow-[0_0_10px_#ec4899]"
                        />
                      ))}
                    </div>

                    {/* Android Barrier HUD Badge */}
                    <motion.div
                      initial={{ scale: 0.7, y: 25, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ delay: 0.15, duration: 0.35 }}
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-950/95 border border-pink-400 text-pink-300 shadow-2xl flex items-center gap-2 text-xs font-mono-code backdrop-blur-md"
                    >
                      <span className="text-sm">⚡</span>
                      <span className="font-bold">INFINITE ANDROID BARRIER:</span>
                      <span className="text-white">FORCEFIELD FLICKER DEFENSE (0 PENALTY)</span>
                    </motion.div>
                  </motion.div>
                )}

                {/* 3. VIDYUT SAIYAN: INSTANT TRANSMISSION (QUANTUM TELEPORTATION) */}
                {selectedChampion.id === 'vidyut' && (
                  <motion.div
                    key="vidyut-skip"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="absolute left-[20%] md:left-[22%] top-[55%] -translate-y-1/2 -translate-x-1/2 flex items-center justify-center">
                      {/* High-speed Expanding Ki Shockwave */}
                      <motion.div
                        initial={{ scale: 0.1, opacity: 1 }}
                        animate={{ scale: [0.1, 1.6, 2.4], opacity: [1, 0.7, 0] }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        className="absolute w-48 h-48 rounded-full border-4 border-amber-300 bg-amber-400/20 shadow-[0_0_50px_#f59e0b]"
                      />

                      {/* Vanishing Silhouette / Afterimage */}
                      <motion.div
                        initial={{ scale: 1, x: 0, opacity: 1 }}
                        animate={{
                          scale: [1, 1.1, 0.3],
                          x: [0, 15, -120],
                          opacity: [1, 0.7, 0],
                          filter: ['blur(0px)', 'blur(4px)', 'blur(16px)'],
                        }}
                        transition={{ duration: 0.7, ease: "easeIn" }}
                        className="relative z-10 flex flex-col items-center justify-center"
                      >
                        <span className="text-4xl drop-shadow-[0_0_20px_#f59e0b]">🥋</span>
                        <div className="text-[10px] font-mono-code text-amber-200 mt-1 font-bold">
                          [VANISHING]
                        </div>
                      </motion.div>

                      {/* Radial Ki Sparks / Speed Distortion Lines */}
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                        <motion.div
                          key={i}
                          initial={{ scaleX: 0, opacity: 0 }}
                          animate={{
                            scaleX: [0, 1.8, 0],
                            opacity: [0, 1, 0],
                          }}
                          transition={{ duration: 0.6, delay: i * 0.04 }}
                          style={{
                            transform: `rotate(${angle}deg)`,
                            transformOrigin: '0% 50%',
                          }}
                          className="absolute left-1/2 top-1/2 w-28 h-0.5 bg-gradient-to-r from-amber-300 via-yellow-100 to-transparent"
                        />
                      ))}
                    </div>

                    {/* Saiyan Quantum Teleportation HUD Badge */}
                    <motion.div
                      initial={{ scale: 0.7, y: 25, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ delay: 0.15, duration: 0.35 }}
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-950/95 border border-amber-400 text-amber-300 shadow-2xl flex items-center gap-2 text-xs font-mono-code backdrop-blur-md"
                    >
                      <span className="text-sm">⚡</span>
                      <span className="font-bold">INSTANT TRANSMISSION:</span>
                      <span className="text-white">QUANTUM TELEPORTATION (0 PENALTY)</span>
                    </motion.div>
                  </motion.div>
                )}

                {/* 4. LADY SANNIN: MITOTIC CHAKRA WARD (SOVEREIGN HEALING VEIL) */}
                {selectedChampion.id === 'sannin' && (
                  <motion.div
                    key="sannin-skip"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="absolute left-[20%] md:left-[22%] top-[55%] -translate-y-1/2 -translate-x-1/2 flex items-center justify-center">
                      {/* Rotating Sacred Lotus Mandala SVG */}
                      <motion.div
                        initial={{ scale: 0.2, rotate: 0, opacity: 0 }}
                        animate={{
                          scale: [0.2, 1.15, 1],
                          rotate: 360,
                          opacity: [0, 0.95, 0.85],
                        }}
                        exit={{ scale: 1.25, opacity: 0 }}
                        transition={{ duration: 1.8, ease: "easeOut" }}
                        className="absolute w-44 h-44 rounded-full flex items-center justify-center"
                      >
                        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_30px_#10b981]">
                          {[0, 45, 90, 135, 180, 225, 270, 315].map((rot, i) => (
                            <ellipse
                              key={i}
                              cx="50"
                              cy="25"
                              rx="10"
                              ry="22"
                              fill="rgba(16, 185, 129, 0.25)"
                              stroke="#34d399"
                              strokeWidth="1.5"
                              transform={`rotate(${rot} 50 50)`}
                            />
                          ))}
                          <circle cx="50" cy="50" r="16" fill="rgba(6, 78, 59, 0.6)" stroke="#10b981" strokeWidth="2" />
                        </svg>
                      </motion.div>

                      {/* Forehead Byakugou Diamond Seal Flare */}
                      <motion.div
                        initial={{ scale: 0, rotate: -45, opacity: 0 }}
                        animate={{
                          scale: [0, 1.5, 1],
                          rotate: [0, 180, 360],
                          opacity: [0, 1, 1],
                        }}
                        exit={{ scale: 0.2, opacity: 0 }}
                        transition={{ duration: 0.5, ease: "backOut" }}
                        className="relative z-10 w-9 h-9 bg-emerald-400 rotate-45 border-2 border-white shadow-[0_0_25px_#10b981] flex items-center justify-center"
                      >
                        <div className="w-3 h-3 bg-white" />
                      </motion.div>

                      {/* Floating Emerald Dewdrop Particles */}
                      {[
                        { x: -35, y: 15, d: 0.1 },
                        { x: 35, y: -20, d: 0.2 },
                        { x: -20, y: -35, d: 0.15 },
                        { x: 25, y: 30, d: 0.25 },
                      ].map((pt, i) => (
                        <motion.div
                          key={i}
                          initial={{ y: 20, opacity: 0 }}
                          animate={{
                            y: [-10, -45],
                            opacity: [0, 1, 0],
                          }}
                          transition={{ duration: 1.4, delay: pt.d, repeat: Infinity }}
                          style={{ transform: `translateX(${pt.x}px)` }}
                          className="absolute w-2.5 h-2.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#34d399]"
                        />
                      ))}
                    </div>

                    {/* Lady Sannin Mitotic Ward HUD Badge */}
                    <motion.div
                      initial={{ scale: 0.7, y: 25, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ delay: 0.15, duration: 0.35 }}
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-slate-950/95 border border-emerald-400 text-emerald-300 shadow-2xl flex items-center gap-2 text-xs font-mono-code backdrop-blur-md"
                    >
                      <span className="text-sm">🌸</span>
                      <span className="font-bold">MITOTIC CHAKRA WARD:</span>
                      <span className="text-white">SOVEREIGN HEALING VEIL (0 PENALTY)</span>
                    </motion.div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Arena Bottom Action Ticker */}
        <div className="px-4 py-2 bg-slate-900/80 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-bold">Rule Matrix:</span>
            <span>Correct Answer: +2.5 Marks</span>
            <span className="text-slate-600">|</span>
            <span>Incorrect: -0.833 Marks (Zenkai Recoil)</span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-300">Tactical Skip: 0 Penalty</span>
          </div>

          <div className="font-mono-code text-[10px] text-slate-500">
            Delhi APP UPSC Target &ge; 80%
          </div>
        </div>
      </div>

      {/* 3. ACTIVE BATTLE QUESTION, 50s COUNTDOWN RING, SMART FOLD & LIVE UPSC TELEMETRY */}
      {activeQuestion && (() => {
        const isAnswered = userAnswers[activeQuestion.id] !== undefined;
        const isSkipped = Boolean(skippedQuestions[activeQuestion.id]);
        const isResolved = isAnswered || isSkipped;
        const isCorrectAnswer = isAnswered && userAnswers[activeQuestion.id] === activeQuestion.correctIndex;
        const isFlaggedLuckyGuess = redTrapEntries.some(
          e => e.id === activeQuestion.id && !e.cleared && e.reason === 'lucky_guess'
        );
        const currentEliminated = eliminatedOptions[activeQuestion.id] || [];

        // SVG 50-Second Countdown Ring geometry
        const ringRadius = 22;
        const ringCircumference = 2 * Math.PI * ringRadius;
        const ringProgress = Math.max(0, Math.min(1, timeLeft / QUESTION_TIME_LIMIT));
        const ringDashOffset = ringCircumference * (1 - ringProgress);
        const ringStrokeColor =
          timeLeft <= 10 ? '#EF4444' : timeLeft <= 20 ? '#FACC15' : '#10B981';

        const timerFilledSegments = Math.max(
          0,
          Math.min(10, Math.ceil((timeLeft / QUESTION_TIME_LIMIT) * 10))
        );

        return (
          <div
            key={`mcq-card-${impactBurstKey}-${impactFeedback || 'steady'}`}
            className={`anime-card-phase p-5 sm:p-6 rounded-2xl bg-slate-900 space-y-5 relative overflow-hidden ${
              impactFeedback === 'wrong'
                ? 'anime-impact-shake'
                : impactFeedback === 'correct'
                ? 'anime-gold-flash'
                : ''
            }`}
          >
            {/* Floating 2D Impact Pop-up Badge (+2.5 POWER UP! / TRAP HIT FLASH) */}
            {impactFeedback === 'correct' && (
              <div
                aria-live="polite"
                className="anime-power-pop pointer-events-none absolute top-4 right-5 z-20 px-3.5 py-1.5 rounded-lg bg-[#FACC15] text-black border-2 border-black shadow-[3px_3px_0px_#000000] font-mono-code text-xs font-black tracking-wider uppercase"
              >
                +2.5 POWER UP!
              </div>
            )}
            {impactFeedback === 'wrong' && (
              <div
                aria-live="polite"
                className="anime-power-pop pointer-events-none absolute top-4 right-5 z-20 px-3.5 py-1.5 rounded-lg bg-[#EF4444] text-white border-2 border-black shadow-[3px_3px_0px_#000000] font-mono-code text-xs font-black tracking-wider uppercase"
              >
                TRAP HIT (-0.833) · Logged to Vault
              </div>
            )}

            {/* LIVE UPSC -1/3rd SESSION TELEMETRY STRIP */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-950 border-2 border-black shadow-[3px_3px_0px_#000000] flex flex-col justify-between">
                <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-slate-300">
                  Net Score (+2.5 / -0.833)
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span
                    className={`text-lg font-black font-mono-code ${
                      netScoreValue >= 0 ? 'text-[#FACC15]' : 'text-[#EF4444]'
                    }`}
                  >
                    {formattedNetScore}
                  </span>
                  <span className="text-[10px] font-mono-code text-slate-400">
                    / {maxSessionMarks}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border-2 border-black shadow-[3px_3px_0px_#000000] flex flex-col justify-between">
                <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-slate-300">
                  Accuracy %
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-lg font-black font-mono-code text-emerald-400">
                    {accuracyPercent}%
                  </span>
                  <span className="text-[10px] font-mono-code text-slate-400">
                    {correctCount}/{answeredCount} hits
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border-2 border-black shadow-[3px_3px_0px_#000000] flex flex-col justify-between">
                <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-slate-300">
                  Elimination Rate
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-lg font-black font-mono-code text-sky-400">
                    {eliminationRate}%
                  </span>
                  <span className="text-[10px] font-mono-code text-slate-400">
                    {activeEliminatedQs} Qs pruned
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border-2 border-[#94A3B8] shadow-[3px_3px_0px_#000000] flex flex-col justify-between">
                <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-slate-200">
                  Marks Saved by Folding
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-lg font-black font-mono-code text-[#E2E8F0]">
                    +{marksSavedByFolding.toFixed(2)}
                  </span>
                  <span className="text-[10px] font-mono-code text-slate-400">
                    {skippedCount} smart {skippedCount === 1 ? 'fold' : 'folds'}
                  </span>
                </div>
              </div>
            </div>

            {/* RECHARTS PERFORMANCE TREND (LAST 5 COMBAT SESSIONS + INT/AGI SURGE HIGHLIGHTS) */}
            <PerformanceTrendChart userEmail={effectiveUserEmail} />

            {/* 50-SECOND PER-QUESTION SCOUTER COUNTDOWN RING BAR */}
            <div className="scouter-scanline-bar p-4 rounded-xl bg-slate-950 border-2 border-black shadow-[3px_3px_0px_#000000] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                {/* Circular 50s SVG Countdown Ring */}
                <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(30, 41, 59, 0.9)"
                      strokeWidth="4.5"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r={ringRadius}
                      fill="none"
                      stroke={ringStrokeColor}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringDashOffset}
                      className="transition-all duration-700 ease-linear"
                    />
                  </svg>
                  <div
                    className={`absolute inset-0 flex flex-col items-center justify-center font-mono-code leading-none ${
                      timeLeft <= 10
                        ? 'text-[#EF4444]'
                        : timeLeft <= 20
                        ? 'text-[#FACC15]'
                        : 'text-emerald-400'
                    }`}
                  >
                    <span className="text-sm font-black">{timeLeft}s</span>
                    <span className="text-[8px] text-slate-400">/50s</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-white font-mono-code flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5 text-[#FACC15]" />
                      <span>50-SECOND SCOUTER COUNTDOWN RING</span>
                    </span>
                    <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">
                      +2.5 / -0.833 / 0.00 Fold
                    </span>
                  </div>
                  {/* Segmented 10-cell 2D Scouter Ki-Energy Timer Bar */}
                  <div className="flex items-center gap-1 mt-1.5" aria-hidden="true">
                    {Array.from({ length: 10 }).map((_, segIdx) => {
                      const active = segIdx < timerFilledSegments;
                      return (
                        <span
                          key={segIdx}
                          className="h-2 w-4 sm:w-5 rounded-[2px] border border-black transition-colors"
                          style={{
                            backgroundColor: active ? ringStrokeColor : '#1E293B',
                          }}
                        />
                      );
                    })}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1.5 font-mono-code">
                    {timeLeft > 35 ? (
                      <span className="text-emerald-300">
                        Phase 1 (0–15s): Spot statutory trigger &amp; legacy shift (IPC/CrPC/IEA &rarr; BNS/BNSS/BSA)
                      </span>
                    ) : timeLeft > 15 ? (
                      <span className="text-[#FACC15]">
                        Phase 2 (15–35s): Strike out obvious decoys using the Eliminate button on each option
                      </span>
                    ) : (
                      <span className="text-[#EF4444] font-bold">
                        Phase 3 (35–50s): Lock choice OR execute Tactical Guard Fold (0.00) — never blind gamble!
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Timer Controls, OMR Budget & Red Trap Vault */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRedTrapModalOpen(true)}
                  className="anime-btn-sm px-2.5 py-1.5 rounded-lg bg-[#EF4444]/20 hover:bg-[#EF4444]/30 text-red-100 text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer"
                  title="Review auto-logged wrong answers & lucky guesses scheduled for T-3 retest"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-[#EF4444]" />
                  <span>Red Trap Vault ({redTrapCounts.activeCount})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowOMRBudget(true)}
                  className="anime-btn-sm px-2.5 py-1.5 rounded-lg bg-purple-950 hover:bg-purple-900 text-purple-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  title="View UPSC 120-Minute Real-World OMR Time Budget"
                >
                  <Clock className="w-3.5 h-3.5 text-purple-300" />
                  <span>OMR Math</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTimerPaused(!timerPaused)}
                  className="anime-btn-sm px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-200 hover:text-white text-[11px] font-mono-code font-bold flex items-center gap-1 cursor-pointer"
                  title={timerPaused ? 'Resume 50s Ring' : 'Pause 50s Ring'}
                >
                  {timerPaused ? <Play className="w-3 h-3 text-emerald-400" /> : <Pause className="w-3 h-3 text-[#FACC15]" />}
                  <span>{timerPaused ? 'RESUME' : 'PAUSE'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTimeLeft(QUESTION_TIME_LIMIT)}
                  className="anime-btn-sm p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
                  title="Reset 50-Second Ring"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Question Header & Audio Read-Aloud */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono-code font-bold text-[#FACC15] px-2.5 py-1 rounded-lg bg-[#FACC15]/10 border border-[#FACC15]/30">
                  Question {currentQIndex + 1} of {questions.length}
                </span>

                {isSkipped && (
                  <span className="text-[10px] font-mono-code font-bold text-cyan-300 px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/40">
                    DISCIPLINED FOLD (0.00)
                  </span>
                )}

                {isAnswered && (
                  <span
                    className={`text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-md ${
                      isCorrectAnswer
                        ? 'bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15]'
                        : 'bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444]'
                    }`}
                  >
                    {isCorrectAnswer ? 'LOCKED [YELLOW] (+2.5 MARKS)' : 'TRAP HIT [RED] (-0.833 MARKS)'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <VoiceSpeakButton
                  clipId={`arena-q-${activeQuestion.id}`}
                  text={buildArenaQuestionSpeech(activeQuestion, currentQIndex)}
                  label="Listen Question"
                  activeLabel="Stop"
                  variant="anime"
                  size="sm"
                />
              </div>
            </div>

            {/* Hybrid Voice Studio Strip: Play Q / Play Answer + Hands-Free Voice Commands */}
            <VoiceQuizStrip
              contextId={`arena-${activeQuestion.id}`}
              questionClipId={`arena-q-${activeQuestion.id}`}
              questionText={buildArenaQuestionSpeech(activeQuestion, currentQIndex)}
              answerClipId={`arena-ans-${activeQuestion.id}`}
              answerText={buildArenaAnswerSpeech(activeQuestion)}
              showAnswerButton={true}
              answerButtonLabel={isResolved || drillSubmitted ? 'Play Explanation' : 'Play Answer'}
              commandHint='Say "Option A–D", "Submit", "Fold/Skip", "Repeat", "Play Answer", or "Next"'
              variant="anime"
              onCommand={(cmd) => handleArenaVoiceCommand(cmd)}
            />

            {/* Question Text */}
            <div className="text-sm md:text-base font-semibold text-white leading-relaxed">
              {activeQuestion.question}
            </div>

            {/* Options Grid with Selection + Distractor Elimination Strike-Through */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeQuestion.options.map((opt, optIdx) => {
                const isChosen = userAnswers[activeQuestion.id] === optIdx;
                const isPending = !isResolved && pendingOptionIndex === optIdx;
                const isCorrectOpt = activeQuestion.correctIndex === optIdx;
                const isEliminated = currentEliminated.includes(optIdx);

                let style =
                  'bg-slate-950/90 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-900/80';

                if (drillSubmitted || isResolved) {
                  if (isCorrectOpt) {
                    style =
                      'bg-emerald-950/70 border-emerald-500 text-emerald-100 font-bold shadow-lg shadow-emerald-950/30';
                  } else if (isChosen && !isCorrectOpt) {
                    style = 'bg-red-950/70 border-[#EF4444] text-red-100 shadow-lg shadow-red-950/30';
                  }
                } else if (isPending) {
                  style = 'bg-[#FACC15]/15 border-[#FACC15] text-white font-semibold shadow-md shadow-amber-950/20';
                } else if (isEliminated) {
                  style = 'bg-slate-950/50 border-slate-800/60 text-slate-500 opacity-60';
                }

                return (
                  <div
                    key={optIdx}
                    role="button"
                    tabIndex={drillSubmitted || isResolved ? -1 : 0}
                    onClick={() => {
                      if (drillSubmitted || isResolved) return;
                      if (isEliminated) {
                        setEliminatedOptions(prev => ({
                          ...prev,
                          [activeQuestion.id]: (prev[activeQuestion.id] || []).filter(i => i !== optIdx),
                        }));
                      }
                      setPendingOptionIndex(optIdx);
                    }}
                    onKeyDown={e => {
                      if ((e.key === 'Enter' || e.key === ' ') && !drillSubmitted && !isResolved) {
                        e.preventDefault();
                        setPendingOptionIndex(optIdx);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left text-xs transition-all flex items-start justify-between gap-2.5 ${
                      drillSubmitted || isResolved ? 'cursor-default' : 'cursor-pointer'
                    } ${style}`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span
                        className={`font-mono-code font-bold text-xs shrink-0 px-2 py-0.5 rounded-md border ${
                          isPending
                            ? 'bg-[#FACC15] text-slate-950 border-[#FACC15]'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className={`leading-relaxed pt-0.5 ${isEliminated && !isResolved ? 'line-through' : ''}`}>
                        {opt}
                      </span>
                    </div>

                    {!drillSubmitted && !isResolved && (
                      <button
                        type="button"
                        onClick={e => toggleEliminateOption(activeQuestion.id, optIdx, e)}
                        title={isEliminated ? 'Restore option' : 'Eliminate distractor (strike-through)'}
                        className={`shrink-0 px-1.5 py-1 rounded-lg border text-[10px] font-mono-code flex items-center gap-0.5 cursor-pointer transition-colors ${
                          isEliminated
                            ? 'bg-slate-800 border-slate-600 text-slate-300'
                            : 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-red-300 hover:border-red-500/40'
                        }`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* SUBMIT & DISCIPLINED FOLD (SKIP = 0.00) ACTION BAR */}
            {!drillSubmitted && !isResolved && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-[11px] font-mono-code text-slate-400">
                  {pendingOptionIndex !== null
                    ? `Selected Option ${String.fromCharCode(65 + pendingOptionIndex)} — ready to commit`
                    : 'Select an option to Submit, or Fold cleanly for 0.00 penalty'}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={pendingOptionIndex === null}
                    onClick={handleSubmitAnswer}
                    className="anime-btn px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Submit Answer (+2.5 / -0.833)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSkipClick(false)}
                    className="anime-tactical-guard anime-btn px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    title="Execute Tactical Guard (Disciplined Fold): defensive parry avoiding -0.833 negative mark deduction"
                  >
                    <Shield className="w-4 h-4 text-[#94A3B8]" />
                    <span>Tactical Guard · Disciplined Fold (0.00)</span>
                  </button>
                </div>
              </div>
            )}

            {/* CONDITIONED FEEDBACK MICROCOPY + FLAG LUCKY GUESS TOGGLE */}
            <AnimatePresence>
              {isResolved && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                    isSkipped
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-100'
                      : isCorrectAnswer
                      ? 'bg-[#FACC15]/10 border-[#FACC15]/60 text-[#FEF08A]'
                      : 'bg-[#EF4444]/15 border-[#EF4444]/60 text-red-100'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-xs md:text-[13px] font-bold leading-snug max-w-2xl">
                    {isSkipped ? (
                      <Shield className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    ) : isCorrectAnswer ? (
                      <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                    )}
                    <span>
                      {isSkipped
                        ? 'DISCIPLINED FOLD (0.00). Zero options eliminated = zero blind gamble.'
                        : isCorrectAnswer
                        ? 'LOCKED [YELLOW]. Exact statutory trigger spotted. +2.5 marks banked.'
                        : 'TRAP HIT [RED] (-0.833). You fell for the legacy/proviso decoy. Logged to Red Trap Vault for T-3 retest.'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Flag Lucky Guess Toggle on Correct Answers */}
                    {isCorrectAnswer && (
                      <button
                        type="button"
                        onClick={() => handleToggleLuckyGuess(activeQuestion)}
                        className={`anime-btn-sm px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                          isFlaggedLuckyGuess
                            ? 'bg-[#EF4444]/25 text-red-100'
                            : 'bg-zinc-900 hover:bg-zinc-800 text-[#FACC15]'
                        }`}
                        title="Flag this correct answer as a lucky guess to queue it in the Red Trap Vault for T-3 retesting"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{isFlaggedLuckyGuess ? 'Flagged Lucky Guess (T-3 Queued)' : 'Flag Lucky Guess'}</span>
                      </button>
                    )}

                    {/* Quick Vault Jump on Wrong Answer */}
                    {isAnswered && !isCorrectAnswer && (
                      <button
                        type="button"
                        onClick={() => setRedTrapModalOpen(true)}
                        className="anime-btn-sm px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-900 text-red-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 text-[#EF4444]" />
                        <span>Open Red Trap Vault</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleAdvanceNext}
                      className="anime-btn-sm px-3.5 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <span>{currentQIndex + 1 < questions.length ? 'Next Question' : 'Complete Drill'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Statutory Analysis / Explanation with High-Contrast Red/Yellow Visual Conditioning */}
            {(isResolved || drillSubmitted) && (() => {
              const cues = deriveConditioningCues(activeQuestion.explanation, activeQuestion.statutoryReference);
              return (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-zinc-950/95 border border-zinc-800 text-xs space-y-2.5"
                >
                  <div className="font-semibold text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono-code uppercase tracking-wider text-[10px] text-zinc-300">
                      Post-Answer Statutory Conditioning Autopsy
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#FACC15] font-mono-code font-bold">
                        {activeQuestion.statutoryReference}
                      </span>
                      <VoiceSpeakButton
                        clipId={`arena-autopsy-${activeQuestion.id}`}
                        text={buildArenaAnswerSpeech(activeQuestion)}
                        label="Listen Autopsy"
                        activeLabel="Stop"
                        variant="anime"
                        size="sm"
                      />
                    </div>
                  </div>
                  <RedYellowConditioningCues
                    yellowRule={cues.yellowRule}
                    redTrap={cues.redTrap}
                    legacyBridge={cues.legacyBridge}
                    compact
                  />
                </motion.div>
              );
            })()}

            {/* Question Carousel Navigator */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                type="button"
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white text-xs disabled:opacity-30 cursor-pointer"
              >
                &larr; Previous Question
              </button>

              {/* Quick Question Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                {questions.map((q, idx) => {
                  const isCur = currentQIndex === idx;
                  const isAns = userAnswers[q.id] !== undefined;
                  const isSkip = skippedQuestions[q.id];

                  let pillColor = 'bg-slate-800 text-slate-400 border-slate-700';
                  if (isAns) {
                    pillColor = userAnswers[q.id] === q.correctIndex ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-red-600 text-white border-red-400';
                  } else if (isSkip) {
                    pillColor = 'bg-cyan-600 text-white border-cyan-400';
                  } else if (isCur) {
                    pillColor = 'bg-[#FACC15] text-slate-950 font-bold border-amber-300';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentQIndex(idx)}
                      className={`w-7 h-7 rounded-lg border text-xs font-mono-code font-bold flex items-center justify-center transition-all cursor-pointer ${pillColor}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={currentQIndex === questions.length - 1}
                onClick={() => setCurrentQIndex(prev => Math.min(questions.length - 1, prev + 1))}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white text-xs disabled:opacity-30 cursor-pointer"
              >
                Next Question &rarr;
              </button>
            </div>
          </div>
        );
      })()}

      {/* RED TRAP ERROR VAULT MODAL (In-Arena Access) */}
      <AnimatePresence>
        {redTrapModalOpen && (
          <RedTrapVaultModal
            isOpen={redTrapModalOpen}
            onClose={() => setRedTrapModalOpen(false)}
            userEmail={effectiveUserEmail}
          />
        )}
      </AnimatePresence>

      {/* 4. INTERACTIVE OMR SHEET BUBBLING MATRIX & OFFSET-BUBBLING DEFENSE */}
      <div className="p-5 rounded-3xl bg-slate-950/80 border border-amber-500/30 backdrop-blur-md shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40">
              <FileSpreadsheet className="w-4 h-4" />
            </span>
            <div>
              <h4 className="text-xs md:text-sm font-bold font-serif-legal text-white flex items-center gap-2">
                <span>Authentic UPSC OMR Sheet Bubbling Simulator</span>
                <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                  Physical 6–8s / Bubble Discipline
                </span>
              </h4>
              <p className="text-[11px] text-slate-400">
                Observe your physical bubbles darkening in real time. Notice how unanswered circles remain empty, and tactically skipped questions prevent offset errors.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowOMRBudget(true)}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Why 35s? View Math Budget</span>
          </button>
        </div>

        {/* OMR Sheet Bubbles Table */}
        <div className="overflow-x-auto p-3 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {questions.map((q, qIdx) => {
              const selectedOpt = userAnswers[q.id];
              const isSkipped = skippedQuestions[q.id];
              const isCurrent = currentQIndex === qIdx;

              return (
                <div
                  key={q.id}
                  onClick={() => setCurrentQIndex(qIdx)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isCurrent
                      ? 'bg-slate-950 border-amber-400 ring-2 ring-amber-500/20 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code font-bold text-xs text-white">
                      Q.{qIdx + 1}
                    </span>
                    {isSkipped ? (
                      <span className="text-[9px] font-mono-code px-1.5 py-0.2 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                        SKIP (0 PEN)
                      </span>
                    ) : selectedOpt !== undefined ? (
                      <span className="text-[9px] font-mono-code px-1.5 py-0.2 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                        BUBBLED
                      </span>
                    ) : (
                      <span className="text-[9px] font-mono-code text-slate-500">
                        PENDING
                      </span>
                    )}
                  </div>

                  {/* 4 OMR Bubbles: A, B, C, D */}
                  <div className="flex items-center justify-around gap-1 pt-1">
                    {['A', 'B', 'C', 'D'].map((letter, optIdx) => {
                      const isDarkened = selectedOpt === optIdx;

                      return (
                        <div
                          key={letter}
                          className="flex flex-col items-center gap-0.5"
                          title={isDarkened ? `Option ${letter} Darkened with Ink` : `Option ${letter}`}
                        >
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono-code font-bold transition-all ${
                              isDarkened
                                ? 'bg-black border-2 border-slate-100 text-white shadow-lg ring-2 ring-amber-400 scale-105'
                                : 'border border-slate-600 text-slate-400 bg-slate-900/80'
                            }`}
                          >
                            {letter}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Warning Banner: The Offset-Bubbling Trap */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-xs text-slate-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="text-amber-300">The Offset-Bubbling Defense:</strong> In offline pen-and-paper exams, panic caused by insufficient time leads candidates to accidentally bubble Question 42 into Circle 43. Training with our 35-second OMR timer preserves a mandatory 12–15 minute final buffer for calm, accurate bubbling.
          </div>
        </div>
      </div>

      {/* 5. UPSC OMR REAL-WORLD TIME BUDGET MODAL */}
      <AnimatePresence>
        {showOMRBudget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-3xl my-8 rounded-3xl border border-amber-500/40 bg-slate-950 p-6 md:p-8 shadow-2xl text-white overflow-hidden flex flex-col space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    <Clock className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold font-serif-legal text-white">
                      The Real-World UPSC OMR Time Budget (120 Minutes Total)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Why 45s is too generous — The exact mathematics of competitive exam survival.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowOMRBudget(false)}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Time Budget Breakdown Card */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 font-mono-code text-xs space-y-2 text-slate-200">
                <div className="text-amber-400 font-bold border-b border-slate-800 pb-1 flex justify-between">
                  <span>TOTAL EXAM DURATION</span>
                  <span>120 MINUTES (7,200 SECONDS)</span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>1. Physical OMR Bubbling (Target: 100 Qs):</span>
                    <strong className="text-red-400">- 11 to 13 Minutes (6–8s / circle)</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>2. Administrative Overhead (Invigilator / Signing):</span>
                    <strong className="text-amber-400">- 3 to 5 Minutes</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>3. Dedicated Pass-2 Buffer (Flagged 50/50 Qs):</span>
                    <strong className="text-cyan-400">- 18 to 20 Minutes</strong>
                  </div>
                  <div className="border-t border-slate-800 pt-1.5 flex justify-between text-white font-bold">
                    <span>NET TIME AVAILABLE FOR PASS-1 READING:</span>
                    <span className="text-emerald-400">~ 82 to 85 MINUTES (4,920–5,100s)</span>
                  </div>
                  <div className="border-t border-amber-500/30 pt-1.5 flex justify-between text-amber-300 font-bold text-sm">
                    <span>TARGET PER-QUESTION DECISION TIME:</span>
                    <span className="text-amber-400 underline">STRICTLY 35 SECONDS / QUESTION</span>
                  </div>
                </div>
              </div>

              {/* Cognitive Realities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/30 space-y-1.5">
                  <span className="font-bold text-red-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span>The Offset-Bubbling Trap</span>
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    When candidates budget 60 seconds purely for reading, they find themselves with 25 unbubbled questions in the final 7 minutes. Shaking hands cause offset bubbling (bubbling Question 42 into Circle 43), invalidating an entire section of the paper.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
                  <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    <span>Hyperbolic Time Chamber Effect</span>
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    By training at a strict 35-second limit, your brain is conditioned to spot statutory keywords within 10–15 seconds. On exam day, having 45–50 seconds feels relaxed, ensuring steady, deliberate penmanship on the OMR sheet.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowOMRBudget(false)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md"
                >
                  Understood — Train with 35s Clock
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BattleArena2D;
