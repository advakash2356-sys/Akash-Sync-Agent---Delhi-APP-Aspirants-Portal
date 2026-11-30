/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, ArrowRight, ShieldCheck, Scale, FileText, AlertCircle } from 'lucide-react';
import { StatutoryTransition } from '../types';

export const STATUTORY_TRANSITIONS: StatutoryTransition[] = [
  {
    id: 't-1',
    domain: 'Substantive',
    oldAct: 'Indian Penal Code, 1860',
    oldSection: 'Section 302',
    oldTitle: 'Punishment for Murder',
    newAct: 'Bharatiya Nyaya Sanhita, 2023',
    newSection: 'Section 103(1)',
    newTitle: 'Punishment for Murder',
    prosecutionImpact: 'Section 103(2) now codifies Mob Lynching / Murder by group of 5+ persons on specified discriminatory grounds with death or life imprisonment.',
    tacticalNote: 'When framing charges involving group assaults, invoke Section 103(2) BNS directly instead of relying solely on Section 34 / 149 IPC common object.'
  },
  {
    id: 't-2',
    domain: 'Substantive',
    oldAct: 'Indian Penal Code, 1860',
    oldSection: 'Section 420',
    oldTitle: 'Cheating and dishonestly inducing delivery of property',
    newAct: 'Bharatiya Nyaya Sanhita, 2023',
    newSection: 'Section 318(4)',
    newTitle: 'Cheating',
    prosecutionImpact: 'Reorganizes cheating offenses. General cheating is under Section 318(2), aggravated cheating under 318(4) carrying up to 7 years imprisonment.',
    tacticalNote: 'Ensure the charge sheet explicitly states fraudulent or dishonest inducement at the inception of the transaction to satisfy mens rea under S. 318 BNS.'
  },
  {
    id: 't-3',
    domain: 'Substantive',
    oldAct: 'Special / MCOCA',
    oldSection: 'No direct IPC equivalent',
    oldTitle: 'General Criminal Conspiracy (120B IPC)',
    newAct: 'Bharatiya Nyaya Sanhita, 2023',
    newSection: 'Section 111 & 112',
    newTitle: 'Organised Crime & Petty Organised Crime',
    prosecutionImpact: 'Now part of general substantive law without requiring special state enactments like MCOCA. Includes economic offenses, cyber syndicates, land grabbing.',
    tacticalNote: 'Proves continuous unlawful activity with more than one charge-sheet filed within the preceding period of 10 years.'
  },
  {
    id: 't-4',
    domain: 'Procedural',
    oldAct: 'Code of Criminal Procedure, 1973',
    oldSection: 'Section 167(2)',
    oldTitle: 'Remand & Police Custody limit (15 days)',
    newAct: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
    newSection: 'Section 187(2) & 187(3)',
    newTitle: 'Procedure when investigation cannot be completed in 24 hours',
    prosecutionImpact: 'Police custody of up to 15 days can now be granted in whole or in parts during the initial 40 or 60 days of the total detention period of 60 or 90 days.',
    tacticalNote: 'Crucial for APP prosecutors during remand applications where subsequent forensic discoveries warrant secondary police custody beyond initial 15 days.'
  },
  {
    id: 't-5',
    domain: 'Procedural',
    oldAct: 'Code of Criminal Procedure, 1973',
    oldSection: 'Section 154',
    oldTitle: 'Information in cognizable cases (FIR)',
    newAct: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
    newSection: 'Section 173',
    newTitle: 'Information in cognizable cases & Zero FIR',
    prosecutionImpact: 'Statutorily recognizes Zero FIR (jurisdiction transfer) and Preliminary Enquiry (PE) within 14 days for offences punishable with 3 to 7 years.',
    tacticalNote: 'Defence will scrutinize whether mandatory PE was bypassed. Prosecutor must show prima facie cognizable ingredients or immediate arrest necessity.'
  },
  {
    id: 't-6',
    domain: 'Procedural',
    oldAct: 'Practice Directive',
    oldSection: 'Section 100 CrPC',
    oldTitle: 'Search procedures & independent witnesses',
    newAct: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
    newSection: 'Section 105',
    newTitle: 'Audio-video electronic recording of search and seizure',
    prosecutionImpact: 'Mandatory electronic recording of search, seizure, and list of seized items on mobile phone or device, forwarded to Magistrate without delay.',
    tacticalNote: 'Absence of Section 105 video recording is the primary defence ground for challenging recoveries; ensure IO complied and filed hash certificate.'
  },
  {
    id: 't-7',
    domain: 'Evidence',
    oldAct: 'Indian Evidence Act, 1872',
    oldSection: 'Section 65B',
    oldTitle: 'Admissibility of electronic records (Mandatory Certificate)',
    newAct: 'Bharatiya Sakshya Adhiniyam, 2023',
    newSection: 'Section 63',
    newTitle: 'Admissibility of electronic records',
    prosecutionImpact: 'Streamlines electronic record admissibility. Includes Schedule format for electronic certification by custodian or forensic expert.',
    tacticalNote: 'Cites State v. Mohd. Afzal (2003) and Arjun Panditrao (2020) principles integrated directly into the statutory text.'
  },
  {
    id: 't-8',
    domain: 'Substantive',
    oldAct: 'Indian Penal Code, 1860',
    oldSection: 'Section 124A',
    oldTitle: 'Sedition',
    newAct: 'Bharatiya Nyaya Sanhita, 2023',
    newSection: 'Section 152',
    newTitle: 'Act endangering sovereignty, unity and integrity of India',
    prosecutionImpact: 'Replaced colonial sedition with acts exciting secession, armed rebellion, or subversive activities endangering sovereignty.',
    tacticalNote: 'Strictly requires overt act or purposeful intent to cause violent incitement or secession.'
  }
];

