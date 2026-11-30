/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lock, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Scale, 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  CheckCircle2, 
  AlertTriangle,
  Flame,
  Award,
  KeyRound,
  Database,
  RefreshCw,
  X,
  Swords
} from 'lucide-react';
import { ExperienceLevel, StudyBand, AuthUser, ChampionId } from '../types';
import { 
  saveAspirant, 
  loginAsAdmin, 
  isAdminEmail, 
  verifyAdminPassword,
  AUTHORIZED_ADMIN_EMAILS 
} from '../services/aspirantStorage';
import { CHAMPIONS } from '../services/arcCurriculumData';
import GoogleVerificationModal from './GoogleVerificationModal';

interface FullScreenLockGatewayProps {
  onUnlock: (user: AuthUser) => void;
  onClose?: () => void;
}

export const FullScreenLockGateway: React.FC<FullScreenLockGatewayProps> = ({ onUnlock, onClose }) => {
  const [activeTab, setActiveTab] = useState<'aspirant' | 'admin'>('aspirant');

  // Aspirant Registration States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState<ExperienceLevel>('3–5 Years');
  const [studyBand, setStudyBand] = useState<StudyBand>('1–2 Hours/Day');
  const [selectedChampion, setSelectedChampion] = useState<ChampionId>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('akash_selected_champion_id') as ChampionId;
      if (saved && ['vidyut', 'astra', 'nyaya', 'sannin'].includes(saved)) {
        return saved;
      }
    }
    return 'vidyut';
  });
  const [consentChecked, setConsentChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin Secure Login States (STRICT ZERO-AUTOFILL)
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [googleVerified, setGoogleVerified] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Quick 1-Click Aspirant Demo Fill (Admin credentials are NEVER autofilled)
  const handleQuickAspirant = () => {
    setName('Adv. Rohit Sharma');
    setEmail('rohit.sharma.app@gmail.com');
    setPhone('+91 98765 43210');
    setExperience('3–5 Years');
    setStudyBand('3–4 Hours/Day');
    setConsentChecked(true);
    setError(null);
  };

  const handleAdminEmailChange = (newEmail: string) => {
    setAdminEmail(newEmail);
    if (googleVerified) {
      setGoogleVerified(false);
    }
  };

  const handleGoogleVerified = (verifiedEmail: string) => {
    setGoogleVerified(true);
    setGoogleModalOpen(false);
    setError(null);
  };

  // 1. Handle Aspirant Registration & Chamber Unlock
  const handleAspirantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide your Full Legal Name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('A valid Gmail / Email address is required.');
      return;
    }
    const cleanPhone = phone.trim().replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Active WhatsApp / Mobile Number is a mandatory field (at least 10 digits).');
      return;
    }
    if (!consentChecked) {
      setError('Mandatory data collection consent required under Akash Sync Agent guidelines.');
      return;
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if an authorized admin ID was entered into the student registration form
    if (isAdminEmail(cleanEmail)) {
      setError(
        `Authorized Administrator ID (${cleanEmail}) detected. To prevent unauthorized access, administrative privileges require Master Password and Google Login Verification. Please switch to the "Administrator Login" tab above.`
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await saveAspirant({
        name: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        experience,
        studyBand,
        focusArea: 'Delhi APP 6-Arc Mastery Chamber',
        targetYear: 'UPSC Advt. 11/2026'
      });

      setIsSubmitting(false);

      if (typeof window !== 'undefined') {
        localStorage.setItem('akash_selected_champion_id', selectedChampion);
      }

      const user: AuthUser = {
        name: result.aspirant.name,
        email: result.aspirant.email,
        role: 'aspirant',
        candidateId: result.aspirant.candidateId,
        phone: result.aspirant.phone,
        experience: result.aspirant.experience,
        studyBand: result.aspirant.studyBand
      };

      onUnlock(user);
    } catch (err: any) {
      setIsSubmitting(false);
      setError('Failed to process registration. Please check your details and try again.');
    }
  };

  // 2. Handle Admin Secure Login with Password & Google Verification
  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanAdminEmail = adminEmail.toLowerCase().trim();

    if (!cleanAdminEmail) {
      setError('Please enter your authorized Admin ID (Gmail address).');
      return;
    }

    if (!isAdminEmail(cleanAdminEmail)) {
      setError(
        'Access Denied: This email address is not recognized as an authorized Administrator (adv.akash2356@gmail.com or chachajionly@gmail.com).'
      );
      return;
    }

    if (!adminPassword.trim()) {
      setError('Please enter your Administrator Master Password.');
      return;
    }

    if (!verifyAdminPassword(adminPassword)) {
      setError('Authentication Failed: Invalid Administrator Master Password.');
      return;
    }

    if (!googleVerified) {
      setError(
        'Google Login Verification Required: You must complete the Google login verification method below to confirm account ownership.'
      );
      return;
    }

    const result = loginAsAdmin(cleanAdminEmail, adminPassword, googleVerified);
    if (!result.success || !result.user) {
      setError(result.message);
      return;
    }

    onUnlock(result.user);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-[#060911]/95 via-[#0B0F19]/95 to-[#04070D]/95 flex flex-col items-center justify-start md:justify-center p-4 md:p-8">
      {/* Background Decorative Architecture Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Lock Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-xl rounded-3xl border border-amber-500/40 bg-slate-950/95 p-6 md:p-9 shadow-2xl shadow-amber-950/30 text-white my-auto backdrop-blur-xl"
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            title="Return to AppiX Lobby"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {/* Top Header Badge */}
        <div className="flex flex-col items-center text-center space-y-3 mb-5">
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20">
            <Lock className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Zero-Bypass Gateway &bull; Mandatory Full-Screen Lock</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold font-serif-legal text-white">
            Akash Sync Agent <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200">
              Delhi APP 4-Stage Mastery Chamber
            </span>
          </h1>

          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            The curriculum and battle chambers are locked behind access control. Enter your verified details to access the portal.
          </p>
        </div>

        {/* Tab Switcher: Aspirant Entry vs Admin Secure Login */}
        <div className="flex rounded-2xl bg-slate-900/90 p-1 mb-5 border border-slate-800">
          <button
            type="button"
            onClick={() => { setActiveTab('aspirant'); setError(null); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'aspirant'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Aspirant Candidate Entry</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('admin'); setError(null); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === 'admin'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Administrator Secure Login</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* TAB 1: ASPIRANT REGISTRATION FORM */}
        {activeTab === 'aspirant' && (
          <div>
            {/* Quick Aspirant Demo Fill Ribbon */}
            <div className="mb-4 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px] font-mono-code">Sample Candidate:</span>
              <button
                type="button"
                onClick={handleQuickAspirant}
                className="px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-300 hover:bg-blue-500/25 text-[11px] font-semibold transition-all cursor-pointer"
              >
                Fill Adv. Rohit Sharma (Student)
              </button>
            </div>

            <form onSubmit={handleAspirantSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>Full Legal Name *</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Adv. Rohit Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Gmail Address */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-400" />
                  <span>Gmail / Email Address *</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Active Phone */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-400" />
                  <span>Active WhatsApp / Mobile Number * (Mandatory)</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* Bar Experience Level */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-amber-400" />
                  <span>Bar Experience Level (Years) *</span>
                </label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value as ExperienceLevel)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="Under 3 Years">Under 3 Years (Foundation Preparation)</option>
                  <option value="3–5 Years">3 to 5 Years (Eligible for UPSC Advt. 11/2026)</option>
                  <option value="5+ Years">5+ Years (Active Bar Practitioner)</option>
                </select>
              </div>

              {/* Starting Combat Champion */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5 text-amber-400" />
                    <span>Select Starting Combat Champion *</span>
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono-code">Tier-2 Protected</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {CHAMPIONS.map((champ) => {
                    const isSelected = selectedChampion === champ.id;
                    return (
                      <button
                        key={champ.id}
                        type="button"
                        onClick={() => setSelectedChampion(champ.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 shadow-md shadow-amber-950/40'
                            : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-lg shrink-0">
                          {champ.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs text-white truncate flex items-center gap-1">
                            <span>{champ.name}</span>
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {champ.tacticalSkip.split('(')[0]}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data Collection Consent */}
              <div className="p-3 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-xs text-slate-300 space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-amber-500 bg-slate-900 border-slate-700 cursor-pointer"
                  />
                  <span className="text-[11px] text-slate-300 leading-relaxed font-medium">
                    I authorize <strong>Akash Sync Agent</strong> to record my contact details in the Aspirant Database for free legal coaching (₹0). I also accept the <strong>Statutory Fair Use Declaration</strong>. *
                  </span>
                </label>
                <div className="pt-2 border-t border-amber-500/10 text-[9.5px] text-slate-400 leading-relaxed font-mono-code">
                  LEGAL & TRADEMARK DECLARATION: All champion archetypes, technique names, lore, and visual sprites within the Akash Sync Agent platform are 100% original, transformative educational parodies and pedagogical heuristics created independently under Section 52 of the Indian Copyright Act, 1957. Zero commercial affiliation, sponsorship, or licensing exists with any Japanese media franchise, publishing house, or animation studio.
                </div>
              </div>

              {/* RPG PRESS START BUTTON */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm tracking-wider shadow-2xl shadow-amber-500/30 flex items-center justify-center gap-2.5 cursor-pointer transition-all disabled:opacity-50 uppercase"
              >
                {isSubmitting ? (
                  <span>INITIALIZING RPG ENGINE...</span>
                ) : (
                  <>
                    <Swords className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                    <span>PRESS START — ENTER CAMPAIGN</span>
                    <ArrowRight className="w-4 h-4 text-slate-950 stroke-[2.5]" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: ADMINISTRATOR SECURE LOGIN (STRICT ZERO AUTOFILL & GOOGLE VERIFICATION) */}
        {activeTab === 'admin' && (
          <div>
            <div className="mb-4 p-3 rounded-2xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400 space-y-1">
              <div className="text-amber-300 font-bold flex items-center gap-1.5 font-mono-code text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span>3-POINT VERIFICATION PROTOCOL</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Zero-Bypass Enforcement: To prevent unauthorized access, administrative privileges require your registered <strong>Admin ID</strong>, the <strong>Master Password</strong>, and <strong>Google Login Verification</strong>.
              </p>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              {/* 1. Admin Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>Point 1: Authorized Admin ID (Gmail) *</span>
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono-code">Zero Autofill</span>
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => handleAdminEmailChange(e.target.value)}
                  placeholder="Enter admin ID (e.g. chachajionly@gmail.com)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* 2. Admin Master Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                  <span>Point 2: Administrator Master Password *</span>
                </label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter Administrator Master Password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              {/* 3. Mandatory Google Login Verification Method */}
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span>Point 3: Google Login Verification Method *</span>
                  </span>
                  {googleVerified ? (
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>VERIFIED</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold">
                      REQUIRED
                    </span>
                  )}
                </div>

                {googleVerified ? (
                  <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="truncate">Google Account Confirmed: <strong>{adminEmail}</strong></span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGoogleVerified(false)}
                      className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer shrink-0"
                    >
                      Re-verify
                    </button>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!adminEmail.trim()) {
                          setError('Please enter your authorized Admin ID above before launching Google verification.');
                          return;
                        }
                        setError(null);
                        setGoogleModalOpen(true);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 border border-slate-300"
                    >
                      {/* Official Google Multicolor 'G' Icon */}
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                      </svg>
                      <span>Sign in with Google to Verify Identity</span>
                    </button>
                    <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                      This step securely verifies with Google that you own the authorized administrator Gmail account.
                    </p>
                  </div>
                )}
              </div>

              {/* Submit Admin Unlock Button */}
              <div>
                <button
                  type="submit"
                  disabled={!googleVerified || !adminEmail.trim() || !adminPassword.trim()}
                  className={`w-full py-3 px-6 rounded-2xl font-bold text-xs tracking-wide shadow-xl flex items-center justify-center gap-2 transition-all ${
                    !googleVerified || !adminEmail.trim() || !adminPassword.trim()
                      ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 cursor-pointer shadow-amber-500/25'
                  }`}
                >
                  <Database className="w-4 h-4" />
                  <span>Verify Credentials & Unlock Admin Console &rarr;</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Footer Disclaimer */}
        <div className="mt-5 pt-3.5 border-t border-slate-800/80 text-center text-[10px] text-slate-500 leading-normal">
          Non-Commercial Study Portal &bull; UPSC Advt. 11/2026 Directorate of Prosecution GNCTD &bull; DPDP Act 2023 Compliant
        </div>

        {/* Dedicated Google Verification Dialog */}
        <GoogleVerificationModal
          isOpen={googleModalOpen}
          expectedEmail={adminEmail}
          onClose={() => setGoogleModalOpen(false)}
          onVerified={handleGoogleVerified}
        />
      </motion.div>
    </div>
  );
};

export default FullScreenLockGateway;
