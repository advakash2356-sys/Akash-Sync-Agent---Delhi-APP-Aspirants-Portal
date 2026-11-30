/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scale, 
  Swords, 
  Database, 
  LogOut, 
  Sparkles, 
  ShieldCheck, 
  BookOpen, 
  User, 
  AlertTriangle,
  Flame,
  Award,
  Zap,
  Clock,
  ShieldAlert,
  Mic,
  Settings,
  Volume2,
  VolumeX
} from 'lucide-react';
import FullScreenLockGateway from './components/FullScreenLockGateway';
import AdminMasterBar from './components/AdminMasterBar';
import CampaignQuestMap from './components/CampaignQuestMap';
import RPGGameEngine from './components/RPGGameEngine';
import WhisMatrixModal from './components/WhisMatrixModal';
import SheetTrackerModal from './components/SheetTrackerModal';
import ChampionSanctuaryModal from './components/ChampionSanctuaryModal';
import { ConsistentCrusaderModal } from './components/ConsistentCrusaderModal';
import { StatutoryQuickFireModal } from './components/StatutoryQuickFireModal';
import KnowledgeVaultModal from './components/KnowledgeVaultModal';
import DeepFocusTimerModal from './components/DeepFocusTimerModal';
import ModuleProgressChart from './components/ModuleProgressChart';
import DailyMissionCard from './components/DailyMissionCard';
import SpatialWebGLBackground from './components/SpatialWebGLBackground';
import Interactive3DForegroundStage from './components/Interactive3DForegroundStage';
import FifteenActCoverageTracker from './components/FifteenActCoverageTracker';
import RedTrapVaultModal from './components/RedTrapVaultModal';
import VivaDojoModal from './components/VivaDojoModal';
import StreakProtectionBanner from './components/StreakProtectionBanner';
import GoogleSyncDrawerModal from './components/GoogleSyncDrawerModal';
import MobileSpatialLobbyKBC from './components/MobileSpatialLobbyKBC';
import PinnedStatutoryArsenalWidget from './components/PinnedStatutoryArsenalWidget';
import { animeSoundFX, SFX_TOGGLED_EVENT } from './services/soundFX';
import { AuthUser, ChampionArchetype } from './types';
import { 
  getCurrentUser, 
  setCurrentUser, 
  isAdmin, 
  getUserArcProgress,
  getCrusaderStreak,
  recordCombatSession,
  CrusaderStreakState,
  UserArcScores
} from './services/aspirantStorage';
import { CHAMPIONS, CURRICULUM_ARCS } from './services/arcCurriculumData';
import { getUserXPState, UserXPState, addBonusXP } from './services/dailyMissionStorage';
import {
  getRedTrapVault,
  getRedTrapCounts,
  RED_TRAP_VAULT_UPDATED_EVENT,
} from './services/redTrapVaultStorage';
import {
  getProsecutorRankForUser,
  getDBZPhaseAura,
  getRankAuraMetadata,
  BATTLE_TIMER_UPDATED_EVENT,
} from './services/battleExecutionStorage';
import { COVERAGE_UPDATED_EVENT } from './services/coverageStorage';

const DEFAULT_LOCAL_HUNTER: AuthUser = {
  name: 'Adv. Aspirant',
  email: 'aspirant@appix.local',
  role: 'aspirant',
  experience: '3–5 Years',
  studyBand: '1–2 Hours/Day',
};

