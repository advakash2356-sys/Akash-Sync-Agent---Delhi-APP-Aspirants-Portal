/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, Flame, ShieldAlert, Binary, BookOpen, ChevronRight, CheckCircle2 } from 'lucide-react';
import { AnimeMentalModel } from '../types';

export const ANIME_MODELS: AnimeMentalModel[] = [
  {
    id: 'domain-expansion',
    title: 'The Jurisdictional Domain Expansion',
    animeConcept: 'Original Tier-2: Jurisdictional Territory Lock & Inevitable Hit',
    legalDoctrine: 'Cognizance & Territorial vs Special Jurisdiction',
    badge: 'Procedural Law (BNSS)',
    quote: '“Within this domain, cognizance has been taken. The magistrate’s authority cannot be countered.”',
    color: 'from-purple-600 to-indigo-900',
    explanation: 'When a Criminal Court takes cognizance of an offence under Section 190 CrPC / Section 210 BNSS, it casts a jurisdictional domain over the offender. Cognizance is taken of the OFFENCE, not the offender. Once the domain expands, proceedings cannot be quashed merely because a co-accused was absent.',
    proceduralSteps: [
      'FIR Lodged & S. 173(2) BNSS Final Report Submitted',
      'Magistrate applies mind to police report / complaint (S. 210 BNSS)',
      'Domain Expands: Process issued under S. 227 BNSS (Summons / Warrant)',
      'Jurisdictional Bar under S. 197 CrPC / S. 218 BNSS (Public Servant Sanction) tested at threshold'
    ],
    examRelevance: 'High-frequency question in Delhi APP Preliminary & Mains: Difference between taking cognizance vs issuing process, and effect of lack of territorial jurisdiction under S. 460 vs 461 CrPC (S. 506 vs 507 BNSS).'
  },
  {
    id: 'aegis-defense',
    title: 'The Aegis Absolute Defense: Reverse Burden of Proof',
    animeConcept: 'Original Tier-2: Aegis Impenetrable Defensive Barrier',
    legalDoctrine: 'Presumptions of Law (POCSO S. 29/30 & NDPS S. 35/54)',
    badge: 'Substantive & Evidence',
    quote: '“The presumption shifts the burden of proof onto the accused. The prosecution stands guarded.”',
    color: 'from-amber-600 to-red-950',
    explanation: 'While Indian criminal jurisprudence normally requires the State to prove guilt beyond reasonable doubt (Woolmington’s Golden Thread), Special Acts provide the prosecutor with the Aegis armor of statutory presumptions. Once foundational facts are established, the court MUST presume culpable mental state.',
    proceduralSteps: [
      'Foundational Fact: Prosecution proves contraband recovery or sexual assault act',
      'Armor Activates: Court presumes culpable state of mind (S. 35 NDPS / S. 30 POCSO)',
      'Shift of Onus: Accused must prove innocence by preponderance of probabilities',
      'Prosecutor’s Duty: Safeguard the chain of custody so the armor does not crack'
    ],
    examRelevance: 'Delhi APP favorites: Noor Aga v. State of Punjab, State of Punjab v. Baldev Singh, and recent Supreme Court three-judge bench rulings on Reverse Burden.'
  },
  {
    id: 'statutory-evolution',
    title: 'The Sovereign Statutory Evolution (BNS, BNSS, BSA)',
    animeConcept: 'Original Tier-2: Sovereign Evolution of Statutory Codifications',
    legalDoctrine: 'Transition from IPC 1860, CrPC 1973, IEA 1872 to 2023 Codes',
    badge: 'Core Transition Engine',
    quote: '“The ancient colonial statutes have evolved. Master the new section designations.”',
    color: 'from-emerald-600 to-teal-950',
    explanation: 'The transition to Bharatiya Nyaya Sanhita (BNS), Bharatiya Nagarik Suraksha Sanhita (BNSS), and Bharatiya Sakshya Adhiniyam (BSA) is the decisive battleground for the Delhi APP examination. Aspirants must cite both old and new equivalents effortlessly in mock trials and written mains.',
    proceduralSteps: [
      'Substantive Offences: Murder (Old 302 IPC → New S. 103 BNS), Cheating (420 IPC → S. 318 BNS)',
      'Organized Crime & Mob Lynching: Newly codified under S. 111 & S. 103(2) BNS',
      'Electronic Evidence: S. 65B IEA → S. 63 BSA with simplified certificate regime',
      'Mandatory Videography: S. 105 BNSS for searches and seizures'
    ],
    examRelevance: 'Every question paper in Delhi Judicial Services & APP now explicitly demands comparative analysis between IPC and BNS sections.'
  },
  {
    id: 'truth-crest-forensics',
    title: 'The Crest of Objective Truth: Electronic Evidence',
    animeConcept: 'Original Tier-2: Pixel-Perfect Forensic Truth & Hash Verification',
    legalDoctrine: 'Section 63 BSA 2023 & Cryptographic Chain of Custody',
    badge: 'Evidence Law (BSA)',
    quote: '“No digital artifact can be forged when the hash value matches the master block.”',
    color: 'from-blue-600 to-slate-900',
    explanation: 'In cyber offenses, CCTV records, WhatsApp chat extractions, and call detail records (CDRs), the prosecutor needs forensic clarity. Under Section 63 of Bharatiya Sakshya Adhiniyam (replacing Section 65B of Evidence Act), electronic records carry equal weight as primary documents if authenticated by an expert or custodian.',
    proceduralSteps: [
      'Device Seizure & Faraday Bag Isolation under S. 105 BNSS with mandatory video log',
      'Mirror Imaging & SHA-256 Hash Value generation by CFSL / FSL expert',
      'Drafting Section 63 BSA Certificate by lawful custodian of computer system',
      'Tendering in Examination-in-Chief without defence objections on tampering'
    ],
    examRelevance: 'Crucial for Arjun Panditrao Khotkar v. Kailash Kushanrao Gorantyal (2020) and State (NCT of Delhi) cyber forensics standards.'
  }
];

