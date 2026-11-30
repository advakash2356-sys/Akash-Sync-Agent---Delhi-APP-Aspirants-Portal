/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * My Pinned Statutory Arsenal Sidebar Widget
 * Surfaces user-starred BNS/BNSS/BSA/Special Act provisions from the Statute Matrix
 * for immediate active recall in the sidebar.
 */

import React, { useState, useEffect } from 'react';
import {
  Star,
  Scale,
  AlertTriangle,
  Copy,
  Check,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
} from 'lucide-react';
import { WhisMatrixItem } from '../types';
import {
  getPinnedStatuteItems,
  togglePinnedStatute,
  PINNED_STATUTES_UPDATED_EVENT,
} from '../services/pinnedStatutesStorage';
import { animeSoundFX } from '../services/soundFX';

interface PinnedStatutoryArsenalWidgetProps {
  userEmail?: string;
  onOpenStatuteMatrix: () => void;
}

export const PinnedStatutoryArsenalWidget: React.FC<PinnedStatutoryArsenalWidgetProps> = ({
  userEmail,
  onOpenStatuteMatrix,
}) => {
  const [pinnedItems, setPinnedItems] = useState<WhisMatrixItem[]>(() =>
    getPinnedStatuteItems(userEmail)
  );
  const [revealedTrapIds, setRevealedTrapIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setPinnedItems(getPinnedStatuteItems(userEmail));
    const syncPins = () => {
      setPinnedItems(getPinnedStatuteItems(userEmail));
    };
    window.addEventListener(PINNED_STATUTES_UPDATED_EVENT, syncPins);
    return () => window.removeEventListener(PINNED_STATUTES_UPDATED_EVENT, syncPins);
  }, [userEmail]);

  const handleUnpin = (id: string) => {
    togglePinnedStatute(userEmail, id);
    animeSoundFX.playPinToggle(false);
    setPinnedItems(getPinnedStatuteItems(userEmail));
  };

  const handleCopy = (item: WhisMatrixItem) => {
    const text = `${item.section} (${item.keyMetric}): ${item.operativeRule} | Trap: ${item.prosecutionTrap}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <aside className="anime-card-phase rounded-2xl bg-[#0B0D14] p-4 space-y-3.5 xl:sticky xl:top-24">
      {/* Widget Header */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b-2 border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#FACC15]/15 border-2 border-black shadow-[2px_2px_0px_#000000] flex items-center justify-center text-[#FACC15] shrink-0">
            <Star className="w-4 h-4 fill-[#FACC15]" />
          </div>
          <div>
            <h3 className="text-sm font-black font-serif-legal text-white leading-tight">
              My Pinned Statutory Arsenal
            </h3>
            <p className="text-[10px] font-mono-code text-zinc-400 mt-0.5">
              {pinnedItems.length} starred BNS/BNSS provisions for rapid recall
            </p>
          </div>
        </div>
      </div>

      {/* Pinned Cards List */}
      {pinnedItems.length === 0 ? (
        <div className="p-4 rounded-xl bg-zinc-900/70 border border-dashed border-zinc-700 text-center space-y-2.5">
          <Scale className="w-5 h-5 text-zinc-500 mx-auto" />
          <p className="text-xs text-zinc-400 leading-relaxed">
            No provisions pinned yet. Star high-trap BNS/BNSS rules in the Statute Matrix for 1-glance recall.
          </p>
          <button
            type="button"
            onClick={onOpenStatuteMatrix}
            className="anime-btn-sm px-3 py-1.5 rounded-lg bg-[#FACC15] text-black text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Pin from Statute Matrix</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-0.5">
          {pinnedItems.map((item) => {
            const trapRevealed = Boolean(revealedTrapIds[item.id]);
            return (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-zinc-950 border-2 border-black shadow-[3px_3px_0px_#000000] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15] font-mono-code text-[10px] font-black">
                      {item.section}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/35 text-sky-300 font-mono-code text-[10px] font-bold">
                      {item.keyMetric}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                      title="Copy provision rule"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUnpin(item.id)}
                      className="p-1 rounded bg-zinc-900 hover:bg-red-950 border border-zinc-800 text-[#FACC15] hover:text-red-300 cursor-pointer"
                      title="Remove from Pinned Arsenal"
                    >
                      <Star className="w-3 h-3 fill-current" />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-200 leading-relaxed font-medium">
                  {item.operativeRule}
                </p>

                {/* Active-Recall Trap Reveal Toggle */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedTrapIds((prev) => ({
                        ...prev,
                        [item.id]: !prev[item.id],
                      }))
                    }
                    className="text-[10px] font-mono-code font-bold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                  >
                    {trapRevealed ? (
                      <>
                        <EyeOff className="w-3 h-3" />
                        <span>Hide Examiner Trap</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" />
                        <span>Test Recall: Reveal Examiner Trap</span>
                      </>
                    )}
                  </button>

                  {trapRevealed && (
                    <div className="mt-1.5 p-2 rounded-lg bg-red-950/40 border border-red-500/30 text-[10.5px] text-red-200 leading-relaxed flex items-start gap-1.5">
                      <AlertTriangle className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />
                      <span>{item.prosecutionTrap}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer CTA to Open Statute Matrix */}
      <button
        type="button"
        onClick={onOpenStatuteMatrix}
        className="anime-btn-sm w-full py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-[#FACC15] text-xs font-black font-mono-code flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Open Statute Matrix (+ Quick Pin)</span>
      </button>
    </aside>
  );
};

export default PinnedStatutoryArsenalWidget;