export const App: React.FC = () => {
  const [currentUser, setUser] = useState<AuthUser>(() => getCurrentUser() || DEFAULT_LOCAL_HUNTER);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => animeSoundFX.isEnabled());
  const [activeArcIndex, setActiveArcIndex] = useState(0);
  const [whisModalOpen, setWhisModalOpen] = useState(false);
  const [sheetModalOpen, setSheetModalOpen] = useState(false);
  const [sanctuaryModalOpen, setSanctuaryModalOpen] = useState(false);
  const [crusaderModalOpen, setCrusaderModalOpen] = useState(false);
  const [quickFireModalOpen, setQuickFireModalOpen] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [redTrapModalOpen, setRedTrapModalOpen] = useState(false);
  const [vivaDojoOpen, setVivaDojoOpen] = useState(false);
  const [vivaInitialQuestionId, setVivaInitialQuestionId] = useState<string | undefined>(undefined);
  const [syncDrawerOpen, setSyncDrawerOpen] = useState(false);
  const [redTrapActiveCount, setRedTrapActiveCount] = useState<number>(0);
  const [redTrapDueCount, setRedTrapDueCount] = useState<number>(0);
  const [prosecutorRank, setProsecutorRank] = useState(() => getProsecutorRankForUser(currentUser?.email));
  const [deepFocusModalOpen, setDeepFocusModalOpen] = useState(false);
  const [focusTickerSeconds, setFocusTickerSeconds] = useState<number>(25 * 60);
  const [focusTickerRunning, setFocusTickerRunning] = useState<boolean>(false);
  const [fogWarning, setFogWarning] = useState<string | null>(null);
  const [streakData, setStreakData] = useState<CrusaderStreakState>(() => getCrusaderStreak());
  const [userArcScores, setUserArcScores] = useState<UserArcScores>(() => getUserArcProgress(currentUser?.email || ''));
  const [xpState, setXPState] = useState<UserXPState>(() => getUserXPState(currentUser?.email));

  const focusMins = Math.floor(focusTickerSeconds / 60);
  const focusSecs = focusTickerSeconds % 60;
  const focusTickerText = `${String(focusMins).padStart(2, '0')}:${String(focusSecs).padStart(2, '0')}`;

  useEffect(() => {
    if (currentUser?.email) {
      setStreakData(getCrusaderStreak(currentUser.email));
      setUserArcScores(getUserArcProgress(currentUser.email));
      setXPState(getUserXPState(currentUser.email));
      const counts = getRedTrapCounts(getRedTrapVault(currentUser.email), currentUser.email);
      setRedTrapActiveCount(counts.activeCount);
      setRedTrapDueCount(counts.dueCount);
      setProsecutorRank(getProsecutorRankForUser(currentUser.email));
    }
  }, [currentUser]);

  useEffect(() => {
    const handleXPEvent = (e: any) => {
      if (e.detail) {
        setXPState(e.detail);
      }
    };
    const handleRedTrapEvent = () => {
      const counts = getRedTrapCounts(getRedTrapVault(currentUser?.email), currentUser?.email);
      setRedTrapActiveCount(counts.activeCount);
      setRedTrapDueCount(counts.dueCount);
    };
    const handleRankEvent = () => {
      setProsecutorRank(getProsecutorRankForUser(currentUser?.email));
    };
    const handleSfxEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ enabled: boolean }>).detail;
      if (detail && typeof detail.enabled === 'boolean') {
        setSfxEnabled(detail.enabled);
      }
    };
    window.addEventListener('akash_xp_updated', handleXPEvent);
    window.addEventListener(RED_TRAP_VAULT_UPDATED_EVENT, handleRedTrapEvent);
    window.addEventListener(COVERAGE_UPDATED_EVENT, handleRankEvent);
    window.addEventListener(BATTLE_TIMER_UPDATED_EVENT, handleRankEvent);
    window.addEventListener(SFX_TOGGLED_EVENT, handleSfxEvent);
    return () => {
      window.removeEventListener('akash_xp_updated', handleXPEvent);
      window.removeEventListener(RED_TRAP_VAULT_UPDATED_EVENT, handleRedTrapEvent);
      window.removeEventListener(COVERAGE_UPDATED_EVENT, handleRankEvent);
      window.removeEventListener(BATTLE_TIMER_UPDATED_EVENT, handleRankEvent);
      window.removeEventListener(SFX_TOGGLED_EVENT, handleSfxEvent);
    };
  }, [currentUser?.email]);

  const handleLogCombatActivity = () => {
    const updated = recordCombatSession(currentUser?.email);
    setStreakData(updated);
    if (currentUser?.email) {
      setUserArcScores(getUserArcProgress(currentUser.email));
      setXPState(getUserXPState(currentUser.email));
    }
  };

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

  useEffect(() => {
    const existingUser = getCurrentUser();
    if (existingUser) {
      setUser(existingUser);
    }
  }, []);

  const handleUnlockGateway = (authUser: AuthUser) => {
    setUser(authUser);
    setAuthModalOpen(false);
    setUserArcScores(getUserArcProgress(authUser.email));
    setXPState(getUserXPState(authUser.email));
    setStreakData(getCrusaderStreak(authUser.email));
    // Refresh chosen champion
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('akash_selected_champion_id');
      if (saved) {
        const found = CHAMPIONS.find(c => c.id === saved);
        if (found) setSelectedChampion(found);
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUser(DEFAULT_LOCAL_HUNTER);
    setAuthModalOpen(true);
    setSheetModalOpen(false);
    setWhisModalOpen(false);
    setVaultModalOpen(false);
    setRedTrapModalOpen(false);
    setVivaDojoOpen(false);
    setSyncDrawerOpen(false);
    setDeepFocusModalOpen(false);
  };

  const handleLockedLevelClick = (levelNumber: number) => {
    setFogWarning(
      `Whis Sensei: "Ho-ho! Level ${levelNumber} is shrouded in the Fog of War. You must defeat Level ${levelNumber - 1} with at least 80% marks on the 2D Boss Duel to dispel this barrier!"`
    );
    setTimeout(() => {
      setFogWarning(null);
    }, 4500);
  };

  const handleSwitchChampion = (champ: ChampionArchetype) => {
    setSelectedChampion(champ);
    if (typeof window !== 'undefined') {
      localStorage.setItem('akash_selected_champion_id', champ.id);
    }
  };

  const isUserAdmin = isAdmin(currentUser);
  const phaseAura = getDBZPhaseAura(prosecutorRank.currentBattleDay);
  const rankAura = getRankAuraMetadata(prosecutorRank.rank.tier);
  const xpProgressBars = Math.max(1, Math.min(5, Math.ceil((xpState.progressPercent || 20) / 20)));

  return (
    <div
      data-dbz-phase={phaseAura.phaseKey}
      className="min-h-screen bg-[#06070B] text-white flex flex-col font-sans selection:bg-sky-500 selection:text-slate-950 relative"
    >
      {/* 0. FLAGSHIP 2026/2027 MOBILE-FIRST SPATIAL KBC LOBBY (100dvh Split-Stage 3D Tower + Thumb Zone) */}
      <MobileSpatialLobbyKBC
        userEmail={currentUser.email}
        onJumpToCampaign={() => {
          const el = document.getElementById('appix-campaign-workspace');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onRewardBonusXP={(amt) => {
          const updated = addBonusXP(currentUser.email, amt);
          setXPState(updated);
        }}
      />

      {/* 0B. 2D MANGA HALFTONE & RADIAL SPEED-LINE WATERMARK BACKGROUND FOR CAMPAIGN SECTION */}
      <SpatialWebGLBackground selectedChampion={selectedChampion} phaseKey={phaseAura.phaseKey} />

      {/* 1. ADMIN MASTER BAR (For authorized admins) */}
      {isUserAdmin && (
        <AdminMasterBar
          currentUser={currentUser}
          onOpenSheetModal={() => setSheetModalOpen(true)}
        />
      )}

      {/* 2. TOP SCOUTER HUD NAVBAR */}
      <header className="scouter-scanline-bar sticky top-0 z-40 bg-[#07090E]/95 backdrop-blur-md border-b-2 border-black px-4 md:px-8 py-3 shadow-[0_4px_0px_#000000] relative">
        {/* Subtle 2D Halftone Watermark Overlay (pointer-events-none) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-[0.045]"
        >
          <defs>
            <pattern id="scouter-hud-halftone" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="2.5" cy="2.5" r="1.1" fill="#F8FAFC" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#scouter-hud-halftone)" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-red-600 via-red-700 to-zinc-900 border-2 border-black shadow-[3px_3px_0px_#000000] flex items-center justify-center text-white">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold font-serif-legal text-white flex items-center gap-2">
                <span className="tracking-wide">AKASH SYNC AGENT</span>
                <span
                  className="text-[10px] font-mono-code font-black px-2 py-0.5 rounded bg-zinc-950 border-2 border-black uppercase"
                  style={{ color: phaseAura.primaryColor }}
                >
                  {phaseAura.shortLabel}
                </span>
              </div>
              <div className="text-[10px] text-zinc-300 font-mono-code">
                Delhi Assistant Public Prosecutor (UPSC Advt. 11/2026)
              </div>
            </div>
          </div>

          {/* Center: Scouter Power Level (XP), Rank Aura Ring, Streak & Champion Switcher */}
          <div className="flex items-center gap-2">
            {/* Scouter Power Level (XP) & 4-Tier Prosecutor Rank Aura Pill */}
            <div
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-950 border-2 border-black text-xs font-mono-code flex items-center gap-2 ${rankAura.auraRingClass}`}
              title={`Power Level: ${xpState.totalXP} XP | Prosecutor Rank: ${prosecutorRank.rank.tier} (${rankAura.dbzStageLabel} · ${prosecutorRank.rank.dayRangeLabel})`}
            >
              <Zap
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: phaseAura.primaryColor, fill: phaseAura.primaryColor }}
              />
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-[11px] sm:text-xs text-white leading-tight">
                    PL {xpState.totalXP.toLocaleString()} XP
                  </span>
                  {/* 5-Cell Segmented 2D Ki-Energy Bar */}
                  <span className="hidden md:inline-flex items-center gap-0.5" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map(cell => (
                      <span
                        key={cell}
                        className="w-2 h-2 rounded-[2px] border border-black"
                        style={{
                          backgroundColor: cell < xpProgressBars ? phaseAura.primaryColor : '#1E293B',
                        }}
                      />
                    ))}
                  </span>
                </div>
                <span
                  className="text-[9px] font-black uppercase truncate max-w-[110px] sm:max-w-none tracking-wide"
                  style={{ color: prosecutorRank.rank.badgeColor }}
                >
                  {prosecutorRank.rank.tier}
                </span>
              </div>
            </div>

            {/* Consistent Crusader Streak Tracker Button */}
            <button
              onClick={() => setCrusaderModalOpen(true)}
              className="anime-btn-sm px-2.5 sm:px-3 py-1.5 rounded-xl flex items-center gap-2 cursor-pointer bg-zinc-900 hover:bg-zinc-800"
              title="Consistent Crusader Streak Tracker: View daily combat streak & badge flair"
            >
              <span className="text-sm sm:text-base">🔥</span>
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1">
                  <span className="font-black text-[11px] sm:text-xs font-mono-code text-white">
                    {streakData.currentStreak} {streakData.currentStreak === 1 ? 'Day' : 'Days'}
                  </span>
                  <span className="text-xs">{streakData.badgeIcon}</span>
                </div>
                <span className="text-[9px] font-mono-code font-bold uppercase truncate max-w-[85px] sm:max-w-none text-red-400">
                  {streakData.badgeTitle.replace(' Crusader', '')}
                </span>
              </div>
            </button>

            {/* Sanctuary Wardrobe */}
            <button
              onClick={() => setSanctuaryModalOpen(true)}
              className="anime-btn-sm px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-bold flex items-center gap-2 cursor-pointer"
              title="Open Sanctuary & Wardrobe: switch champion or view earned trophies"
            >
              <span className="text-base">{selectedChampion.icon}</span>
              <span className="text-white font-extrabold hidden sm:inline">{selectedChampion.name.split(' ')[0]}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-600 text-white font-mono-code font-black border border-black">
                Wardrobe
              </span>
            </button>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Pomodoro Deep Focus Timer Button */}
            <button
              onClick={() => setDeepFocusModalOpen(true)}
              className={`anime-btn-sm px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                focusTickerRunning
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-100'
              }`}
              title="Pomodoro Deep Focus: 25-minute study block with tab-pause protection & +150 Focus XP"
            >
              <Clock className={`w-3.5 h-3.5 ${focusTickerRunning ? 'text-[#FACC15]' : 'text-zinc-300'}`} />
              <span className="font-mono-code">{focusTickerRunning ? `${focusTickerText} Focus` : 'Deep Focus'}</span>
            </button>

            {/* Red Trap Error Vault Tab/Badge (T-3 Mandatory Retest Queue) */}
            <button
              onClick={() => setRedTrapModalOpen(true)}
              className={`anime-btn-sm px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                redTrapDueCount > 0
                  ? 'bg-[#EF4444]/25 text-white'
                  : 'bg-zinc-900 hover:bg-red-950/60 text-red-100'
              }`}
              title="Red Trap Error Vault: Auto-logged wrong answers & lucky guesses scheduled for T-3 mandatory retest (cleared after 2 consecutive correct recalls)"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#EF4444]" />
              <span className="hidden lg:inline">Red Trap Vault</span>
              <span className="lg:hidden">Traps</span>
              <span className="px-1.5 py-0.5 rounded bg-[#EF4444] text-white border border-black font-mono-code text-[10px] font-black leading-none">
                {redTrapActiveCount}
              </span>
            </button>

            {/* Viva Dojo (25% Merit Interview - 12 Board Qs) CTA */}
            <button
              onClick={() => {
                setVivaInitialQuestionId(undefined);
                setVivaDojoOpen(true);
              }}
              className="anime-btn-sm px-2.5 sm:px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              title="Prosecutor Viva Dojo: 12 core board questions with 90s response timer & 4-step framing checklist"
            >
              <Mic className="w-3.5 h-3.5 text-[#FACC15]" />
              <span className="hidden xl:inline">Viva Dojo</span>
              <span className="xl:hidden">Viva</span>
            </button>

            {/* Knowledge Vault Static PDFs & Case Briefs CTA */}
            <button
              onClick={() => setVaultModalOpen(true)}
              className="anime-btn-sm px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              title="Knowledge Vault: Searchable repository for static criminal law PDFs, legal precedents, and case briefs"
            >
              <BookOpen className="w-3.5 h-3.5 text-red-300" />
              <span className="hidden md:inline">Knowledge Vault</span>
              <span className="md:hidden">Vault</span>
            </button>

            {/* Statutory Quick-Fire Recall Mode CTA */}
            <button
              onClick={() => setQuickFireModalOpen(true)}
              className="anime-btn-sm px-2.5 sm:px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              title="Statutory Quick-Fire: Practice rapid-fire recall of CrPC and IPC sections with snappy 2D card reveals"
            >
              <Zap className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
              <span className="hidden md:inline">Quick-Fire Recall</span>
              <span className="md:hidden">Quick-Fire</span>
            </button>

            {/* Top 1% Statutory Matrix Modal CTA */}
            <button
              onClick={() => setWhisModalOpen(true)}
              className="anime-btn-sm px-2.5 sm:px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden lg:inline">Statutory Matrix</span>
              <span className="lg:hidden">Matrix</span>
            </button>

            {/* Admin DB Modal */}
            {isUserAdmin && (
              <button
                onClick={() => setSheetModalOpen(true)}
                className="anime-btn-sm px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-zinc-200" />
                <span className="hidden sm:inline">Candidate DB</span>
              </button>
            )}

            {/* Candidate Account / Admin Sign-In Trigger */}
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              title="Switch Candidate Profile or Open Admin 3-Point Login"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-900 border-2 border-black text-xs text-zinc-100 cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-zinc-300" />
              <span className="font-bold truncate max-w-[110px]">{currentUser.name}</span>
            </button>

            {/* 2D Web Audio Sound FX Toggle */}
            <button
              type="button"
              onClick={() => setSfxEnabled(animeSoundFX.toggle())}
              title={sfxEnabled ? 'Mute 2D Anime Sound FX (Clash / Thud / Chime)' : 'Enable 2D Anime Sound FX'}
              className={`anime-btn-sm p-2 rounded-lg cursor-pointer ${
                sfxEnabled
                  ? 'bg-zinc-900 hover:bg-zinc-800 text-[#FACC15]'
                  : 'bg-zinc-950 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Google Ecosystem Live Sync Settings Drawer Button */}
            <button
              onClick={() => setSyncDrawerOpen(true)}
              title="Settings & Google Sheets Apps Script Live Sync (Offline-First)"
              className="anime-btn-sm p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Account / Lock Portal */}
            <button
              onClick={handleLogout}
              title="Open Candidate Registration / Admin Login Gateway"
              className="anime-btn-sm p-2 rounded-lg bg-zinc-900 hover:bg-red-950 text-zinc-300 hover:text-red-200 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* v2.0 15-ACT SYLLABUS COVERAGE TRACKER (Compact Header Ribbon + Floating Pill Grid) */}
        <div className="relative z-10">
          <FifteenActCoverageTracker
            userEmail={currentUser.email}
            userArcScores={userArcScores}
          />
        </div>
      </header>

      {/* FOG OF WAR ALERT TOAST */}
      <AnimatePresence>
        {fogWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-lg w-[90%] p-3.5 rounded-2xl bg-red-950/90 border border-red-500/60 text-red-200 text-xs shadow-2xl backdrop-blur-md flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">{fogWarning}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. MAIN RPG CAMPAIGN CONTENT + STICKY PINNED STATUTORY ARSENAL SIDEBAR */}
      <main
        id="appix-campaign-workspace"
        className="flex-1 max-w-[1440px] mx-auto w-full px-4 sm:px-6 py-6 relative z-10"
      >
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_330px] gap-6 items-start">
          {/* Primary Campaign Feed */}
          <div className="space-y-6 min-w-0">
            {/* PHASE 5: PSYCHOLOGICAL STREAK PROTECTION (30 BATTLE / 11 BUFFER DAYS & 4-TIER RANK LADDER) */}
            <StreakProtectionBanner
              userEmail={currentUser.email}
              onJumpToDrill={() => {
                const el = document.getElementById('rpg-game-engine-anchor');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* INTERACTIVE 3D FOREGROUND STAGE */}
            <Interactive3DForegroundStage
              selectedChampion={selectedChampion}
              onRewardXP={(amt) => addBonusXP(currentUser.email, amt)}
              onNavigateToSection={(sectionId) => {
                const num = parseInt(sectionId.replace(/\D/g, ''), 10);
                if (!isNaN(num) && num >= 1 && num <= 8) {
                  setActiveArcIndex(num - 1);
                }
              }}
            />

            {/* WORLD QUEST MAP (FOG OF WAR PROTECTED) */}
            <CampaignQuestMap
              currentArcIndex={activeArcIndex}
              userArcScores={userArcScores}
              isAdminUser={isUserAdmin}
              onSelectLevel={(idx) => setActiveArcIndex(idx)}
              onLockedClick={handleLockedLevelClick}
            />

            {/* DAILY MISSION: RANDOM CRIMINAL LAW CONCEPT STUDY, 165m TIMER, VIVA EDGE & NOTEBOOK HOOK */}
            <DailyMissionCard
              userEmail={currentUser.email}
              xpState={xpState}
              onXPUpdated={(newState) => setXPState(newState)}
              onNavigateToLevel={(idx) => setActiveArcIndex(idx)}
              onOpenVivaDojo={(qId) => {
                setVivaInitialQuestionId(qId);
                setVivaDojoOpen(true);
              }}
            />

            {/* RECHARTS PROGRESS CHART: CRIMINAL LAW MODULE PROGRESSION & DOMAIN RADAR */}
            <ModuleProgressChart
              userArcScores={userArcScores}
              isAdminUser={isUserAdmin}
              currentArcIndex={activeArcIndex}
              totalXP={xpState.totalXP}
              onSelectLevel={(idx) => setActiveArcIndex(idx)}
            />

            {/* ACTIVE LEVEL MISSION (SCROLL -> AUDIO SENSEI -> 2D BOSS DUEL + RECHARTS PERFORMANCE TREND) */}
            <div id="rpg-game-engine-anchor">
              <RPGGameEngine
                currentUser={currentUser}
                currentArcIndex={activeArcIndex}
                onSelectLevel={(idx) => setActiveArcIndex(idx)}
                onOpenWhisMatrix={() => setWhisModalOpen(true)}
                onOpenQuickFire={() => setQuickFireModalOpen(true)}
                onOpenKnowledgeVault={() => setVaultModalOpen(true)}
                onOpenDeepFocus={() => setDeepFocusModalOpen(true)}
                onCombatActivityLogged={handleLogCombatActivity}
              />
            </div>
          </div>

          {/* Sticky Sidebar: My Pinned Statutory Arsenal */}
          <PinnedStatutoryArsenalWidget
            userEmail={currentUser.email}
            onOpenStatuteMatrix={() => setWhisModalOpen(true)}
          />
        </div>
      </main>

      {/* 4. FOOTER */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/80 px-4 py-6 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto space-y-2">
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-400 font-mono-code">
            <span>UPSC Advt. 11/2026 Delhi APP Coaching</span>
            <span>&bull;</span>
            <span>Pay Level 10 Gazetted Cadre</span>
            <span>&bull;</span>
            <span>Zero-Cost Initiative by Akash Sync Agent</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-relaxed font-mono-code max-w-3xl mx-auto">
            LEGAL &amp; TRADEMARK DECLARATION: All champion archetypes, technique names, lore, and visual sprites within the Akash Sync Agent platform are 100% original, transformative educational parodies and pedagogical heuristics created independently under Section 52 of the Indian Copyright Act, 1957. Zero commercial affiliation, sponsorship, or licensing exists with any Japanese media franchise, publishing house, or animation studio.
          </p>
        </div>
      </footer>

      {/* MODALS */}
      <AnimatePresence>
        {sanctuaryModalOpen && (
          <ChampionSanctuaryModal
            selectedChampion={selectedChampion}
            onSelectChampion={handleSwitchChampion}
            userArcScores={userArcScores}
            onClose={() => setSanctuaryModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {crusaderModalOpen && (
          <ConsistentCrusaderModal
            isOpen={crusaderModalOpen}
            onClose={() => setCrusaderModalOpen(false)}
            streakData={streakData}
            onStartQuickFire={() => setQuickFireModalOpen(true)}
            onStartCombatArena={() => {}}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quickFireModalOpen && (
          <StatutoryQuickFireModal
            isOpen={quickFireModalOpen}
            onClose={() => setQuickFireModalOpen(false)}
            onCombatActivityLogged={handleLogCombatActivity}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {whisModalOpen && (
          <WhisMatrixModal
            onClose={() => setWhisModalOpen(false)}
            userEmail={currentUser.email}
          />
        )}
      </AnimatePresence>

      {/* OPTIONAL CANDIDATE REGISTRATION / ADMIN 3-POINT LOGIN GATEWAY MODAL */}
      <AnimatePresence>
        {authModalOpen && (
          <FullScreenLockGateway
            onUnlock={handleUnlockGateway}
            onClose={() => setAuthModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sheetModalOpen && isUserAdmin && (
          <SheetTrackerModal onClose={() => setSheetModalOpen(false)} />
        )}
      </AnimatePresence>

      {/* KNOWLEDGE VAULT MODAL (Static PDFs, Precedents, Briefs) */}
      <AnimatePresence>
        {vaultModalOpen && (
          <KnowledgeVaultModal
            isOpen={vaultModalOpen}
            onClose={() => setVaultModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* RED TRAP ERROR VAULT MODAL (T-3 Mandatory Retest Queue) */}
      <AnimatePresence>
        {redTrapModalOpen && (
          <RedTrapVaultModal
            isOpen={redTrapModalOpen}
            onClose={() => setRedTrapModalOpen(false)}
            userEmail={currentUser.email}
          />
        )}
      </AnimatePresence>

      {/* PROSECUTOR VIVA DOJO MODAL (25% Merit Interview — 12 Core Board Qs) */}
      <AnimatePresence>
        {vivaDojoOpen && (
          <VivaDojoModal
            isOpen={vivaDojoOpen}
            onClose={() => setVivaDojoOpen(false)}
            userEmail={currentUser.email}
            initialQuestionId={vivaInitialQuestionId}
          />
        )}
      </AnimatePresence>

      {/* GOOGLE ECOSYSTEM LIVE SYNC & SETTINGS DRAWER (Offline-First) */}
      <AnimatePresence>
        {syncDrawerOpen && (
          <GoogleSyncDrawerModal
            isOpen={syncDrawerOpen}
            onClose={() => setSyncDrawerOpen(false)}
            userEmail={currentUser.email}
          />
        )}
      </AnimatePresence>

      {/* POMODORO DEEP FOCUS TIMER MODAL */}
      <AnimatePresence>
        {deepFocusModalOpen && (
          <DeepFocusTimerModal
            isOpen={deepFocusModalOpen}
            onClose={() => setDeepFocusModalOpen(false)}
            userEmail={currentUser.email}
            onXPUpdated={(newState) => setXPState(newState)}
            onTimerTick={(secs, running) => {
              setFocusTickerSeconds(secs);
              setFocusTickerRunning(running);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
