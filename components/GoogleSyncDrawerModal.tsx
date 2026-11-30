/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  RefreshCw,
  Cloud,
  CloudOff,
  CheckCircle2,
  Save,
  Settings,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { GoogleSyncSettings } from '../types';
import {
  getGoogleSyncSettings,
  saveGoogleSyncSettings,
  syncMissionAndMCQs,
  getCachedSyncedMission,
} from '../services/googleSyncService';
import { getProsecutorRankForUser } from '../services/battleExecutionStorage';

interface GoogleSyncDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
}

export const GoogleSyncDrawerModal: React.FC<GoogleSyncDrawerModalProps> = ({
  isOpen,
  onClose,
  userEmail,
}) => {
  const [settings, setSettings] = useState<GoogleSyncSettings>(() =>
    getGoogleSyncSettings(userEmail)
  );
  const [selectedDay, setSelectedDay] = useState<number>(() =>
    getProsecutorRankForUser(userEmail).currentBattleDay
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [cachedInfo, setCachedInfo] = useState(() => getCachedSyncedMission(userEmail));

  useEffect(() => {
    if (isOpen) {
      setSettings(getGoogleSyncSettings(userEmail));
      setCachedInfo(getCachedSyncedMission(userEmail));
      setSelectedDay(getProsecutorRankForUser(userEmail).currentBattleDay);
    }
  }, [isOpen, userEmail]);

  if (!isOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = saveGoogleSyncSettings(userEmail, {
      webAppUrl: settings.webAppUrl.trim(),
      apiKey: settings.apiKey.trim(),
      autoSyncTraps: settings.autoSyncTraps,
      autoSyncDayComplete: settings.autoSyncDayComplete,
    });
    setSettings(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSyncMission = async () => {
    setIsSyncing(true);
    // Persist latest URL/key first before syncing
    saveGoogleSyncSettings(userEmail, {
      webAppUrl: settings.webAppUrl.trim(),
      apiKey: settings.apiKey.trim(),
      autoSyncTraps: settings.autoSyncTraps,
      autoSyncDayComplete: settings.autoSyncDayComplete,
    });
    const res = await syncMissionAndMCQs(userEmail, selectedDay);
    setSettings(res.settings);
    setCachedInfo(res.cache);
    setIsSyncing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="w-full max-w-md h-full bg-zinc-950 border-l border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white">Google Ecosystem Live Sync</h2>
              <p className="text-[11px] font-mono-code text-zinc-400">
                Optional Apps Script Sheet Sync &bull; Offline-First localStorage
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Status Card */}
          <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-mono-code">
              <span className="flex items-center gap-1.5 font-bold text-white">
                {settings.lastSyncStatus === 'synced' ? (
                  <Cloud className="w-4 h-4 text-emerald-400" />
                ) : (
                  <CloudOff className="w-4 h-4 text-[#FACC15]" />
                )}
                <span>
                  {settings.lastSyncStatus === 'synced'
                    ? 'Google Sheets Connected'
                    : 'Offline-First Seed Mode'}
                </span>
              </span>
              {settings.lastSyncedAt && (
                <span className="text-[10px] text-zinc-500">
                  {new Date(settings.lastSyncedAt).toLocaleTimeString()}
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed font-mono-code">
              {settings.lastSyncMessage || 'Local offline storage active. Falls back silently to bundled seed JSON whenever offline.'}
            </p>
          </div>

          {/* Apps Script Endpoint Configuration Form */}
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-200 font-mono-code block">
                Apps Script Web App URL
              </label>
              <input
                type="url"
                value={settings.webAppUrl}
                onChange={e => setSettings(s => ({ ...s, webAppUrl: e.target.value }))}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-red-500 focus:outline-none text-xs text-white font-mono-code placeholder:text-zinc-600"
              />
              <p className="text-[10px] text-zinc-500 font-mono-code">
                Supports GET ?action=mission&amp;day=X and POST action: &apos;log_trap&apos; / &apos;complete_day&apos;.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-200 font-mono-code block">
                API Key
              </label>
              <input
                type="password"
                value={settings.apiKey}
                onChange={e => setSettings(s => ({ ...s, apiKey: e.target.value }))}
                placeholder="Optional Apps Script shared secret token"
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-red-500 focus:outline-none text-xs text-white font-mono-code placeholder:text-zinc-600"
              />
            </div>

            {/* Auto-POST Toggles */}
            <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2.5">
              <div className="text-[11px] font-bold font-mono-code text-zinc-300 uppercase">
                Optional Background Sheet Push (POST)
              </div>

              <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoSyncTraps}
                  onChange={e => setSettings(s => ({ ...s, autoSyncTraps: e.target.checked }))}
                  className="mt-0.5 accent-red-600"
                />
                <span>
                  POST <code className="text-[#EF4444]">action: &apos;log_trap&apos;</code> whenever a wrong MCQ or Lucky Guess enters the Red Trap Vault
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoSyncDayComplete}
                  onChange={e => setSettings(s => ({ ...s, autoSyncDayComplete: e.target.checked }))}
                  className="mt-0.5 accent-red-600"
                />
                <span>
                  POST <code className="text-emerald-400">action: &apos;complete_day&apos;</code> when a Full Battle Day (+100 XP) is completed
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {savedNotice ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Sync Settings Saved to localStorage</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-zinc-300" />
                  <span>Save Sync Configuration</span>
                </>
              )}
            </button>
          </form>

          {/* On-Demand Mission & MCQ Sync */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-red-950/20 to-zinc-900 border border-red-500/30 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Database className="w-4 h-4 text-red-400" />
                <span>Pull Daily Mission &amp; MCQs</span>
              </span>
              <select
                value={selectedDay}
                onChange={e => setSelectedDay(Number(e.target.value))}
                className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-700 text-xs font-mono-code text-white cursor-pointer"
              >
                {Array.from({ length: 30 }, (_, i) => 30 - i).map(d => (
                  <option key={d} value={d}>
                    Day T-{d}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={isSyncing}
              onClick={handleSyncMission}
              className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-red-950/40 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? `Syncing Day T-${selectedDay}...` : 'Sync Mission & MCQs'}</span>
            </button>

            {cachedInfo && (
              <div className="p-2.5 rounded-xl bg-zinc-950/90 border border-zinc-800 text-[11px] font-mono-code space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Cached Battle Day:</span>
                  <span className="text-white font-bold">
                    T-{cachedInfo.day} ({cachedInfo.source === 'remote_sheet' ? 'Live Sheet' : 'Bundled Seed'})
                  </span>
                </div>
                {cachedInfo.mission && (
                  <div className="text-zinc-300 truncate">{cachedInfo.mission.title}</div>
                )}
                <div className="text-zinc-500">{cachedInfo.mcqs.length} MCQ items cached locally</div>
              </div>
            )}
          </div>

          {/* Offline Safety Guarantee */}
          <div className="p-3 rounded-xl bg-zinc-900/50 border border-zinc-800/80 text-[11px] text-zinc-400 flex items-start gap-2 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              All progress, Red Traps, XP, and 30-day curriculum data stay stored in <code className="text-zinc-200">localStorage</code> first. Sync never blocks offline study.
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default GoogleSyncDrawerModal;
