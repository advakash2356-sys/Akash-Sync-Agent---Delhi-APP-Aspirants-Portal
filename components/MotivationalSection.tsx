/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldCheck, Award, Calendar, BookCheck, Flame, Scale, CheckCircle2 } from 'lucide-react';

export const MotivationalSection: React.FC = () => {
  return (
    <section className="py-16 px-4 md:px-8 max-w-7xl mx-auto">
      {/* Motivational Banner */}
      <div className="rounded-3xl border border-amber-500/20 bg-gradient-to-r from-amber-950/30 via-slate-900 to-indigo-950/30 p-8 md:p-12 mb-16 shadow-2xl relative overflow-hidden">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-4">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>The Prosecutor's Constitutional Vow</span>
          </div>

          <blockquote className="text-xl md:text-2xl font-serif-legal font-bold text-white leading-snug mb-4">
            “The Public Prosecutor is not a champion of the police, nor a persecutor of the accused. The Public Prosecutor is a minister of justice, whose only duty is to see that the truth is discovered and the law vindicated.”
          </blockquote>
          
          <div className="text-sm text-amber-400 font-mono-code">
            — Supreme Court of India in <span className="underline">Shiv Nandan Paswan v. State of Bihar</span> (AIR 1987 SC 877)
          </div>
        </div>
      </div>

      {/* Delhi APP 3-Stage Exam Strategy Grid */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h3 className="text-2xl md:text-3xl font-bold font-serif-legal text-white mb-2">
          Delhi APP Exam Roadmap & Cadre Requirements
        </h3>
        <p className="text-xs md:text-sm text-slate-400">
          UPSC & Directorate of Prosecution GNCTD Examination Architecture
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stage 1 */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-mono-code font-bold text-xs">
                01
              </span>
              <span className="text-[10px] font-mono-code text-slate-400 uppercase">Screening Test</span>
            </div>
            <h4 className="text-lg font-bold text-white mb-2 font-serif-legal">
              Preliminary Objective Test
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Comprehensive multiple-choice testing substantive criminal law (BNS), procedural codes (BNSS), law of evidence (BSA), and Special Criminal Acts.
            </p>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>Direct section memory & statutory amendments</li>
              <li>Negative marking calibration</li>
              <li>Case law doctrine identification</li>
            </ul>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-amber-400 font-mono-code">
            Key: Anime Mental Models & Section Transition
          </div>
        </div>

        {/* Stage 2 */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono-code font-bold text-xs">
                02
              </span>
              <span className="text-[10px] font-mono-code text-slate-400 uppercase">Written Mains</span>
            </div>
            <h4 className="text-lg font-bold text-white mb-2 font-serif-legal">
              Written Subjective Examination
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              In-depth drafting of charges, examination of prosecution witnesses, bail cancellation arguments, and application of statutory presumptions.
            </p>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>Drafting model charges under S. 103, 111 BNS</li>
              <li>Scrutinizing Police Reports under S. 173(2) BNSS</li>
              <li>Marshalling oral & forensic circumstantial evidence</li>
            </ul>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-emerald-400 font-mono-code">
            Key: Whis Mentorship & AI Master Prompts
          </div>
        </div>

        {/* Stage 3 */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/30 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-mono-code font-bold text-xs">
                03
              </span>
              <span className="text-[10px] font-mono-code text-slate-400 uppercase">Personality Test</span>
            </div>
            <h4 className="text-lg font-bold text-white mb-2 font-serif-legal">
              Interview & Bar Experience
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Assessment of 3+ years active trial court practice, demeanor before the bench, ethical independence from police influence, and constitutional composure.
            </p>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>Active trial court trial handling records</li>
              <li>Ethical duties towards victims and witnesses</li>
              <li>BNS transition practical problem solving</li>
            </ul>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-indigo-400 font-mono-code">
            Key: 3+ Years Verified Bar Practice
          </div>
        </div>
      </div>
    </section>
  );
};

export default MotivationalSection;
