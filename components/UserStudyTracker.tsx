/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, 
  Circle, 
  BookOpen, 
  Sparkles, 
  Filter, 
  ExternalLink, 
  ArrowRight, 
  ListCheck, 
  TrendingUp,
  Clock,
  Award,
  ChevronRight,
  BookCheck,
  RotateCcw
} from 'lucide-react';
import { AuthUser, StudyChapter } from '../types';
import { DELHI_APP_CURRICULUM } from '../services/curriculumData';
import { getCompletedChapterIds, toggleChapterCompletion } from '../services/aspirantStorage';

interface UserStudyTrackerProps {
  user: AuthUser;
  onOpenWhisMatrix: () => void;
}

export const UserStudyTracker: React.FC<UserStudyTrackerProps> = ({ user, onOpenWhisMatrix }) => {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [filterMode, setFilterMode] = useState<'all' | 'done' | 'left'>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email) {
      setCompletedIds(getCompletedChapterIds(user.email));
    }
  }, [user]);

  const handleToggle = (chapterId: string) => {
    if (!user?.email) return;
    const updated = toggleChapterCompletion(user.email, chapterId);
    setCompletedIds(updated);
  };

  const totalChapters = DELHI_APP_CURRICULUM.length;
  const doneCount = completedIds.length;
  const leftCount = Math.max(0, totalChapters - doneCount);
  const progressPercent = Math.round((doneCount / totalChapters) * 100);

  const subjects = ['All', 'Bharatiya Nyaya Sanhita (BNS)', 'Bharatiya Nagarik Suraksha (BNSS)', 'Bharatiya Sakshya Adhiniyam (BSA)', 'Special Criminal Statutes'];

  const filteredChapters = DELHI_APP_CURRICULUM.filter((chapter) => {
    const isCompleted = completedIds.includes(chapter.id);
    
    // Status filter
    if (filterMode === 'done' && !isCompleted) return false;
    if (filterMode === 'left' && isCompleted) return false;

    // Subject filter
    if (subjectFilter !== 'All' && chapter.subject !== subjectFilter) return false;

    return true;
  });

  return (
    <div className="py-10 px-4 md:px-8 max-w-7xl mx-auto" id="study-tracker">
      {/* Student Profile & Progress Header */}
      <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-r from-slate-900 via-slate-950 to-indigo-950/40 p-6 md:p-8 shadow-2xl mb-8 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Active Student Study Space</span>
              </span>
              {user.candidateId && (
                <span className="text-xs font-mono-code text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-bold">
                  ID: {user.candidateId}
                </span>
              )}
            </div>

            <h2 className="text-2xl md:text-3xl font-bold font-serif-legal text-white">
              Hello, {user.name}
            </h2>
            <p className="text-xs md:text-sm text-slate-300 max-w-xl">
              Track your Delhi APP syllabus progress with clarity. Mark chapters as completed to see what is done and what is left to conquer.
            </p>
          </div>

          {/* Quick CTA to Statutory Matrix */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={onOpenWhisMatrix}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Statutory Number Matrix</span>
            </button>
          </div>
        </div>

        {/* Progress KPI Dashboard Bar */}
        <div className="mt-8 pt-6 border-t border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Total */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] font-mono-code text-slate-400 uppercase">Total Chapters</div>
            <div className="text-2xl font-bold font-mono-code text-white mt-1">{totalChapters}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Comprehensive APP Cadre</div>
          </div>

          {/* Done */}
          <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
            <div className="text-[11px] font-mono-code text-emerald-400 uppercase flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Completed (Done)</span>
            </div>
            <div className="text-2xl font-bold font-mono-code text-emerald-300 mt-1">{doneCount} Chapters</div>
            <div className="text-[10px] text-emerald-400/80 mt-0.5">Mastered & reviewed</div>
          </div>

          {/* Left */}
          <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30">
            <div className="text-[11px] font-mono-code text-amber-400 uppercase flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>What is Left</span>
            </div>
            <div className="text-2xl font-bold font-mono-code text-amber-300 mt-1">{leftCount} Chapters</div>
            <div className="text-[10px] text-amber-400/80 mt-0.5">Next study targets</div>
          </div>

          {/* Overall Percentage */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="text-[11px] font-mono-code text-slate-400 uppercase">Syllabus Covered</div>
            <div className="text-2xl font-bold font-mono-code text-indigo-300 mt-1">{progressPercent}%</div>
            {/* Progress bar */}
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-emerald-400 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Controls & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
        {/* Status Mode Tabs: All / Done / Left */}
        <div className="flex rounded-2xl bg-slate-900/90 p-1 border border-slate-800 shrink-0">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              filterMode === 'all'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Chapters ({totalChapters})
          </button>
          <button
            onClick={() => setFilterMode('done')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterMode === 'done'
                ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Done ({doneCount})</span>
          </button>
          <button
            onClick={() => setFilterMode('left')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              filterMode === 'left'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-amber-400'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>What is Left ({leftCount})</span>
          </button>
        </div>

        {/* Subject Filter Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-amber-400" />
            <span>Subject:</span>
          </span>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'All' ? 'All Subjects' : sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chapter Cards List */}
      <div className="space-y-3.5">
        {filteredChapters.map((chapter) => {
          const isDone = completedIds.includes(chapter.id);
          const isExpanded = expandedChapterId === chapter.id;

          return (
            <div
              key={chapter.id}
              className={`rounded-2xl border transition-all duration-200 p-5 ${
                isDone
                  ? 'bg-slate-950/70 border-emerald-500/30 hover:border-emerald-500/50'
                  : 'bg-slate-900/60 border-slate-800 hover:border-amber-500/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Left: Checkbox & Info */}
                <div className="flex items-start gap-4">
                  {/* Big Clickable Done Toggle */}
                  <button
                    onClick={() => handleToggle(chapter.id)}
                    title={isDone ? 'Mark as Not Done' : 'Mark as Done'}
                    className={`mt-1 w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      isDone
                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                        : 'border-2 border-slate-600 hover:border-amber-400 bg-slate-950 text-transparent'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                        {chapter.code}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {chapter.subject}
                      </span>
                      {chapter.importance === 'Critical' && (
                        <span className="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
                          Critical Cadre Topic
                        </span>
                      )}
                      {isDone && (
                        <span className="text-[10px] font-mono-code font-bold uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          Done ✓
                        </span>
                      )}
                    </div>

                    <h3 className={`text-base font-bold transition-colors ${
                      isDone ? 'text-emerald-200 line-through decoration-emerald-500/50' : 'text-white'
                    }`}>
                      {chapter.title}
                    </h3>

                    <div className="text-xs font-mono-code text-amber-300">
                      {chapter.keySections}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed pt-1">
                      {chapter.description}
                    </p>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800">
                  <button
                    onClick={() => handleToggle(chapter.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      isDone
                        ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/30'
                    }`}
                  >
                    {isDone ? 'Completed ✓' : 'Mark as Done'}
                  </button>

                  <button
                    onClick={() => setExpandedChapterId(isExpanded ? null : chapter.id)}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <span>{isExpanded ? 'Hide Notes' : 'Study Notes & Prompt'}</span>
                    <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Collapsible Study Note & Notebook Prompt */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-slate-800 bg-slate-950/60 rounded-xl p-4 text-xs space-y-2">
                  <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                    <BookCheck className="w-3.5 h-3.5" />
                    <span>Whis Mentorship Study Directive:</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed font-mono-code text-[11px] bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    "{chapter.notebookNote}"
                  </p>
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={onOpenWhisMatrix}
                      className="text-xs text-amber-400 hover:text-amber-300 underline font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>View in Statutory Matrix</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredChapters.length === 0 && (
          <div className="text-center py-12 rounded-2xl border border-slate-800 bg-slate-950/40 text-slate-400 text-xs space-y-2">
            <div>No chapters found matching this filter.</div>
            {filterMode === 'done' && (
              <p>You haven't marked any chapters as done in this view yet. Start checking off topics above!</p>
            )}
            {filterMode === 'left' && (
              <p className="text-emerald-400 font-bold">Congratulations! All chapters in this category are marked as completed.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserStudyTracker;
