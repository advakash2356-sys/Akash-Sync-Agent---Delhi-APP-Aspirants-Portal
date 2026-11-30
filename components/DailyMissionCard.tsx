/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  CheckCircle2, 
  BookOpen, 
  Award, 
  Flame, 
  Zap, 
  RotateCw, 
  AlertTriangle, 
  ChevronRight, 
  ShieldCheck, 
  ExternalLink,
  History,
  Calendar,
  Layers,
  HelpCircle,
  Compass,
  Mic,
  Copy,
  Check,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff,
  ThumbsUp,
  Wrench,
  Circle
} from 'lucide-react';
import { DailyMissionConcept, DAILY_MISSION_CONCEPTS } from '../services/dailyMissionData';
import { UserXPState, markDailyMissionAsStudied } from '../services/dailyMissionStorage';
import { getConditioningMetaForConcept } from '../services/mindPalaceData';
import {
  VIVA_FRAMING_CHECKLIST,
  getVivaQuestionForConcept,
  getVivaRatings,
  saveVivaRating,
  VIVA_RATINGS_UPDATED_EVENT,
} from '../services/vivaDojoData';
import { buildGeminiNotebookPrompt } from '../services/googleSyncService';
import { getProsecutorRankForUser } from '../services/battleExecutionStorage';
import RedYellowConditioningCues from './RedYellowConditioningCues';
import MindPalaceDrawerModal from './MindPalaceDrawerModal';
import DailyBattleTimerBar from './DailyBattleTimerBar';
import VivaDojoModal from './VivaDojoModal';
import { animeSoundFX } from '../services/soundFX';

interface DailyMissionCardProps {
  userEmail: string;
  xpState: UserXPState;
  onXPUpdated: (newState: UserXPState) => void;
  onNavigateToLevel: (levelIndex: number) => void;
  onOpenVivaDojo?: (questionId?: string) => void;
}

