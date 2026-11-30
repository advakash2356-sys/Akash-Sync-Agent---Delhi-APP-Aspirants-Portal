/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, ShieldCheck, Scale, ExternalLink } from 'lucide-react';

export const LegalDisclaimerNotice: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 my-6">
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-slate-900/90 to-amber-950/20 p-5 md:p-6 backdrop-blur-md shadow-lg">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="space-y-2 text-xs md:text-sm text-slate-300 leading-relaxed">
            <div className="font-bold font-serif-legal text-amber-300 text-sm md:text-base flex items-center gap-2">
              <span>Official Disclaimer & Safe Harbor Declaration — Purely a Helping Hand</span>
            </div>

            <p>
              <strong>We do not promise or guarantee examination selection, ranks, or official appointment:</strong> This portal, the research notebooks, anime mental models, and statutory notes are created solely as an independent, non-commercial educational support initiative (<strong>"a helping hand"</strong>) to support and empower sincere legal aspirants preparing for the Delhi Assistant Public Prosecutor (APP) examination at zero cost (₹0).
            </p>

            <p className="text-slate-400 text-xs">
              <strong>Mandatory Source Verification:</strong> In case there is any discrepancy, interpretation dispute, or statutory update, aspirants are strictly advised to <em>verify all information from the original official sources only</em> (the Official Gazette of India, the Supreme Court of India & High Court of Delhi authentic law reporters, and official UPSC notifications). All materials on this portal and associated notebooks are for personal educational study and reference only. <strong>Akash Sync Agent and its creators cannot be held accountable or liable for any legal responsibility, consequences, or claims.</strong>
            </p>

            <div className="pt-2 border-t border-amber-500/20 grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-slate-400">
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                <span className="font-bold text-amber-300 flex items-center gap-1.5 font-mono-code">
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tier-1: Legal &amp; Educational Fair Use Declaration</span>
                </span>
                <p className="text-slate-400 leading-relaxed">
                  Protected under Section 52(1)(a) of the Indian Copyright Act, 1957. All statutory analyses, comparative charts, and pedagogical analogies constitute bona fide non-commercial public educational research and criticism for competitive examination preparation.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                <span className="font-bold text-cyan-300 flex items-center gap-1.5 font-mono-code">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Tier-2: Trademark-Safe Archetype Framework</span>
                </span>
                <p className="text-slate-400 leading-relaxed">
                  All 4 champions (Vidyut Saiyan, Astra-18, Nyaya Shinobi, Lady Sannin) are original pedagogical archetypes created independently. Names, lore, and visual designs are stylized cognitive memory hooks without affiliation to any commercial animation franchise.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalDisclaimerNotice;