export const StatutoryTransitionEngine: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<'All' | 'Substantive' | 'Procedural' | 'Evidence'>('All');

  const filtered = STATUTORY_TRANSITIONS.filter((item) => {
    const matchesDomain = selectedDomain === 'All' || item.domain === selectedDomain;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return matchesDomain;

    const matchesSearch =
      item.oldSection.toLowerCase().includes(q) ||
      item.oldTitle.toLowerCase().includes(q) ||
      item.newSection.toLowerCase().includes(q) ||
      item.newTitle.toLowerCase().includes(q) ||
      item.prosecutionImpact.toLowerCase().includes(q) ||
      item.tacticalNote.toLowerCase().includes(q);

    return matchesDomain && matchesSearch;
  });

  return (
    <section id="statutory-engine" className="py-16 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-3">
            <Scale className="w-3.5 h-3.5" />
            <span>Interactive Criminal Law Transition Engine</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-serif-legal text-white">
            IPC / CrPC / IEA <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200">
              → BNS / BNSS / BSA Statutory Delta
            </span>
          </h2>
          <p className="text-slate-400 text-sm mt-2 max-w-xl">
            Live equivalence engine calibrated for Delhi APP 2026-27 mains questions, charge framing syntax, and procedural prosecution changes.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(['All', 'Substantive', 'Procedural', 'Evidence'] as const).map((domain) => (
            <button
              key={domain}
              onClick={() => setSelectedDomain(domain)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedDomain === domain
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {domain === 'All' ? 'All Codes' : `${domain} Law`}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by Section (e.g., 302, 420, 167, 65B), Act name, or offence keyword..."
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/50 text-sm shadow-inner"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs text-slate-400 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {/* Transition Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-slate-800 bg-slate-950/80 p-6 hover:border-amber-500/40 transition-all shadow-xl flex flex-col justify-between"
          >
            <div>
              {/* Header Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                  {item.domain}
                </span>
                <span className="text-[11px] text-amber-400 font-mono-code">Delhi APP Key Transition</span>
              </div>

              {/* Equivalence Block */}
              <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800/80 mb-4">
                {/* Old Section */}
                <div className="sm:col-span-5">
                  <div className="text-[10px] font-mono-code text-slate-400 uppercase">{item.oldAct}</div>
                  <div className="text-sm font-bold text-red-300 font-mono-code mt-0.5">{item.oldSection}</div>
                  <div className="text-xs text-slate-300 line-clamp-1">{item.oldTitle}</div>
                </div>

                {/* Arrow */}
                <div className="sm:col-span-1 flex justify-center text-amber-400">
                  <ArrowRight className="w-4 h-4 transform rotate-90 sm:rotate-0" />
                </div>

                {/* New Section */}
                <div className="sm:col-span-5 text-left sm:text-right">
                  <div className="text-[10px] font-mono-code text-emerald-400 uppercase">{item.newAct}</div>
                  <div className="text-sm font-bold text-emerald-300 font-mono-code mt-0.5">{item.newSection}</div>
                  <div className="text-xs text-slate-200 line-clamp-1">{item.newTitle}</div>
                </div>
              </div>

              {/* Prosecution Impact */}
              <div className="space-y-2 mb-4">
                <div className="text-xs font-semibold text-slate-200 flex items-start gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                  <span>Statutory Modification:</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pl-5">
                  {item.prosecutionImpact}
                </p>
              </div>
            </div>

            {/* Tactical Prosecutor Note */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 leading-relaxed flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Prosecutor Tactical Note:</strong> {item.tacticalNote}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-slate-400 text-sm">
          No statutory transition found matching "{searchQuery}". Try searching "302", "murder", "remand", or "electronic".
        </div>
      )}
    </section>
  );
};

export default StatutoryTransitionEngine;
