/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Flame, 
  Coffee, 
  BookOpen, 
  ShieldAlert, 
  Clock,
  Award
} from 'lucide-react';
import { 
  recordCompletedFocusBlock, 
  getFocusSessionStats, 
  FocusSessionStats, 
  UserXPState 
} from '../services/dailyMissionStorage';

interface DeepFocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  onXPUpdated: (newState: UserXPState) => void;
  onTimerTick?: (secondsRemaining: number, isRunning: boolean) => void;
}

type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';

const TIMER_DURATIONS: Record<TimerMode, number> = {
  pomodoro: 25 * 60, // 25 Minutes (1500 seconds)
  shortBreak: 5 * 60,  // 5 Minutes (300 seconds)
  longBreak: 15 * 60, // 15 Minutes (900 seconds)
};

export const DeepFocusTimerModal: React.FC<DeepFocusTimerModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  onXPUpdated,
  onTimerTick,
}) => {
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(TIMER_DURATIONS.pomodoro);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [pausedDueToTabSwitch, setPausedDueToTabSwitch] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [focusStats, setFocusStats] = useState<FocusSessionStats>(() => getFocusSessionStats(userEmail));
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [focusObjective, setFocusObjective] = useState<string>('BNS & BNSS Statutory Bare Act Study');

  const timerRef = useRef<number | null>(null);
  const wasRunningBeforeHideRef = useRef<boolean>(false);

  // Play synthetic Web Audio chime
  const playChime = (type: 'start' | 'complete' | 'tabAlert') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'complete') {
        // High harmonic victory chord
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.3); // C6
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
        osc.start();
        osc.stop(ctx.currentTime + 1.8);
      } else if (type === 'tabAlert') {
        // Warning chime
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(330, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      } else {
        // Start meditation bowl
        osc.type = 'sine';
        osc.frequency.setValueAtTime(432, ctx.currentTime); // 432 Hz
        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      }
    } catch (e) {
      // AudioContext unavailable
    }
  };

  // 1. TAB SWITCH LISTENER: PAUSES WHEN USER SWITCHES TABS!
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (isRunning) {
          wasRunningBeforeHideRef.current = true;
          setIsRunning(false);
          setPausedDueToTabSwitch(true);
        }
      } else {
        if (wasRunningBeforeHideRef.current) {
          wasRunningBeforeHideRef.current = false;
          playChime('tabAlert');
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isRunning, soundEnabled]);

  // 2. TIMER TICK ENGINE
  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, mode]);

  // Sync ticker with parent
  useEffect(() => {
    if (onTimerTick) {
      onTimerTick(secondsRemaining, isRunning);
    }
  }, [secondsRemaining, isRunning, onTimerTick]);

  // 3. COMPLETION HANDLER: AWARDS FOCUS XP FOR 25-MIN STUDY BLOCK
  const handleTimerComplete = () => {
    setIsRunning(false);
    playChime('complete');

    if (mode === 'pomodoro') {
      const focusXPReward = 150;
      const result = recordCompletedFocusBlock(userEmail, 25, focusXPReward);
      setFocusStats(result.stats);
      onXPUpdated(result.updatedState);

      setCelebrationMessage(
        `🎉 25-Minute Deep Focus Block Complete! +${focusXPReward} Focus XP awarded to your Ki Power meter!`
      );
      // Auto transition to 5-minute break
      setMode('shortBreak');
      setSecondsRemaining(TIMER_DURATIONS.shortBreak);
    } else {
      setCelebrationMessage('Break complete! Return to the Deep Focus chamber when ready.');
      setMode('pomodoro');
      setSecondsRemaining(TIMER_DURATIONS.pomodoro);
    }
  };

  const handleStartTimer = () => {
    setIsRunning(true);
    setPausedDueToTabSwitch(false);
    playChime('start');
  };

  const handlePauseTimer = () => {
    setIsRunning(false);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setPausedDueToTabSwitch(false);
    setSecondsRemaining(TIMER_DURATIONS[mode]);
  };

  const handleSwitchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setPausedDueToTabSwitch(false);
    setMode(newMode);
    setSecondsRemaining(TIMER_DURATIONS[newMode]);
  };

  // Format MM:SS
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Percentage progress
  const totalDuration = TIMER_DURATIONS[mode];
  const progressPercent = Math.round(((totalDuration - secondsRemaining) / totalDuration) * 100);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-hidden animate-fadeIn">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg rounded-3xl bg-[#0a0f1d] border border-cyan-500/40 shadow-2xl p-6 sm:p-8 flex flex-col items-center relative overflow-hidden"
      >
        {/* Background Radial Glow */}
        <div className="absolute top-0 right-1/2 translate-x-1/2 w-80 h-80 bg-gradient-to-br from-cyan-500/10 via-amber-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="w-full flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
              <Clock className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono-code font-bold uppercase text-cyan-400 px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30">
                  Pomodoro Engine
                </span>
                <span className="text-xs text-slate-400 font-mono-code">
                  Tab-Lock Active
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold font-serif-legal text-white">
                Deep Focus Ki Meditation Chamber
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
              title={soundEnabled ? 'Mute Tibetan Bowl Chime' : 'Enable Chime'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Close Deep Focus Chamber"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center gap-2 my-5 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => handleSwitchMode('pomodoro')}
            className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              mode === 'pomodoro'
                ? 'bg-cyan-500/25 border border-cyan-500/50 text-cyan-300 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>25m Study Block</span>
          </button>
          <button
            onClick={() => handleSwitchMode('shortBreak')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              mode === 'shortBreak'
                ? 'bg-emerald-500/25 border border-emerald-500/50 text-emerald-300 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>5m Rest</span>
          </button>
          <button
            onClick={() => handleSwitchMode('longBreak')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              mode === 'longBreak'
                ? 'bg-indigo-500/25 border border-indigo-500/50 text-indigo-300 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>15m Rest</span>
          </button>
        </div>

        {/* Tab Switch Pause Alert Banner */}
        <AnimatePresence>
          {pausedDueToTabSwitch && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full mb-4 p-3 rounded-2xl bg-amber-950/90 border border-amber-500/60 text-amber-200 text-xs font-sans shadow-xl flex items-start gap-2.5"
            >
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300 font-mono-code block">
                  ⚠️ Whis Sensei: Focus Chamber Suspended!
                </span>
                <span className="text-[11px] leading-relaxed block mt-0.5 text-amber-200/90">
                  You switched away from the applet tab. To maintain unbroken legal contemplation, the timer was safely paused. Click <strong>Resume Focus</strong> to re-ignite your study block.
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Big Circular Countdown Display */}
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center my-2">
          {/* SVG Circular Progress Ring */}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="52"
              className="stroke-slate-900 fill-none"
              strokeWidth="6"
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              className={`fill-none transition-all duration-1000 ${
                mode === 'pomodoro' 
                  ? 'stroke-cyan-400' 
                  : 'stroke-emerald-400'
              }`}
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 52}
              strokeDashoffset={2 * Math.PI * 52 * (1 - progressPercent / 100)}
              strokeLinecap="round"
            />
          </svg>

          {/* Inner Content */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-4xl sm:text-5xl font-extrabold font-mono-code tracking-tight text-white drop-shadow-md">
              {formattedTime}
            </span>
            <span className="text-[11px] font-mono-code font-bold uppercase mt-1 text-cyan-300 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-cyan-400" />
              <span>+{mode === 'pomodoro' ? '150' : '0'} Focus XP</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono-code mt-0.5">
              {isRunning ? 'Focused & Counting' : pausedDueToTabSwitch ? 'Paused (Tab Switch)' : 'Paused'}
            </span>
          </div>
        </div>

        {/* Focus Objective Selector */}
        <div className="w-full max-w-sm my-3">
          <label className="text-[10px] font-mono-code uppercase text-slate-400 block mb-1">
            Current Study Topic / Target:
          </label>
          <select
            value={focusObjective}
            onChange={(e) => setFocusObjective(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-cyan-500 font-sans"
          >
            <option value="BNS & BNSS Statutory Bare Act Study">BNS &amp; BNSS Statutory Bare Act Study</option>
            <option value="BSA Evidence & Digital Forensics (S.63)">BSA Evidence &amp; Digital Forensics (S.63)</option>
            <option value="35-Second OMR Speed Drills">35-Second OMR Speed Drills</option>
            <option value="PoCA & PMLA Special Bail Law">PoCA &amp; PMLA Special Bail Law</option>
            <option value="Charge-Sheet Scrutiny & Cognizance">Charge-Sheet Scrutiny &amp; Cognizance</option>
          </select>
        </div>

        {/* Timer Control Buttons */}
        <div className="flex items-center gap-3 my-2">
          {isRunning ? (
            <button
              onClick={handlePauseTimer}
              className="px-6 py-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 text-sm font-bold flex items-center gap-2 cursor-pointer transition-all shadow-md shadow-amber-500/10"
            >
              <Pause className="w-4 h-4" />
              <span>Pause Focus</span>
            </button>
          ) : (
            <button
              onClick={handleStartTimer}
              className="px-7 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 text-sm font-extrabold flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/25 transition-all active:scale-95 animate-pulse"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>{pausedDueToTabSwitch ? 'Resume Focus' : 'Start Focus Block'}</span>
            </button>
          )}

          <button
            onClick={handleResetTimer}
            className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white cursor-pointer transition-all"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Celebration Toast Message */}
        <AnimatePresence>
          {celebrationMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full mt-3 p-3 rounded-2xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-200 text-xs font-bold font-mono-code text-center shadow-lg"
            >
              {celebrationMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Focus Stats Footer */}
        <div className="w-full mt-5 pt-4 border-t border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono-code block">Blocks Today</span>
            <span className="text-sm font-bold font-mono-code text-white">
              {focusStats.todayBlocksCompleted}
            </span>
          </div>
          <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono-code block">Focus Minutes</span>
            <span className="text-sm font-bold font-mono-code text-cyan-300">
              {focusStats.totalFocusMinutes}m
            </span>
          </div>
          <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 font-mono-code block">Focus XP</span>
            <span className="text-sm font-bold font-mono-code text-amber-300">
              +{focusStats.totalFocusXPEarned}
            </span>
          </div>
        </div>

        {/* Whis Sensei Meditation Quote */}
        <p className="text-[11px] text-slate-400 italic text-center mt-3 font-sans max-w-sm">
          Whis: "One section, zero distraction. Your courtroom presence as a Delhi Public Prosecutor is forged in quiet, unbroken contemplation."
        </p>
      </motion.div>
    </div>
  );
};

export default DeepFocusTimerModal;
