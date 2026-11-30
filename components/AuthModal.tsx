/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  User, 
  Mail, 
  KeyRound, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Database,
  RefreshCw
} from 'lucide-react';
import { loginAsAdmin, loginAsAspirant, AUTHORIZED_ADMIN_EMAILS } from '../services/aspirantStorage';
import GoogleVerificationModal from './GoogleVerificationModal';
import { AuthUser } from '../types';

interface AuthModalProps {
  initialTab?: 'user' | 'admin';
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ initialTab = 'user', onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState<'user' | 'admin'>(initialTab);
  
  // User login states
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  
  // Admin login states (STRICT ZERO-AUTOFILL)
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPasskey, setAdminPasskey] = useState('');
  const [googleVerified, setGoogleVerified] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  
  const [error, setError] = useState<string | null>(null);

  const handleUserLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!userEmail.trim() || !userEmail.includes('@')) {
      setError('Please provide a valid Gmail / email address.');
      return;
    }
    const res = loginAsAspirant(userEmail, userName);
    if (!res.success || !res.user) {
      setError(res.message || 'Login failed.');
      return;
    }
    onSuccess(res.user);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!adminEmail.trim()) {
      setError('Please enter your authorized Admin ID (Gmail address).');
      return;
    }

    if (!adminPasskey.trim()) {
      setError('Please enter the Admin Master Password.');
      return;
    }

    if (!googleVerified) {
      setError('Google Verification Required: You must verify your Google account using the Google login verification method below.');
      return;
    }

    const res = loginAsAdmin(adminEmail, adminPasskey, googleVerified);
    if (!res.success) {
      setError(res.message);
      return;
    }
    if (res.user) {
      onSuccess(res.user);
    }
  };

  const handleGoogleVerified = (verifiedEmail: string) => {
    setGoogleVerified(true);
    setGoogleModalOpen(false);
    setError(null);
  };

  const handleAdminEmailChange = (newEmail: string) => {
    setAdminEmail(newEmail);
    // Reset Google verification if email changes
    if (googleVerified) {
      setGoogleVerified(false);
    }
  };

  const handleQuickUserFill = (email: string, name: string) => {
    setUserEmail(email);
    setUserName(name);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md rounded-3xl border border-amber-500/30 bg-slate-950 p-6 md:p-8 shadow-2xl text-white overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Tab Toggle */}
        <div className="flex rounded-xl bg-slate-900 p-1 mb-6 border border-slate-800">
          <button
            onClick={() => { setActiveTab('user'); setError(null); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'user'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Aspirant Login</span>
          </button>
          <button
            onClick={() => { setActiveTab('admin'); setError(null); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'admin'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin Secure Login</span>
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs mb-4 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {activeTab === 'user' ? (
          <div>
            <div className="mb-4">
              <h3 className="text-xl font-bold font-serif-legal text-white">
                Aspirant Study Portal Login
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Access your personalized criminal law chapter progress tracker, what is completed, and what is left.
              </p>
            </div>

            <form onSubmit={handleUserLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name (Optional)
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. Adv. Rahul Sharma"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Gmail / Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="your.email@gmail.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Login & Load My Chapter Tracker</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="pt-2 text-[11px] text-slate-400 text-center">
                <span>Quick demo fill: </span>
                <button
                  type="button"
                  onClick={() => handleQuickUserFill('rahul.sharma@gmail.com', 'Rahul Sharma')}
                  className="text-amber-400 underline hover:text-amber-300 ml-1 cursor-pointer"
                >
                  Rahul Sharma (Candidate APP-2024-001)
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div className="text-slate-300 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Student Privacy Protection:</span>
                </div>
                <p>
                  As an aspirant, your study space is 100% focused on legal education. Administrative databases and other candidates' records are strictly confidential and inaccessible to users.
                </p>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <div className="mb-4">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-mono-code mb-2">
                <Lock className="w-3 h-3" />
                <span>Restricted Administrator Access</span>
              </div>
              <h3 className="text-xl font-bold font-serif-legal text-white">
                Admin Control Login
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Authorized for designated administrators only (e.g. <span className="text-amber-300 font-mono-code">chachajionly@gmail.com</span>) to inspect tracking sheet cells, leads, and webhooks.
              </p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                  <span>Authorized Admin ID (Gmail) *</span>
                  <span className="text-[10px] text-amber-400 font-normal">Zero Autofill Enforced</span>
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => handleAdminEmailChange(e.target.value)}
                  placeholder="Enter admin ID (e.g. chachajionly@gmail.com)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Admin Master Password *
                </label>
                <input
                  type="password"
                  required
                  value={adminPasskey}
                  onChange={(e) => setAdminPasskey(e.target.value)}
                  placeholder="Enter administrator master password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Mandatory Google Login Verification Method */}
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                    <span>Google Login Verification Method</span>
                  </span>
                  {googleVerified ? (
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>VERIFIED</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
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
                      <span>Sign in with Google to Verify</span>
                    </button>
                    <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                      Zero-Bypass: Administrative authorization strictly checks identity with Google before opening tracking tools.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <button
                  type="submit"
                  disabled={!googleVerified || !adminEmail.trim() || !adminPasskey.trim()}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 ${
                    !googleVerified || !adminEmail.trim() || !adminPasskey.trim()
                      ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 cursor-pointer shadow-amber-500/20'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Verify All 3 Credentials & Open Sheet</span>
                </button>
              </div>
            </form>
          </div>
        )}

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

export default AuthModal;
