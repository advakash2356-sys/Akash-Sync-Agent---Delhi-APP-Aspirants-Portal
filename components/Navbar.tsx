/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Scale, BookOpen, Database, Menu, X, User, Lock, LogOut, CheckCircle2, Sparkles } from 'lucide-react';
import { AuthUser } from '../types';
import { isAdmin } from '../services/aspirantStorage';

interface NavbarProps {
  currentUser: AuthUser | null;
  onOpenAuth: (tab: 'user' | 'admin') => void;
  onLogout: () => void;
  onOpenSheet: () => void;
  onOpenWhisMatrix: () => void;
  onScrollTo: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentUser, 
  onOpenAuth, 
  onLogout, 
  onOpenSheet, 
  onOpenWhisMatrix, 
  onScrollTo 
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const userIsAdmin = isAdmin(currentUser);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onScrollTo(id);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-[#0B0F19]/90 backdrop-blur-md border-b border-amber-500/20 px-4 md:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-amber-500/20">
            <Scale className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="text-sm md:text-base font-bold font-serif-legal text-white group-hover:text-amber-300 transition-colors flex items-center gap-2">
              <span>AKASH SYNC AGENT</span>
              <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ₹0 FREE
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono-code">
              Delhi APP Free Aspirants Portal (Advt. 11/2026)
            </div>
          </div>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-300">
          <button 
            onClick={() => handleNavClick('advocates')} 
            className="hover:text-amber-300 transition-colors cursor-pointer bg-transparent"
          >
            Advocates Cadre
          </button>
          <button 
            onClick={() => handleNavClick('study-tracker')} 
            className="hover:text-amber-300 transition-colors cursor-pointer bg-transparent text-amber-300"
          >
            Syllabus Tracker
          </button>
          <button 
            onClick={() => handleNavClick('mental-models')} 
            className="hover:text-amber-300 transition-colors cursor-pointer bg-transparent"
          >
            Anime Mental Models
          </button>
          <button 
            onClick={() => handleNavClick('statutory-engine')} 
            className="hover:text-amber-300 transition-colors cursor-pointer bg-transparent"
          >
            Section 531 BNSS Engine
          </button>
          <button 
            onClick={() => handleNavClick('register')} 
            className="hover:text-amber-300 transition-colors cursor-pointer bg-transparent"
          >
            Register
          </button>
        </div>

        {/* Right CTA Actions */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* User state */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              {userIsAdmin ? (
                <>
                  <button
                    onClick={onOpenSheet}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-amber-500/30 transition-all"
                  >
                    <Database className="w-3.5 h-3.5 text-amber-400" />
                    <span>Admin Sheet DB</span>
                  </button>
                  <span className="text-[11px] font-mono-code text-amber-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                    Admin
                  </span>
                </>
              ) : (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200">
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-semibold truncate max-w-[120px]">{currentUser.name}</span>
                  {currentUser.candidateId && (
                    <span className="text-[10px] font-mono-code text-amber-300">({currentUser.candidateId})</span>
                  )}
                </div>
              )}

              <button
                onClick={onLogout}
                title="Log out and re-lock portal"
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-red-950/60 border border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-300 cursor-pointer flex items-center gap-1.5 transition-all text-xs font-semibold"
              >
                <span>🚪</span>
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('user')}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>Student Login</span>
              </button>

              <button
                onClick={() => onOpenAuth('admin')}
                className="p-1.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-amber-300 text-xs cursor-pointer"
                title="Admin Access"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            onClick={onOpenWhisMatrix}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>Statutory Matrix</span>
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-slate-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-3 pt-3 border-t border-slate-800 space-y-3 pb-3">
          <button 
            onClick={() => handleNavClick('study-tracker')}
            className="block w-full text-left py-1 text-sm text-amber-300 font-semibold"
          >
            My Syllabus Tracker (Chapters Done vs Left)
          </button>
          <button 
            onClick={() => handleNavClick('mental-models')}
            className="block w-full text-left py-1 text-sm text-slate-200 font-semibold"
          >
            Anime Mental Models
          </button>
          <button 
            onClick={() => handleNavClick('statutory-engine')}
            className="block w-full text-left py-1 text-sm text-slate-200 font-semibold"
          >
            Section 531 BNSS Transition Engine
          </button>
          <button 
            onClick={() => handleNavClick('register')}
            className="block w-full text-left py-1 text-sm text-slate-200 font-semibold"
          >
            Free Registration Form
          </button>

          <div className="pt-2 flex flex-col gap-2">
            {currentUser ? (
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                <span>Logged in as <strong>{currentUser.name}</strong></span>
                <button onClick={onLogout} className="px-3 py-1 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-semibold flex items-center gap-1 cursor-pointer">
                  <span>🚪</span>
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { setMobileMenuOpen(false); onOpenAuth('user'); }}
                  className="py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>Student Login</span>
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); onOpenAuth('admin'); }}
                  className="py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 font-semibold flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Access</span>
                </button>
              </div>
            )}

            {userIsAdmin && (
              <button
                onClick={() => { setMobileMenuOpen(false); onOpenSheet(); }}
                className="w-full py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-xs text-amber-300 font-bold flex items-center justify-center gap-2"
              >
                <Database className="w-4 h-4 text-amber-400" />
                <span>Open Aspirants Sheet DB (Admin)</span>
              </button>
            )}

            <button
              onClick={() => { setMobileMenuOpen(false); onOpenWhisMatrix(); }}
              className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Open Top 1% Statutory Matrix</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