export const DailyMissionCard: React.FC<DailyMissionCardProps> = ({
  userEmail,
  xpState,
  onXPUpdated,
  onNavigateToLevel,
  onOpenVivaDojo,
}) => {
  const [currentConceptIndex, setCurrentConceptIndex] = useState<number>(() => {
    const todayConcept = xpState.todayMission;
    const foundIdx = DAILY_MISSION_CONCEPTS.findIndex(c => c.id === todayConcept.id);
    return foundIdx >= 0 ? foundIdx : 0;
  });

  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showWhisWisdom, setShowWhisWisdom] = useState(true);
  const [mindPalaceOpen, setMindPalaceOpen] = useState(false);
  const [localVivaModalOpen, setLocalVivaModalOpen] = useState(false);

  // Inline Viva Edge Card states
  const [vivaExpanded, setVivaExpanded] = useState(false);
  const [vivaSeconds, setVivaSeconds] = useState(90);
  const [vivaRunning, setVivaRunning] = useState(false);
  const [vivaChecklist, setVivaChecklist] = useState<number[]>([]);
  const [vivaRevealModel, setVivaRevealModel] = useState(false);
  const [vivaRatings, setVivaRatings] = useState(() => getVivaRatings(userEmail));

  // Gemini Notebook quick-copy feedback
  const [notebookCopied, setNotebookCopied] = useState(false);

  const activeConcept: DailyMissionConcept = DAILY_MISSION_CONCEPTS[currentConceptIndex] || xpState.todayMission;
  const isStudiedToday = xpState.completedToday && xpState.todayCompletedRecord?.missionId === activeConcept.id;
  const conditioningMeta = getConditioningMetaForConcept(activeConcept.id, activeConcept.category);
  const dailyVivaQ = getVivaQuestionForConcept(activeConcept.id, activeConcept.category);
  const dailyVivaRating = vivaRatings[dailyVivaQ.id]?.rating;

  React.useEffect(() => {
    setVivaRatings(getVivaRatings(userEmail));
    const sync = () => setVivaRatings(getVivaRatings(userEmail));
    window.addEventListener(VIVA_RATINGS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(VIVA_RATINGS_UPDATED_EVENT, sync);
  }, [userEmail]);

  React.useEffect(() => {
    setVivaRunning(false);
    setVivaSeconds(90);
    setVivaChecklist([]);
    setVivaRevealModel(false);
  }, [activeConcept.id]);

  React.useEffect(() => {
    if (!vivaRunning) return;
    const interval = setInterval(() => {
      setVivaSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setVivaRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [vivaRunning]);

  const handleCopyNotebookPrompt = async () => {
    const { currentBattleDay } = getProsecutorRankForUser(userEmail);
    const promptText = buildGeminiNotebookPrompt({
      missionTitle: activeConcept.title,
      countdown: `T-${currentBattleDay}`,
      targetProvisions: [
        `${activeConcept.statute} ${activeConcept.section} (${conditioningMeta.legacyBridge})`,
        ...activeConcept.ingredients.slice(0, 3),
      ],
      yellowRule: activeConcept.coreRule,
      redTrap: activeConcept.upscTrap,
    });
    try {
      await navigator.clipboard.writeText(promptText);
      setNotebookCopied(true);
      setTimeout(() => setNotebookCopied(false), 2600);
    } catch {
      // Fallback textarea copy if clipboard API blocked in iframe
      const ta = document.createElement('textarea');
      ta.value = promptText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setNotebookCopied(true);
      setTimeout(() => setNotebookCopied(false), 2600);
    }
  };

  const handleMarkAsStudied = () => {
    const result = markDailyMissionAsStudied(userEmail, activeConcept);
    if (result.success) {
      animeSoundFX.playBattleDayChime();
      onXPUpdated(result.updatedState);
      setCelebrationMessage(`+${result.xpEarned} XP Credited! Daily Concept Sealed into Ki Memory.`);
      setTimeout(() => {
        setCelebrationMessage(null);
      }, 4500);
    }
  };

  const handleShuffleNextConcept = () => {
    setCurrentConceptIndex((prev) => (prev + 1) % DAILY_MISSION_CONCEPTS.length);
  };

  const todayDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="anime-card-phase w-full rounded-2xl bg-[#0B0D14] p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle 2D Manga Halftone Watermark (pointer-events-none) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.045]"
      >
        <defs>
          <pattern id="daily-mission-halftone" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.2" fill="#F8FAFC" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#daily-mission-halftone)" />
      </svg>

      {/* Top Meta Bar */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b-2 border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 border-2 border-black shadow-[3px_3px_0px_#000000] flex items-center justify-center text-red-300">
            <Calendar className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono-code font-black uppercase tracking-wider text-black px-2 py-0.5 rounded bg-[#FACC15] border-2 border-black">
                Daily Mission
              </span>
              <span className="text-xs text-zinc-300 font-mono-code">
                {todayDateFormatted}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold font-serif-legal text-white">
              Tactical Criminal Law Briefing
            </h3>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* XP Reward Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 border-2 border-black shadow-[2px_2px_0px_#000000] text-red-200 text-xs font-black font-mono-code">
            <Zap className="w-3.5 h-3.5 fill-red-400 text-red-400" />
            <span>+{activeConcept.xpReward} XP Reward</span>
          </div>

          {/* Shuffle / Random Concept Button */}
          <button
            onClick={handleShuffleNextConcept}
            className="anime-btn-sm p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white cursor-pointer"
            title="Roll another high-yield criminal law concept"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          {/* Mission History Button */}
          <button
            onClick={() => setShowHistoryModal(!showHistoryModal)}
            className="anime-btn-sm p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white cursor-pointer"
            title="View studied concept log"
          >
            <History className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PHASE 4.1: COMPACT COLLAPSIBLE 165-MINUTE 4-BLOCK DAILY BATTLE TIMER */}
      <DailyBattleTimerBar userEmail={userEmail} onXPUpdated={onXPUpdated} />

      {/* Main Concept Card */}
      <div className="space-y-4">
        {/* Title, Statute & Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-zinc-900/90 border border-red-500/40 text-red-300 font-mono-code text-xs font-bold">
            {activeConcept.statute} &bull; {activeConcept.section}
          </span>
          <span className="px-2.5 py-0.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-200 text-xs">
            {activeConcept.category}
          </span>
          <span className="px-2.5 py-0.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs font-mono-code">
            {activeConcept.difficulty}
          </span>
        </div>

        <div className="space-y-3">
          <h4 className="text-xl font-bold text-white font-serif-legal">
            {activeConcept.title}
          </h4>

          {/* High-Contrast Red/Yellow Visual Conditioning Blocks */}
          <RedYellowConditioningCues
            yellowRule={activeConcept.coreRule}
            redTrap={activeConcept.upscTrap}
            legacyBridge={conditioningMeta.legacyBridge}
          />
        </div>

        {/* 2-Column Details: Statutory Ingredients & Landmark Precedents */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Column 1: Statutory Ingredients */}
          <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-3.5 space-y-2">
            <div className="text-xs font-bold text-red-400 uppercase font-mono-code flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-red-400" />
              <span>Statutory Ingredients &amp; Nuances</span>
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-300">
              {activeConcept.ingredients.map((ing, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-1.5" />
                  <span>{ing}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Landmark Precedents & Ratio */}
          <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-3.5 text-xs space-y-2 flex flex-col justify-between">
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono-code font-bold uppercase text-zinc-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
                <span>Landmark Precedents &amp; Ratio</span>
              </span>
              <p className="text-zinc-200 leading-relaxed font-mono-code">
                {activeConcept.landmarkRulings}
              </p>
            </div>

            <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-2 text-[10px] font-mono-code text-zinc-400">
              <span>Courtyard Spatial Anchor:</span>
              <button
                onClick={() => setMindPalaceOpen(true)}
                className="text-[#FACC15] hover:text-yellow-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Compass className="w-3 h-3" />
                <span>Room {conditioningMeta.roomNumber} Ready &rarr;</span>
              </button>
            </div>
          </div>
        </div>

        {/* PHASE 4.2: INLINE DAILY VIVA EDGE CARD (25% MERIT INTERVIEW) */}
        <div className="rounded-2xl bg-zinc-950/90 border border-zinc-800 overflow-hidden">
          <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setVivaExpanded(v => !v)}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <span className="w-7 h-7 rounded-xl bg-red-600/15 border border-red-500/40 flex items-center justify-center text-red-400 shrink-0">
                <Mic className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold text-white font-mono-code">
                    Viva Edge (25% Merit Interview)
                  </span>
                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[#FACC15]">
                    {dailyVivaQ.statuteRef}
                  </span>
                  {dailyVivaRating === 'crisp' && (
                    <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      CRISP
                    </span>
                  )}
                  {dailyVivaRating === 'needs_sharpening' && (
                    <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/40">
                      NEEDS SHARPENING
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                  {dailyVivaQ.question}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVivaExpanded(v => !v)}
                className="anime-btn-sm px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-[11px] font-extrabold font-mono-code cursor-pointer"
              >
                {vivaExpanded ? 'Hide Drill' : '90s Drill'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onOpenVivaDojo) {
                    onOpenVivaDojo(dailyVivaQ.id);
                  } else {
                    setLocalVivaModalOpen(true);
                  }
                }}
                className="anime-btn-sm px-2.5 py-1 rounded-lg bg-red-950 hover:bg-red-900 text-red-100 text-[11px] font-extrabold font-mono-code cursor-pointer"
              >
                Open Viva Dojo (12 Qs)
              </button>
            </div>
          </div>

          <AnimatePresence>
            {vivaExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-zinc-800/80 overflow-hidden"
              >
                <div className="p-4 space-y-3 bg-zinc-900/40">
                  <p className="text-xs sm:text-sm font-semibold text-white leading-relaxed font-serif-legal">
                    &ldquo;{dailyVivaQ.question}&rdquo;
                  </p>

                  {/* Compact 90-Second Oral Response Timer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800">
                    <div className="flex items-center gap-2 text-xs font-mono-code">
                      <Timer className={`w-3.5 h-3.5 ${vivaSeconds <= 20 ? 'text-[#EF4444]' : 'text-[#FACC15]'}`} />
                      <span className="text-zinc-300 font-bold">90s Response Timer:</span>
                      <span className={`font-black ${vivaSeconds <= 20 ? 'text-[#EF4444]' : 'text-white'}`}>
                        {vivaSeconds}s
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setVivaRunning(r => !r)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {vivaRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        <span>{vivaRunning ? 'Pause' : 'Start'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVivaRunning(false);
                          setVivaSeconds(90);
                        }}
                        className="p-1 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* 4-Step Prosecutorial Framing Checklist */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {VIVA_FRAMING_CHECKLIST.map(step => {
                      const done = vivaChecklist.includes(step.step);
                      return (
                        <button
                          key={step.step}
                          type="button"
                          onClick={() =>
                            setVivaChecklist(prev =>
                              prev.includes(step.step)
                                ? prev.filter(s => s !== step.step)
                                : [...prev, step.step]
                            )
                          }
                          className={`p-2 rounded-xl border text-left text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                            done
                              ? 'bg-emerald-950/35 border-emerald-500/50 text-emerald-200'
                              : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          )}
                          <span className="truncate">{step.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Reveal Model Answer Points + Self-Rating */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setVivaRevealModel(v => !v)}
                      className="px-3 py-1.5 rounded-xl bg-[#FACC15]/15 hover:bg-[#FACC15]/25 border border-[#FACC15]/40 text-[#FACC15] text-[11px] font-extrabold font-mono-code flex items-center gap-1.5 cursor-pointer"
                    >
                      {vivaRevealModel ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{vivaRevealModel ? 'Hide Model Answer Points' : 'Reveal Model Answer Points'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setVivaRatings(saveVivaRating(userEmail, dailyVivaQ.id, 'crisp'))}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                          dailyVivaRating === 'crisp'
                            ? 'bg-emerald-600 border-emerald-400 text-white'
                            : 'bg-zinc-950 border-zinc-700 text-zinc-300 hover:text-emerald-300'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>Crisp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVivaRatings(saveVivaRating(userEmail, dailyVivaQ.id, 'needs_sharpening'))}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                          dailyVivaRating === 'needs_sharpening'
                            ? 'bg-[#FACC15] border-yellow-300 text-zinc-950'
                            : 'bg-zinc-950 border-zinc-700 text-zinc-300 hover:text-[#FACC15]'
                        }`}
                      >
                        <Wrench className="w-3 h-3" />
                        <span>Needs Sharpening</span>
                      </button>
                    </div>
                  </div>

                  {vivaRevealModel && (
                    <div className="p-3 rounded-xl bg-zinc-950 border border-[#FACC15]/30 space-y-1.5 text-xs text-zinc-200">
                      {dailyVivaQ.modelAnswerPoints.map((pt, idx) => (
                        <div key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="font-mono-code font-bold text-[#FACC15]">{idx + 1}.</span>
                          <span>{pt}</span>
                        </div>
                      ))}
                      <div className="pt-1.5 mt-1.5 border-t border-zinc-800 text-[11px] text-emerald-300">
                        <strong>Prosecutor&apos;s Stance:</strong> {dailyVivaQ.prosecutorStance}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Whis Sensei Memory Key */}
        {showWhisWisdom && (
          <div className="bg-gradient-to-r from-zinc-900 via-zinc-800/80 to-zinc-900 border border-red-500/30 rounded-2xl p-3 text-xs flex items-start gap-2.5">
            <span className="text-lg">🥋</span>
            <div className="space-y-0.5">
              <span className="font-bold text-red-300 font-mono-code text-[11px] uppercase">
                Whis Sensei Tactical Memory Hook:
              </span>
              <p className="text-zinc-200 italic leading-relaxed">
                {activeConcept.whisSenseiMemoryKey}
              </p>
            </div>
          </div>
        )}

        {/* Celebration Toast on Completion */}
        <AnimatePresence>
          {celebrationMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="p-3 rounded-2xl bg-zinc-900 border border-red-500/50 text-white text-xs font-bold font-mono-code flex items-center justify-between shadow-xl"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-red-400 animate-spin" />
                <span>{celebrationMessage}</span>
              </div>
              <span className="text-[10px] text-red-400">Total XP: {xpState.totalXP}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Bottom Bar */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-zinc-400 font-mono-code flex items-center gap-2">
            <span>Missions Studied:</span>
            <span className="font-bold text-white bg-zinc-900 px-2 py-0.5 rounded-lg border border-zinc-800">
              {xpState.dailyMissionsCompletedCount} Sealed
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Phase 6.2: Gemini Notebook Quick-Copy Prompt Hook */}
            <button
              type="button"
              onClick={handleCopyNotebookPrompt}
              className={`anime-btn-sm px-3 py-2 rounded-lg text-xs font-extrabold font-mono-code flex items-center gap-1.5 cursor-pointer ${
                notebookCopied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-100'
              }`}
              title="Copy pre-filled Gemini Notebook prompt with today's mission title & target provisions for a 10m Audio Overview or 1-page Recap"
            >
              {notebookCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Copied Notebook Prompt!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-zinc-200" />
                  <span>Copy Notebook Prompt</span>
                </>
              )}
            </button>

            {/* Walk Room [X] (Mind Palace) Button */}
            <button
              onClick={() => setMindPalaceOpen(true)}
              className="anime-btn-sm px-3.5 py-2 rounded-lg bg-[#FACC15] hover:bg-yellow-300 text-black text-xs font-black font-mono-code flex items-center gap-1.5 cursor-pointer"
              title="Open 10-Room Prosecutor's Courtyard Mind Palace & 3-2-1 Recall Check (+25 XP)"
            >
              <Compass className="w-3.5 h-3.5 text-black" />
              <span>Walk Room {conditioningMeta.roomNumber} (Mind Palace)</span>
            </button>

            {/* Quick Level Practice link */}
            <button
              onClick={() => onNavigateToLevel(activeConcept.suggestedLevelIndex)}
              className="anime-btn-sm px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              title="Practice related curriculum level"
            >
              <span>Practice Level {activeConcept.suggestedLevelIndex + 1}</span>
              <ChevronRight className="w-3.5 h-3.5 text-red-400" />
            </button>

            {/* Main CTA: Mark as Studied */}
            {isStudiedToday ? (
              <div className="px-4 py-2 rounded-lg bg-emerald-950 border-2 border-emerald-500 shadow-[3px_3px_0px_#000000] text-emerald-100 text-xs font-black flex items-center gap-2 font-mono-code">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Studied Today (+250 XP Sealed)</span>
              </div>
            ) : (
              <button
                onClick={handleMarkAsStudied}
                className="anime-btn px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Mark as Studied (+250 XP)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 10-Room Prosecutor's Courtyard Mind Palace Drawer */}
      <AnimatePresence>
        {mindPalaceOpen && (
          <MindPalaceDrawerModal
            isOpen={mindPalaceOpen}
            onClose={() => setMindPalaceOpen(false)}
            userEmail={userEmail}
            activeMissionRoomNumber={conditioningMeta.roomNumber}
            onXPUpdated={onXPUpdated}
          />
        )}
      </AnimatePresence>

      {/* Fallback Standalone Viva Dojo Modal when mounted without parent handler */}
      <AnimatePresence>
        {localVivaModalOpen && (
          <VivaDojoModal
            isOpen={localVivaModalOpen}
            onClose={() => setLocalVivaModalOpen(false)}
            userEmail={userEmail}
            initialQuestionId={dailyVivaQ.id}
          />
        )}
      </AnimatePresence>

      {/* History Log Drawer / Dropdown */}
      <AnimatePresence>
        {showHistoryModal && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-slate-800 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-white font-mono-code flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-cyan-400" />
                <span>Studied Concept Archives ({xpState.history.length})</span>
              </span>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            {xpState.history.length === 0 ? (
              <div className="text-xs text-slate-400 italic py-2 text-center bg-slate-900/50 rounded-xl">
                No missions completed yet. Mark today's briefing as studied to earn your first +250 XP!
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {xpState.history.map((rec, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{rec.conceptTitle}</div>
                      <div className="text-[10px] text-slate-400 font-mono-code">
                        {rec.statute} {rec.section} &bull; {rec.dateCompleted}
                      </div>
                    </div>
                    <span className="font-mono-code font-bold text-cyan-300 text-xs">
                      +{rec.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DailyMissionCard;
