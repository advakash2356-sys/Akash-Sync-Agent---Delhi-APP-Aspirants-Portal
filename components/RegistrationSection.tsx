/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  Clock, 
  FileText,
  AlertTriangle,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { ExperienceLevel, StudyBand, Aspirant } from '../types';
import { saveAspirant, isAdminEmail } from '../services/aspirantStorage';

interface RegistrationSectionProps {
  onSuccess: (aspirant: Aspirant) => void;
  onOpenWhisMatrix?: () => void;
}

export const RegistrationSection: React.FC<RegistrationSectionProps> = ({ onSuccess, onOpenWhisMatrix }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState<ExperienceLevel>('3–5 Years');
  const [studyBand, setStudyBand] = useState<StudyBand>('1–2 Hours/Day');
  const [consentChecked, setConsentChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [submittedAspirant, setSubmittedAspirant] = useState<Aspirant | null>(null);

  // Quick 1-Click Google Sign-In autofill helper
  const handleQuickFill = () => {
    setName('Adv. Rohit Sharma');
    setEmail('rohit.sharma.adv@gmail.com');
    setPhone('+91 98765 43210');
    setExperience('3–5 Years');
    setStudyBand('1–2 Hours/Day');
    setConsentChecked(true);
    setValidationError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!name.trim()) {
      setValidationError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setValidationError('Please enter a valid Gmail address.');
      return;
    }
    const cleanEmail = email.toLowerCase().trim();
    if (isAdminEmail(cleanEmail)) {
      setValidationError('Restricted: This email address is an authorized Administrator ID. Administrative access requires Master Password and Google Login Verification. Please log in through the Administrator Secure Login gateway.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setValidationError('Please enter a valid 10-digit WhatsApp/phone number for exam updates.');
      return;
    }
    if (!consentChecked) {
      setValidationError('Mandatory authorization required to receive study materials and exam alerts.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await saveAspirant({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        experience,
        studyBand,
        focusArea: 'Delhi APP Advt. 11/2026 Preparation',
        targetYear: 'Advt. 11/2026'
      });

      setIsSubmitting(false);
      setSubmittedAspirant(result.aspirant);
      onSuccess(result.aspirant);
    } catch (err: any) {
      setIsSubmitting(false);
      setValidationError('Failed to record registration. Please try again.');
    }
  };

  return (
    <section id="register" className="py-12 px-4 md:px-8 max-w-5xl mx-auto">
      <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-b from-slate-900 via-slate-950 to-[#04070D] p-6 md:p-10 shadow-2xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Transparency & Noble Cause Notice */}
          <div className="rounded-2xl border-l-4 border-amber-400 bg-amber-500/10 p-5 text-xs md:text-sm text-slate-200 leading-relaxed">
            <strong className="text-amber-300 font-bold block mb-1">
              Transparency & Noble Cause Notice:
            </strong>
            Access to this repository, the Whis Mentorship Architecture, and mock drills is <strong>100% Free (₹0)</strong>. By entering your details, you acknowledge and agree that your Gmail and contact number are registered in the official <em>Akash Sync Agent Aspirant Database</em> to receive critical examination alerts, updated statutory cross-mappings, and legal mentorship communications.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Form Column */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl md:text-2xl font-bold font-serif-legal text-white flex items-center gap-2">
                  <span>📝 Register & Unlock Knowledge Base</span>
                </h2>
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="text-[11px] text-amber-400 hover:text-amber-300 underline font-medium cursor-pointer"
                >
                  Quick Fill Form
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {validationError && (
                  <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Adv. Rohit Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Gmail Address */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Gmail Address (Google Login) *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.name@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Active Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Active Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Experience at Bar */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Experience at Bar (Years) *
                  </label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="Under 3 Years">Under 3 Years (Foundation Preparation)</option>
                    <option value="3–5 Years">3 to 5 Years (Eligible for Advt. 11/2026)</option>
                    <option value="5+ Years">5+ Years (Active Bar Practitioner)</option>
                  </select>
                </div>

                {/* Daily Study Availability */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Daily Study Availability *
                  </label>
                  <select
                    value={studyBand}
                    onChange={(e) => setStudyBand(e.target.value as StudyBand)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="1–2 Hours/Day">1–2 Hours / Day (Focused Engine)</option>
                    <option value="3–4 Hours/Day">3–4 Hours / Day</option>
                    <option value="Full-Time">Full-Time Preparation</option>
                  </select>
                </div>

                {/* Consent Checkbox */}
                <div className="flex items-start gap-2 pt-2 text-xs text-slate-400">
                  <input
                    type="checkbox"
                    id="consentCheck"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-amber-500 bg-slate-900 border-slate-700 cursor-pointer"
                  />
                  <label htmlFor="consentCheck" className="cursor-pointer text-[11px] leading-tight">
                    I authorize <strong>Akash Sync Agent</strong> to store my email and phone number in its database for study materials, exam alerts, and educational communications.
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white font-bold text-xs shadow-xl shadow-blue-900/30 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Registering in Akash Sync Agent DB...</span>
                  ) : (
                    <>
                      <span>Unlock RPG Campaign & Strategy Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Information Column */}
            <div className="space-y-4">
              <h2 className="text-xl md:text-2xl font-bold font-serif-legal text-white flex items-center gap-2">
                <span>⚡ What You Unlock Instantly</span>
              </h2>

              <ul className="space-y-3 text-xs">
                <li className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
                  <span className="text-amber-400 font-bold text-sm">✔</span>
                  <div>
                    <strong className="text-slate-100 block mb-0.5">Top 1% Statutory Number Matrix:</strong>
                    <span className="text-slate-400">Exhaustive matrix covering operative days, remand ceilings, and age criteria.</span>
                  </div>
                </li>

                <li className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
                  <span className="text-amber-400 font-bold text-sm">✔</span>
                  <div>
                    <strong className="text-slate-100 block mb-0.5">Tier-2 Pedagogical Heuristic Engine:</strong>
                    <span className="text-slate-400">Master Section 187 Deep Vault Remand, Storm Blade Cyclone murder rules, and Aegis Absolute defenses.</span>
                  </div>
                </li>

                <li className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
                  <span className="text-amber-400 font-bold text-sm">✔</span>
                  <div>
                    <strong className="text-slate-100 block mb-0.5">Transitional Section 531 BNSS Mechanics:</strong>
                    <span className="text-slate-400">Full briefs on Abdul Khader, Prince, and Rajasthan HC saving clauses.</span>
                  </div>
                </li>

                <li className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
                  <span className="text-amber-400 font-bold text-sm">✔</span>
                  <div>
                    <strong className="text-slate-100 block mb-0.5">Interactive Chapter Progress Tracker:</strong>
                    <span className="text-slate-400">Log in anytime to see what chapters are done, what is left, and what is next.</span>
                  </div>
                </li>

                <li className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
                  <span className="text-emerald-400 font-bold text-sm">✔</span>
                  <div>
                    <strong className="text-emerald-300 block mb-0.5">Zero Cost (₹0):</strong>
                    <span className="text-slate-400">Built by Akash Sync Agent to level the playing field for sincere aspirants.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Unlocked Confirmation Banner */}
          {submittedAspirant && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-2xl bg-emerald-950/40 border-2 border-emerald-500 text-center space-y-3 mt-6"
            >
              <h3 className="text-xl font-bold font-serif-legal text-emerald-300">
                🎉 Registration Confirmed! Welcome to the Circle
              </h3>
              <p className="text-xs text-slate-300">
                Your profile has been saved to the <strong>Akash Sync Agent Database</strong> under Candidate ID:{' '}
                <span className="font-mono-code font-bold text-amber-300">{submittedAspirant.candidateId}</span>.
              </p>
              <p className="text-xs text-emerald-400">
                Your account is ready. Access the native campaign portal directly:
              </p>
              {onOpenWhisMatrix && (
                <div>
                  <button
                    onClick={onOpenWhisMatrix}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Open Top 1% Statutory Matrix &rarr;</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};

export default RegistrationSection;
