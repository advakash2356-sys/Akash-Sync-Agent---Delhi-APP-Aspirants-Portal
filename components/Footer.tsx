/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Scale, ShieldCheck, Heart, ExternalLink } from 'lucide-react';

export const Footer: React.FC<{ onOpenSheet: () => void }> = ({ onOpenSheet }) => {
  return (
    <footer className="border-t border-slate-800 bg-[#060911] text-slate-400 py-12 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white font-serif-legal font-bold text-lg">
              <Scale className="w-5 h-5 text-amber-400" />
              <span>AKASH SYNC AGENT — DELHI APP CADRE</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-lg">
              A free (₹0) open educational collective dedicated to democratizing criminal law pedagogy, statutory transition matrices, and research notebooks for Delhi Assistant Public Prosecutor (Directorate of Prosecution GNCTD & UPSC) aspirants.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-mono-code bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                ₹0 Completely Free
              </span>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-mono-code bg-amber-500/10 text-amber-300 border border-amber-500/20">
                DPDP Act 2023 Compliant
              </span>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-mono-code bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                3+ Years Bar Standing Focus
              </span>
            </div>
          </div>

          {/* Col 2: Legal Repositories */}
          <div className="space-y-2">
            <div className="text-xs font-mono-code uppercase text-white font-bold tracking-wider">
              Research & Curricula
            </div>
            <ul className="text-xs space-y-1.5 text-slate-400">
              <li><span className="text-amber-300 font-semibold">Top 1% Statutory Number Matrix</span></li>
              <li><span className="hover:text-slate-300">Bharatiya Nyaya Sanhita (BNS) 2023</span></li>
              <li><span className="hover:text-slate-300">Bharatiya Nagarik Suraksha (BNSS) 2023</span></li>
              <li><span className="hover:text-slate-300">Bharatiya Sakshya Adhiniyam (BSA) 2023</span></li>
              <li><span className="hover:text-slate-300">Delhi Police Act & Special Local Laws</span></li>
            </ul>
          </div>

          {/* Col 3: Compliance & Database */}
          <div className="space-y-2">
            <div className="text-xs font-mono-code uppercase text-white font-bold tracking-wider">
              Student Tracking & Privacy
            </div>
            <ul className="text-xs space-y-1.5 text-slate-400">
              <li>
                <button onClick={onOpenSheet} className="hover:text-amber-300 text-left cursor-pointer">
                  Aspirants Google Sheet Tracker
                </button>
              </li>
              <li><span>Digital Personal Data Protection Act (2023)</span></li>
              <li><span>Zero Paywall Guarantee</span></li>
              <li><span>Non-Commercial Study Collective</span></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} Akash Sync Agent. Built for justice, integrity, and free legal scholarship.
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span>Truth Alone Triumphs • सत्यमेव जयते</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
