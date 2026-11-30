/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, AlertTriangle, ArrowRightLeft } from 'lucide-react';

interface RedYellowConditioningCuesProps {
  yellowRule: string;
  redTrap: string;
  legacyBridge?: string;
  compact?: boolean;
}

/**
 * 2D Cel-Shaded Anime High-Contrast Memory Signaling Blocks:
 * - YELLOW (#FACC15): Super Saiyan Core Rule / Legacy-to-New Bridge (ink-bordered + golden edge)
 * - RED (#EF4444): Enemy Trap / Sanction Bar / -0.833 Damage (slanted RED TRAP tag + 4px left accent bar)
 */
export const RedYellowConditioningCues: React.FC<RedYellowConditioningCuesProps> = ({
  yellowRule,
  redTrap,
  legacyBridge,
  compact = false,
}) => {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 ${compact ? 'gap-2.5' : 'gap-3.5'}`}>
      {/* YELLOW CUE (#FACC15): SUPER SAIYAN CORE RULE / LEGACY-TO-NEW BRIDGE */}
      <div
        className={`rounded-xl anime-yellow-cue ${
          compact ? 'p-3 space-y-1.5' : 'p-3.5 space-y-2'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FACC15] border-2 border-black shadow-[2px_2px_0px_#000] text-black font-mono-code font-black text-[10px] uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-black shrink-0" />
            <span>YELLOW RULE &bull; CORE RULE / LEGACY SHIFT</span>
          </span>
          {legacyBridge && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-950 border-2 border-black text-[#FDE047] font-mono-code text-[10px] font-bold">
              <ArrowRightLeft className="w-2.5 h-2.5 text-[#FACC15] shrink-0" />
              <span>{legacyBridge}</span>
            </span>
          )}
        </div>
        <p className={`${compact ? 'text-[11px]' : 'text-xs sm:text-[13px]'} text-zinc-100 leading-relaxed font-medium`}>
          {yellowRule}
        </p>
      </div>

      {/* RED CUE (#EF4444): ENEMY TRAP / SANCTION BAR / -0.833 DAMAGE */}
      <div
        className={`rounded-xl anime-red-cue ${
          compact ? 'p-3 space-y-1.5' : 'p-3.5 space-y-2'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="anime-red-trap-tag px-2.5 py-0.5 rounded bg-[#EF4444] text-white font-mono-code font-black italic text-[10px] uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3 text-white shrink-0" />
              <span>RED TRAP &bull; STATUTORY BAR</span>
            </span>
          </span>
          <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#FCA5A5] font-bold">
            PROVISO &bull; BAR &bull; -0.833
          </span>
        </div>
        <p className={`${compact ? 'text-[11px]' : 'text-xs sm:text-[13px]'} text-red-50 leading-relaxed font-medium`}>
          {redTrap}
        </p>
      </div>
    </div>
  );
};

/**
 * Derives high-contrast Yellow (Core Rule / Legacy Shift) and Red (Statutory Trap / Bar)
 * cues from existing DrillQuestion explanations and statutory references cleanly.
 */
export const deriveConditioningCues = (
  explanation: string,
  statutoryReference: string
): { yellowRule: string; redTrap: string; legacyBridge: string } => {
  const ref = statutoryReference || 'Statutory Authority';

  let legacyBridge = ref;
  if (/BNS\b/i.test(ref) && !/IPC/i.test(ref)) {
    legacyBridge = `IPC → ${ref}`;
  } else if (/BNSS\b/i.test(ref) && !/CrPC/i.test(ref)) {
    legacyBridge = `CrPC → ${ref}`;
  } else if (/BSA\b/i.test(ref) && !/IEA|Evidence/i.test(ref)) {
    legacyBridge = `IEA → ${ref}`;
  }

  const sentences = explanation
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(Boolean);

  const trapKeywords =
    /\b(proviso|except|exception|bar|barred|cannot|never|not|unless|deadline|days?|months?|years?|sanction|approval|trap|may presume|shall presume|overrul|limit|cap|minimum|maximum|16|18|15|40|60|90|120|180)\b/i;

  const trapSentences = sentences.filter((s, idx) => idx > 0 && trapKeywords.test(s));
  const coreSentences = sentences.filter(s => !trapSentences.includes(s));

  const yellowRule =
    coreSentences.length > 0 ? coreSentences.join(' ') : explanation;

  const redTrap =
    trapSentences.length > 0
      ? trapSentences.join(' ')
      : `Verify exact statutory qualifier, proviso bar, numeric threshold, or "may vs. shall presume" standard under ${ref} — avoid legacy IPC/CrPC/IEA distractor options.`;

  return { yellowRule, redTrap, legacyBridge };
};

export default RedYellowConditioningCues;
