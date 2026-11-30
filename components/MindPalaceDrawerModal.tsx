/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Compass,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Sparkles,
  AlertTriangle,
  Mic,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Zap,
  MapPin,
} from 'lucide-react';
import { FifteenActCoverageState, MindPalaceRoomData } from '../types';
import { PROSECUTOR_COURTYARD_ROOMS } from '../services/mindPalaceData';
import {
  COVERAGE_UPDATED_EVENT,
  getCoverageState,
  lockMindPalaceRoom,
} from '../services/coverageStorage';
import { UserXPState } from '../services/dailyMissionStorage';
import { voiceStudio } from '../services/voiceStudio';
import {
  getMindPalaceNotes,
  MindPalaceNotesMap,
  saveMindPalaceNote,
} from '../services/voiceNotesStorage';
import { VoiceDictationPad, VoiceSpeakButton } from './VoiceStudioControls';

interface MindPalaceDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  activeMissionRoomNumber: number;
  onXPUpdated?: (newState: UserXPState) => void;
}

export const MindPalaceDrawerModal: React.FC<MindPalaceDrawerModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  activeMissionRoomNumber,
  onXPUpdated,
}) => {
  const [selectedRoomNumber, setSelectedRoomNumber] = useState<number>(activeMissionRoomNumber);
  const [recallMode, setRecallMode] = useState<boolean>(false);
  const [revealedInRecall, setRevealedInRecall] = useState<boolean>(false);
  const [coverageState, setCoverageState] = useState<FifteenActCoverageState>(() =>
    getCoverageState(userEmail)
  );
  const [xpBanner, setXpBanner] = useState<string | null>(null);
  const [chamberNotes, setChamberNotes] = useState<MindPalaceNotesMap>(() =>
    getMindPalaceNotes(userEmail)
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedRoomNumber(activeMissionRoomNumber);
      setCoverageState(getCoverageState(userEmail));
      setChamberNotes(getMindPalaceNotes(userEmail));
      setRecallMode(false);
      setRevealedInRecall(false);
    } else {
      voiceStudio.stopSpeaking();
      voiceStudio.cancelListening();
    }
    return () => {
      voiceStudio.stopSpeaking();
      voiceStudio.cancelListening();
    };
  }, [isOpen, activeMissionRoomNumber, userEmail]);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<FifteenActCoverageState>;
      if (custom.detail) setCoverageState(custom.detail);
    };
    window.addEventListener(COVERAGE_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(COVERAGE_UPDATED_EVENT, handleSync);
  }, []);

  if (!isOpen) return null;

  const activeRoom: MindPalaceRoomData =
    PROSECUTOR_COURTYARD_ROOMS.find(r => r.roomNumber === selectedRoomNumber) ||
    PROSECUTOR_COURTYARD_ROOMS[0];

  const lockedRooms = coverageState.lockedMindPalaceRooms || [];
  const isCurrentRoomLocked = lockedRooms.includes(activeRoom.roomNumber);
  const isDetailsHidden = recallMode && !revealedInRecall;

  const handleSelectRoom = (num: number) => {
    voiceStudio.stopSpeaking();
    voiceStudio.cancelListening();
    setSelectedRoomNumber(num);
    setRevealedInRecall(false);
  };

  const activeChamberNote = chamberNotes[activeRoom.roomNumber]?.noteText ?? '';
  const handleSaveChamberNote = (nextText: string) => {
    const updated = saveMindPalaceNote(userEmail, activeRoom.roomNumber, nextText);
    setChamberNotes(updated);
  };

  const chamberAudioBriefing = `${activeRoom.title}. Sensory memory scene: ${activeRoom.sensoryScene}. Three Yellow Rules: ${activeRoom.yellowRules
    .map((r, i) => `Rule ${i + 1}: ${r}`)
    .join('. ')}. Two Red Traps: ${activeRoom.redTraps
    .map((t, i) => `Trap ${i + 1}: ${t}`)
    .join('. ')}. Viva Voce Question: ${activeRoom.vivaPoint.question}. Key point: ${activeRoom.vivaPoint.keyPoint}.`;

  const handleToggleRecallCheck = () => {
    if (!recallMode) {
      setRecallMode(true);
      setRevealedInRecall(false);
    } else {
      setRecallMode(false);
      setRevealedInRecall(false);
    }
  };

  const handleRevealAndCheck = () => {
    setRevealedInRecall(true);
  };

  const handleLockRoom = () => {
    const res = lockMindPalaceRoom(userEmail, activeRoom.roomNumber, 25);
    setCoverageState(res.state);
    if (res.updatedXPState && onXPUpdated) {
      onXPUpdated(res.updatedXPState);
    }
    if (res.newlyLocked) {
      setXpBanner(`Room ${activeRoom.roomNumber} Locked in Memory! +${res.xpAwarded} XP Credited.`);
    } else {
      setXpBanner(`Room ${activeRoom.roomNumber} Recall Reinforced (Already Locked).`);
    }
    setTimeout(() => setXpBanner(null), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Slide-Over Mind Palace Drawer (10 Training Chambers — 2D Cel-Shaded) */}
      <motion.div
        initial={{ x: '100%', opacity: 0.7 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0.7 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="w-full max-w-4xl h-full bg-[#07090E] border-l-4 border-l-black shadow-[-6px_0px_0px_#000] flex flex-col overflow-hidden"
      >
        {/* Top Drawer Header */}
        <div className="px-5 py-4 bg-[#0B0F1A] border-b-2 border-black flex items-center justify-between gap-3 shrink-0 scouter-scanline-bar">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FACC15] border-2 border-black shadow-[3px_3px_0px_#000] flex items-center justify-center">
              <Compass className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono-code font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#EF4444] border-2 border-black shadow-[2px_2px_0px_#000] text-white">
                  10 TRAINING CHAMBERS
                </span>
                <span className="text-[10px] font-mono-code font-black px-2 py-0.5 rounded bg-[#FACC15] border-2 border-black shadow-[2px_2px_0px_#000] text-black">
                  {lockedRooms.length}/10 CHAMBERS LOCKED
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold font-serif-legal text-white mt-0.5">
                Prosecutor&apos;s Courtyard &mdash; 2D Mind Palace Walk
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-900 hover:bg-[#EF4444] text-zinc-200 hover:text-white cursor-pointer anime-btn-sm"
            title="Close Mind Palace Drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sequential 10-Room Corridor Strip */}
        <div className="px-5 py-3 bg-[#090C13] border-b border-zinc-800/90 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono-code uppercase tracking-wider text-zinc-400">
              Sequential Courtyard Route (Room 1 &rarr; Room 10)
            </span>
            <span className="text-[10px] font-mono-code text-[#FACC15]">
              Today&apos;s Active Room: Room {activeMissionRoomNumber}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PROSECUTOR_COURTYARD_ROOMS.map(room => {
              const isSelected = room.roomNumber === activeRoom.roomNumber;
              const isTodayActive = room.roomNumber === activeMissionRoomNumber;
              const isLocked = lockedRooms.includes(room.roomNumber);

              return (
                <button
                  key={room.roomNumber}
                  onClick={() => handleSelectRoom(room.roomNumber)}
                  className={`relative px-2.5 py-2 rounded-xl text-left cursor-pointer anime-btn-sm ${
                    isSelected
                      ? 'bg-zinc-800 text-white border-l-4 border-l-[#FACC15] ring-2 ring-[#FACC15]'
                      : isTodayActive
                      ? 'bg-[#171308] text-white border-l-4 border-l-[#FACC15]'
                      : isLocked
                      ? 'bg-zinc-900 text-zinc-100 border-l-4 border-l-[#22C55E]'
                      : 'bg-zinc-950 text-zinc-300 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono-code font-black text-white">
                      CH-{room.roomNumber}
                    </span>
                    {/* YELLOW & RED Ki-Pins */}
                    <div className="flex items-center gap-1">
                      <span
                        className="w-2 h-2 rounded-full bg-[#FACC15] border border-black"
                        title="3 Yellow Rules anchored"
                      />
                      <span
                        className="w-2 h-2 rounded-full bg-[#EF4444] border border-black"
                        title="2 Red Traps anchored"
                      />
                      {isLocked ? (
                        <CheckCircle2 className="w-3 h-3 text-[#22C55E]" />
                      ) : (
                        <Lock className="w-2.5 h-2.5 text-zinc-500" />
                      )}
                    </div>
                  </div>
                  <div className="text-[10px] font-bold truncate mt-0.5">
                    {room.shortName}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Active Room Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* XP Reward Confirmation Banner */}
          <AnimatePresence>
            {xpBanner && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="p-3 rounded-2xl bg-zinc-900 border border-[#FACC15]/60 text-white text-xs font-mono-code font-bold flex items-center justify-between shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" />
                  <span>{xpBanner}</span>
                </div>
                <span className="text-[10px] text-[#FACC15]">MEMORY LOCKED</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Room Banner + Snappy 2D 3-2-1 Recall Toggle */}
          <div className="rounded-xl bg-[#0E1320] p-4 space-y-3 anime-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  {activeRoom.roomNumber === activeMissionRoomNumber && (
                    <span className="px-2 py-0.5 rounded bg-[#FACC15] border-2 border-black shadow-[2px_2px_0px_#000] text-black text-[10px] font-mono-code font-black uppercase">
                      Active Training Chamber
                    </span>
                  )}
                  {isCurrentRoomLocked && (
                    <span className="px-2 py-0.5 rounded bg-[#22C55E] border-2 border-black shadow-[2px_2px_0px_#000] text-black text-[10px] font-mono-code font-black uppercase flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-black" />
                      <span>Chamber Locked</span>
                    </span>
                  )}
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold font-serif-legal text-white">
                  {activeRoom.title}
                </h3>
                <div className="text-xs text-zinc-300 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#EF4444] shrink-0" />
                  <span>{activeRoom.courtyardLocation}</span>
                </div>
              </div>

              {/* Listen to Chamber + Snappy 2D 3-2-1 Recall Check Toggle */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <VoiceSpeakButton
                  clipId={`palace-room-${activeRoom.roomNumber}`}
                  text={chamberAudioBriefing}
                  label="Listen Chamber"
                  activeLabel="Stop"
                  variant="anime"
                  size="sm"
                />
                <button
                  onClick={handleToggleRecallCheck}
                  className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-2 rounded-xl text-xs font-mono-code font-black flex items-center gap-2 cursor-pointer shrink-0 anime-btn-sm ${
                    recallMode
                      ? 'bg-[#FACC15] text-black'
                      : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                  }`}
                >
                  {recallMode ? (
                    <EyeOff className="w-4 h-4 text-black" />
                  ) : (
                    <Eye className="w-4 h-4 text-[#FACC15]" />
                  )}
                  <span>3-2-1 Recall: {recallMode ? 'ACTIVE' : 'OFF'}</span>
                </button>
              </div>
            </div>

            {/* Acts Covered Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeRoom.actsCovered.map((act, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[10px] font-mono-code text-zinc-300"
                >
                  {act}
                </span>
              ))}
            </div>

            {/* Vivid Sensory Scene (Always visible as the spatial memory anchor!) */}
            <div className="rounded-xl bg-[#07090E] border border-red-500/30 p-3.5 space-y-1.5">
              <div className="text-[10px] font-mono-code font-extrabold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-red-400" />
                <span>Vivid Sensory Scene (Spatial Anchor)</span>
              </div>
              <p className="text-xs sm:text-[13px] text-zinc-200 leading-relaxed italic">
                &ldquo;{activeRoom.sensoryScene}&rdquo;
              </p>
            </div>
          </div>

          {/* 3-2-1 RECALL CHECK STAGE */}
          {isDetailsHidden ? (
            <div className="rounded-2xl border-2 border-dashed border-[#FACC15]/50 bg-zinc-950/90 p-6 text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15] text-xs font-mono-code font-bold">
                <EyeOff className="w-3.5 h-3.5" />
                <span>3-2-1 ACTIVE RECALL MODE ENGAGED</span>
              </div>

              <div className="max-w-lg mx-auto space-y-2">
                <h4 className="text-base font-bold text-white font-serif-legal">
                  Close Your Eyes &amp; Walk {activeRoom.shortName}
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Using the sensory scene above, mentally retrieve all six anchors before revealing:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl mx-auto text-left">
                <div className="p-3 rounded-xl bg-[#FACC15]/[0.07] border border-[#FACC15]/40">
                  <div className="text-lg font-black font-mono-code text-[#FACC15]">3</div>
                  <div className="text-[11px] font-bold text-white">Yellow Rules</div>
                  <div className="text-[10px] text-zinc-400">Core Rules &amp; Legacy Shifts</div>
                </div>
                <div className="p-3 rounded-xl bg-[#EF4444]/[0.09] border border-[#EF4444]/45">
                  <div className="text-lg font-black font-mono-code text-[#EF4444]">2</div>
                  <div className="text-[11px] font-bold text-white">Red Traps</div>
                  <div className="text-[10px] text-zinc-400">Provisos, Deadlines &amp; Bars</div>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-700">
                  <div className="text-lg font-black font-mono-code text-white">1</div>
                  <div className="text-[11px] font-bold text-white">Viva Voce Point</div>
                  <div className="text-[10px] text-zinc-400">Courtroom Prosecutorial Edge</div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleRevealAndCheck}
                  className="px-6 py-2.5 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-black font-black text-xs font-mono-code uppercase tracking-wider cursor-pointer inline-flex items-center gap-2 anime-btn"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Tap to Reveal 3-2-1 Anchors</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* 3 YELLOW RULES (#FACC15) */}
              <div className="rounded-xl anime-yellow-cue p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FACC15] border-2 border-black shadow-[2px_2px_0px_#000] text-black font-mono-code font-black text-[10px] uppercase tracking-wider">
                    <Sparkles className="w-3 h-3 text-black" />
                    <span>3 YELLOW RULES &bull; CORE RULE / LEGACY SHIFT</span>
                  </span>
                </div>
                <ol className="space-y-2 text-xs text-zinc-100">
                  {activeRoom.yellowRules.map((rule, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-zinc-950 border-2 border-black leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded bg-[#FACC15] border border-black text-black font-mono-code font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 2 RED TRAPS (#EF4444) */}
              <div className="rounded-xl anime-red-cue p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="anime-red-trap-tag px-2.5 py-0.5 rounded bg-[#EF4444] text-white font-mono-code font-black italic text-[10px] uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-3 h-3 text-white" />
                      <span>2 RED TRAPS &bull; STATUTORY TRAP / BAR</span>
                    </span>
                  </span>
                </div>
                <ol className="space-y-2 text-xs text-red-50">
                  {activeRoom.redTraps.map((trap, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-zinc-950 border-2 border-black leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded bg-[#EF4444] border border-black text-white font-mono-code font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{trap}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 1 VIVA VOCE POINT */}
              <div className="rounded-xl bg-[#0F1420] border-2 border-black border-l-4 border-l-white shadow-[4px_4px_0px_#000] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-white border-2 border-black shadow-[2px_2px_0px_#000] text-black font-mono-code font-black text-[10px] uppercase tracking-wider">
                    <Mic className="w-3 h-3 text-black" />
                    <span>1 VIVA VOCE EDGE &bull; PROSECUTORIAL SUBMISSION</span>
                  </span>
                  <VoiceSpeakButton
                    clipId={`palace-viva-${activeRoom.roomNumber}`}
                    text={`Viva Question: ${activeRoom.vivaPoint.question}. Key Answer Point: ${activeRoom.vivaPoint.keyPoint}`}
                    label="Play Viva Q&A"
                    activeLabel="Stop"
                    variant="anime"
                    size="sm"
                  />
                </div>
                <div className="text-xs font-bold text-white leading-relaxed">
                  Q: {activeRoom.vivaPoint.question}
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed bg-zinc-950 p-2.5 rounded-lg border-2 border-black">
                  <span className="text-[#FACC15] font-mono-code font-black uppercase mr-1.5">
                    Key Point:
                  </span>
                  {activeRoom.vivaPoint.keyPoint}
                </p>
              </div>
            </div>
          )}

          {/* Voice-to-Text Chamber Recall Notes Pad */}
          <VoiceDictationPad
            padId={`palace-note-${activeRoom.roomNumber}`}
            title={`Room ${activeRoom.roomNumber} Voice Recall Notes`}
            subtitle="Dictate your own bare-act mnemonics or courtroom recall hooks for this chamber (auto-saved)"
            placeholder="Tap 'Start Voice-to-Text' to speak your personal recall note for this room..."
            value={activeChamberNote}
            onChange={(next) => handleSaveChamberNote(next)}
            showStatuteScanner={true}
          />
        </div>

        {/* Sticky Drawer Footer: Prev/Next Room + Mark Room Locked (+25 XP) */}
        <div className="px-5 py-3.5 bg-[#0B0D14] border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSelectRoom(Math.max(1, activeRoom.roomNumber - 1))}
              disabled={activeRoom.roomNumber === 1}
              className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 disabled:opacity-35 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev Room</span>
            </button>
            <button
              onClick={() => handleSelectRoom(Math.min(10, activeRoom.roomNumber + 1))}
              disabled={activeRoom.roomNumber === 10}
              className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 disabled:opacity-35 flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next Room</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handleLockRoom}
            className={`px-5 py-2.5 rounded-xl font-black text-xs font-mono-code flex items-center gap-2 cursor-pointer anime-btn ${
              isCurrentRoomLocked
                ? 'bg-zinc-900 text-[#FACC15]'
                : 'bg-[#EF4444] hover:bg-red-500 text-white'
            }`}
          >
            {isCurrentRoomLocked ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#FACC15]" />
                <span>Chamber {activeRoom.roomNumber} Locked (+25 XP Claimed)</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-white" />
                <span>Mark Chamber {activeRoom.roomNumber} Locked (+25 XP)</span>
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default MindPalaceDrawerModal;
