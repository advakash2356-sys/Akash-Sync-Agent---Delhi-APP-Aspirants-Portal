/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Scale, 
  X, 
  Search, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Copy, 
  Check, 
  FileSpreadsheet, 
  Flame,
  Star
} from 'lucide-react';
import { WHIS_STATUTORY_NUMBER_MATRIX } from '../services/arcCurriculumData';
import { WhisMatrixItem } from '../types';
import {
  getPinnedStatuteIds,
  togglePinnedStatute,
  PINNED_STATUTES_UPDATED_EVENT,
} from '../services/pinnedStatutesStorage';
import { animeSoundFX } from '../services/soundFX';

interface WhisMatrixModalProps {
  onClose: () => void;
  userEmail?: string;
}

export const WhisMatrixModal: React.FC<WhisMatrixModalProps> = ({ onClose, userEmail }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => getPinnedStatuteIds(userEmail));

  useEffect(() => {
    setPinnedIds(getPinnedStatuteIds(userEmail));
    const syncPins = () => setPinnedIds(getPinnedStatuteIds(userEmail));
    window.addEventListener(PINNED_STATUTES_UPDATED_EVENT, syncPins);
    return () => window.removeEventListener(PINNED_STATUTES_UPDATED_EVENT, syncPins);
  }, [userEmail]);

  const categories = [
    'All',
    'Pinned',
    'Ages & Capacity',
    'Custody, Remand & Bail',
    'Trial & Procedure',
    'Corruption & Vigilance',
    'Economic & Special Laws'
  ];

  const filteredItems = WHIS_STATUTORY_NUMBER_MATRIX.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      (selectedCategory === 'Pinned' ? pinnedIds.includes(item.id) : item.category === selectedCategory);
    const matchesSearch = 
      item.section.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.statute.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.keyMetric.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.operativeRule.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.prosecutionTrap.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleTogglePin = (itemId: string) => {
    const res = togglePinnedStatute(userEmail, itemId);
    setPinnedIds(res.ids);
    animeSoundFX.playPinToggle(res.pinned);
  };

  const handleCopy = (item: WhisMatrixItem) => {
    const text = `${item.section} (${item.statute}) -> Key Metric: ${item.keyMetric} | Rule: ${item.operativeRule} | Trap: ${item.prosecutionTrap}`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-start md:items-center justify-center p-3 sm:p-5">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-5xl rounded-3xl border border-amber-500/40 bg-[#090D16] shadow-2xl text-white overflow-hidden flex flex-col max-h-[90vh] my-auto"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-gradient-to-r from-amber-950/30 via-slate-900 to-indigo-950/30 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Whis Mentorship Architecture &bull; Quick Pin Enabled ({pinnedIds.length} Starred)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif-legal text-white flex items-center gap-2">
              <span>Top 1% Statutory Number Matrix</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Star any BNS, BNSS, BSA, or Special Act provision to pin it directly into your sidebar &ldquo;My Pinned Statutory Arsenal&rdquo; for instant courtroom &amp; exam recall.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters Bar */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-950/40'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat === 'Pinned' && <Star className="w-3 h-3 fill-current" />}
                <span>{cat === 'Pinned' ? `Pinned (${pinnedIds.length})` : cat}</span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search section, days, rule..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Matrix Grid Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              {selectedCategory === 'Pinned'
                ? 'No provisions pinned yet. Switch to "All" and star your key BNS/BNSS provisions.'
                : 'No statutory matrix items match your search.'}
            </div>
          ) : (
            filteredItems.map((item) => {
              const isPinned = pinnedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group ${
                    isPinned
                      ? 'bg-amber-950/15 border-amber-500/50'
                      : 'bg-slate-900/80 border-slate-800/90 hover:border-amber-500/40'
                  }`}
                >
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold font-mono-code text-xs text-amber-300 px-2.5 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                        {item.section}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {item.statute}
                      </span>
                      <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                        {item.category}
                      </span>
                      {isPinned && (
                        <span className="text-[10px] font-mono-code font-bold px-2 py-0.5 rounded-full bg-[#FACC15]/20 text-[#FACC15] border border-[#FACC15]/40">
                          PINNED IN ARSENAL
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-200 font-medium leading-relaxed">
                      {item.operativeRule}
                    </p>

                    <div className="flex items-start gap-1.5 text-[11px] text-red-300/90 bg-red-950/30 border border-red-500/20 px-2.5 py-1 rounded-xl">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                      <span><strong className="text-red-300">Examiner Trap:</strong> {item.prosecutionTrap}</span>
                    </div>
                  </div>

                  {/* Right Badge: Key Metric, Quick Pin & Copy */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-slate-800 pt-2 sm:pt-0 sm:pl-4">
                    <div className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-amber-600/20 border border-amber-500/40 text-amber-300 font-black font-mono-code text-xs sm:text-sm tracking-wide text-center">
                      {item.keyMetric}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePin(item.id)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all ${
                          isPinned
                            ? 'bg-[#FACC15] border-amber-300 text-slate-950 shadow-sm'
                            : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-amber-300 hover:text-amber-200'
                        }`}
                        title={isPinned ? 'Remove from My Pinned Statutory Arsenal' : 'Quick Pin to My Pinned Statutory Arsenal'}
                      >
                        <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-slate-950' : ''}`} />
                        <span>{isPinned ? 'Pinned' : 'Quick Pin'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-[11px] flex items-center gap-1 cursor-pointer transition-all"
                        title="Copy statutory formula"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2 font-mono-code text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>16 Master Metrics &bull; {pinnedIds.length} Pinned in Sidebar Arsenal</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition-all"
          >
            Close Matrix
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default WhisMatrixModal;