export const AnimeMentalModelsSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(ANIME_MODELS[0].id);
  const activeModel = ANIME_MODELS.find((m) => m.id === selectedId) || ANIME_MODELS[0];

  return (
    <section id="mental-models" className="py-16 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Cognitive Mnemonics & Visual Law Strategy</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold font-serif-legal text-white mb-4">
          Anime Mental Models for <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200">
            Delhi APP Examination Mastery
          </span>
        </h2>
        <p className="text-slate-300 text-sm md:text-base leading-relaxed">
          Transforming dry procedural statutes and Indian criminal trial jurisprudence into intuitive, high-retention mental frameworks. Retain procedural workflows, landmark rulings, and BNS transitions under pressure.
        </p>
      </div>

      {/* Model Selection Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {ANIME_MODELS.map((model) => {
          const isActive = model.id === selectedId;
          return (
            <button
              key={model.id}
              onClick={() => setSelectedId(model.id)}
              className={`p-4 rounded-2xl text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isActive
                  ? 'bg-amber-500/15 border-amber-500/50 shadow-lg shadow-amber-950/30 text-white'
                  : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded bg-slate-800/80 text-amber-300 border border-amber-500/20">
                  {model.badge}
                </span>
                {isActive && <Zap className="w-3.5 h-3.5 text-amber-400" />}
              </div>
              <div className="font-semibold text-xs md:text-sm line-clamp-2">
                {model.title}
              </div>
              <div className="text-[11px] text-slate-400 mt-2 truncate">
                {model.animeConcept.split(':')[0]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Model Showcase Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeModel.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/40 p-6 md:p-10 shadow-2xl relative overflow-hidden"
        >
          {/* Subtle Ambient Light */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
            {/* Left Column: Concept & Doctrine */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono-code">
                  {activeModel.animeConcept}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">
                  {activeModel.legalDoctrine}
                </span>
              </div>

              <h3 className="text-2xl md:text-3xl font-bold font-serif-legal text-white">
                {activeModel.title}
              </h3>

              <div className="p-4 rounded-2xl bg-amber-500/5 border-l-4 border-amber-400 text-amber-200/90 text-sm italic font-serif-legal">
                {activeModel.quote}
              </div>

              <p className="text-slate-300 text-sm leading-relaxed">
                {activeModel.explanation}
              </p>

              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-xs font-mono-code uppercase text-amber-400 font-semibold mb-1 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Delhi APP Exam Direct Relevance</span>
                </div>
                <p className="text-xs text-slate-300 leading-normal">
                  {activeModel.examRelevance}
                </p>
              </div>
            </div>

            {/* Right Column: Interactive Procedural Steps Engine */}
            <div className="lg:col-span-6 bg-slate-950/70 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="text-xs font-mono-code uppercase text-slate-300 font-semibold flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Procedural Tactical Chain of Action</span>
                </div>
                <span className="text-[11px] text-emerald-400 font-mono-code">
                  {activeModel.proceduralSteps.length} Tactical Steps
                </span>
              </div>

              <div className="space-y-3">
                {activeModel.proceduralSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800/80 hover:border-amber-500/40 transition-colors flex items-start gap-3"
                  >
                    <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center text-xs font-bold font-mono-code shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="text-xs text-slate-200 leading-relaxed font-medium">
                      {step}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Free Aspirant Pedagogy by Akash Sync Agent</span>
                <span className="text-amber-400 font-semibold">Cost: ₹0</span>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
};

export default AnimeMentalModelsSection;
