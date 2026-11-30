/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Scale, ShieldCheck, Sparkles, Award, CheckCircle2 } from 'lucide-react';

export const LawyerAdvocatesVisual: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [activeSpeechIndex, setActiveSpeechIndex] = useState(0);

  const quotes = [
    {
      speaker: 'Prosecution Creed',
      text: '“A Public Prosecutor is not a partisan advocate for conviction, but a minister of justice upholding truth.”',
      citation: 'Supreme Court of India (Shiv Nandan Paswan)'
    },
    {
      speaker: 'Satyameva Jayate',
      text: '“Stand firm at the bar. Defend the innocent, prosecute the guilty, protect the Constitution.”',
      citation: 'Directorate of Prosecution GNCTD Motto'
    },
    {
      speaker: 'BNSS 2023 Directive',
      text: '“Speedy trial, digitized forensics, and unyielding statutory rigor. The new criminal law cadre is here.”',
      citation: 'Delhi APP Cadre Charter'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSpeechIndex((prev) => (prev + 1) % quotes.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [quotes.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 to 1
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 to 1
    setMousePos({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0, y: 0 });
  };

  // Pupil offsets in pixels
  const pupilOffsetX = mousePos.x * 4.5;
  const pupilOffsetY = mousePos.y * 3.5;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-4xl mx-auto rounded-3xl overflow-hidden border border-amber-500/30 bg-gradient-to-b from-[#0F172A] via-[#090D16] to-[#04070D] shadow-2xl shadow-amber-950/20 p-6 md:p-10 select-none"
    >
      {/* Background Architectural Columns & Scales Aura */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          {/* Neoclassical High Court Pillars */}
          <line x1="8%" y1="0" x2="8%" y2="100%" stroke="#D97706" strokeWidth="2" strokeDasharray="6 6" />
          <line x1="16%" y1="0" x2="16%" y2="100%" stroke="#D97706" strokeWidth="1" />
          <line x1="84%" y1="0" x2="84%" y2="100%" stroke="#D97706" strokeWidth="1" />
          <line x1="92%" y1="0" x2="92%" y2="100%" stroke="#D97706" strokeWidth="2" strokeDasharray="6 6" />
          {/* Radial arch */}
          <circle cx="50%" cy="30%" r="320" fill="none" stroke="rgba(245, 158, 11, 0.15)" strokeWidth="2" />
          <circle cx="50%" cy="30%" r="420" fill="none" stroke="rgba(245, 158, 11, 0.08)" strokeWidth="1" />
        </svg>
      </div>

      {/* Golden Aura Glow */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Badge */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 pb-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-mono-code uppercase tracking-wider text-amber-400 font-semibold flex items-center gap-1.5">
              <span>Delhi High Court & Subordinate Criminal Courts Cadre</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-[11px] text-slate-400">Directorate of Prosecution • GNCTD UPSC Delhi APP Aspirant Portal</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>₹0 Free Open Access</span>
          </span>
          <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 border border-amber-500/30 text-amber-300">
            DPDP Act 2023 Verified
          </span>
        </div>
      </div>

      {/* Main Advocates Artwork Section */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Left / Center: Interactive SVG of Male and Female Advocates in Black Robes and Advocate Bands */}
        <div className="md:col-span-7 flex flex-col items-center">
          <div className="relative w-full max-w-[420px] aspect-[4/3] flex items-center justify-center">
            {/* SVG Illustration of Advocates */}
            <svg
              viewBox="0 0 600 450"
              className="w-full h-full drop-shadow-2xl overflow-visible"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="robeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="50%" stopColor="#0F172A" />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>
                <linearGradient id="goldAccent" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
                <linearGradient id="skinToneFemale" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#E0AC69" />
                  <stop offset="100%" stopColor="#C68642" />
                </linearGradient>
                <linearGradient id="skinToneMale" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#D89D63" />
                  <stop offset="100%" stopColor="#B87333" />
                </linearGradient>
                <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="8" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Central Scales of Justice in Background */}
              <g transform="translate(300, 110)" opacity="0.35">
                <line x1="0" y1="-50" x2="0" y2="90" stroke="#F59E0B" strokeWidth="4" />
                <line x1="-80" y1="-25" x2="80" y2="-25" stroke="#F59E0B" strokeWidth="3" />
                {/* Left pan */}
                <line x1="-80" y1="-25" x2="-100" y2="25" stroke="#F59E0B" strokeWidth="1.5" />
                <line x1="-80" y1="-25" x2="-60" y2="25" stroke="#F59E0B" strokeWidth="1.5" />
                <path d="M -110 25 Q -80 45 -50 25 Z" fill="#F59E0B" opacity="0.6" />
                {/* Right pan */}
                <line x1="80" y1="-25" x2="60" y2="25" stroke="#F59E0B" strokeWidth="1.5" />
                <line x1="80" y1="-25" x2="100" y2="25" stroke="#F59E0B" strokeWidth="1.5" />
                <path d="M 50 25 Q 80 45 110 25 Z" fill="#F59E0B" opacity="0.6" />
                <circle cx="0" cy="-50" r="10" fill="#F59E0B" />
              </g>

              {/* ========================================================
                  MALE ADVOCATE (Left side)
                  ======================================================== */}
              <g transform="translate(190, 80)">
                {/* Body / Black Advocate Robe / Coat */}
                <path
                  d="M -70 200 L -60 120 L -30 85 L 0 95 L 30 85 L 60 120 L 70 200 L 80 320 L -80 320 Z"
                  fill="url(#robeGrad)"
                  stroke="#334155"
                  strokeWidth="2"
                />
                {/* Robe Collar & Lapels */}
                <path d="M -30 85 L -15 140 L 0 115 L 15 140 L 30 85 Z" fill="#020617" stroke="#475569" strokeWidth="1.5" />
                
                {/* Crisp White Shirt Collar */}
                <polygon points="-25,85 0,110 25,85 0,78" fill="#F8FAFC" />
                
                {/* Indian Advocate White Neck Bands (Double Tabs) */}
                <g transform="translate(0, 102)">
                  <rect x="-11" y="0" width="9" height="42" fill="#FFFFFF" rx="1" stroke="#CBD5E1" strokeWidth="0.8" />
                  <rect x="2" y="0" width="9" height="42" fill="#FFFFFF" rx="1" stroke="#CBD5E1" strokeWidth="0.8" />
                  <line x1="-11" y1="42" x2="-2" y2="42" stroke="#94A3B8" strokeWidth="1.5" />
                  <line x1="2" y1="42" x2="11" y2="42" stroke="#94A3B8" strokeWidth="1.5" />
                </g>

                {/* Neck */}
                <rect x="-14" y="60" width="28" height="28" fill="url(#skinToneMale)" rx="3" />

                {/* Head & Face */}
                <path
                  d="M -32 25 C -32 -20, 32 -20, 32 25 C 32 60, 20 72, 0 74 C -20 72, -32 60, -32 25 Z"
                  fill="url(#skinToneMale)"
                />

                {/* Hair (Professional, Neat Lawyer Cut) */}
                <path
                  d="M -35 15 C -35 -28, 35 -30, 35 12 C 30 -15, 10 -22, -15 -18 C -30 -14, -32 -5, -35 15 Z"
                  fill="#0F172A"
                />

                {/* Eyebrows (Focused & Resolute) */}
                <path d="M -24 16 Q -14 12 -6 15" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />
                <path d="M 6 15 Q 14 12 24 16" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" fill="none" />

                {/* Left Eye Sclera & Iris with Interactive Pupil tracking */}
                <ellipse cx="-15" cy="24" rx="7" ry="4" fill="#FFFFFF" />
                <ellipse
                  cx={-15 + pupilOffsetX}
                  cy={24 + pupilOffsetY}
                  rx="3.2"
                  ry="3.2"
                  fill="#1E293B"
                />
                <circle cx={-15 + pupilOffsetX + 1} cy={24 + pupilOffsetY - 1} r="1" fill="#FFFFFF" />

                {/* Right Eye Sclera & Iris with Interactive Pupil tracking */}
                <ellipse cx="15" cy="24" rx="7" ry="4" fill="#FFFFFF" />
                <ellipse
                  cx={15 + pupilOffsetX}
                  cy={24 + pupilOffsetY}
                  rx="3.2"
                  ry="3.2"
                  fill="#1E293B"
                />
                <circle cx={15 + pupilOffsetX + 1} cy={24 + pupilOffsetY - 1} r="1" fill="#FFFFFF" />

                {/* Nose */}
                <path d="M 0 20 L -2 36 L 4 36" stroke="#8D5B28" strokeWidth="1.8" strokeLinecap="round" fill="none" />

                {/* Mouth - Confident, Righteous Slight Smile */}
                <path d="M -11 50 Q 0 54 11 50" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" fill="none" />

                {/* Advocate Lapel Gold Pin / Scales */}
                <circle cx="-38" cy="120" r="5" fill="#F59E0B" />
                <path d="M -40 120 L -36 120 M -38 117 L -38 123" stroke="#000" strokeWidth="1" />
              </g>

              {/* ========================================================
                  FEMALE ADVOCATE (Right side)
                  ======================================================== */}
              <g transform="translate(410, 80)">
                {/* Body / Black Advocate Robe / Coat */}
                <path
                  d="M -65 200 L -55 120 L -28 85 L 0 95 L 28 85 L 55 120 L 65 200 L 75 320 L -75 320 Z"
                  fill="url(#robeGrad)"
                  stroke="#334155"
                  strokeWidth="2"
                />
                {/* Robe Collar & Lapels */}
                <path d="M -28 85 L -13 140 L 0 115 L 13 140 L 28 85 Z" fill="#020617" stroke="#475569" strokeWidth="1.5" />
                
                {/* Crisp White Shirt Collar */}
                <polygon points="-24,85 0,110 24,85 0,78" fill="#F8FAFC" />
                
                {/* Indian Advocate White Neck Bands (Double Tabs) */}
                <g transform="translate(0, 102)">
                  <rect x="-10" y="0" width="8.5" height="40" fill="#FFFFFF" rx="1" stroke="#CBD5E1" strokeWidth="0.8" />
                  <rect x="2" y="0" width="8.5" height="40" fill="#FFFFFF" rx="1" stroke="#CBD5E1" strokeWidth="0.8" />
                  <line x1="-10" y1="40" x2="-1.5" y2="40" stroke="#94A3B8" strokeWidth="1.5" />
                  <line x1="2" y1="40" x2="10.5" y2="40" stroke="#94A3B8" strokeWidth="1.5" />
                </g>

                {/* Neck */}
                <rect x="-12" y="60" width="24" height="28" fill="url(#skinToneFemale)" rx="3" />

                {/* Head & Face */}
                <path
                  d="M -30 25 C -30 -18, 30 -18, 30 25 C 30 58, 18 70, 0 72 C -18 70, -30 58, -30 25 Z"
                  fill="url(#skinToneFemale)"
                />

                {/* Hair (Professional Advocate Bun & Graceful Framing) */}
                <path
                  d="M -34 25 C -36 -28, 36 -28, 34 25 C 38 10, 36 -10, 15 -24 C -10 -26, -34 -10, -34 25 Z"
                  fill="#090D16"
                />
                <circle cx="0" cy="-26" r="14" fill="#090D16" />

                {/* Eyebrows (Determined & Sharp) */}
                <path d="M -23 16 Q -13 11 -5 14" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                <path d="M 5 14 Q 13 11 23 16" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" fill="none" />

                {/* Left Eye Sclera & Iris with Interactive Pupil tracking */}
                <ellipse cx="-14" cy="24" rx="7" ry="4.2" fill="#FFFFFF" />
                <ellipse
                  cx={-14 + pupilOffsetX}
                  cy={24 + pupilOffsetY}
                  rx="3.2"
                  ry="3.2"
                  fill="#1E293B"
                />
                <circle cx={-14 + pupilOffsetX + 1} cy={24 + pupilOffsetY - 1} r="1" fill="#FFFFFF" />

                {/* Right Eye Sclera & Iris with Interactive Pupil tracking */}
                <ellipse cx="14" cy="24" rx="7" ry="4.2" fill="#FFFFFF" />
                <ellipse
                  cx={14 + pupilOffsetX}
                  cy={24 + pupilOffsetY}
                  rx="3.2"
                  ry="3.2"
                  fill="#1E293B"
                />
                <circle cx={14 + pupilOffsetX + 1} cy={24 + pupilOffsetY - 1} r="1" fill="#FFFFFF" />

                {/* Nose */}
                <path d="M 0 19 L -1.5 35 L 3.5 35" stroke="#92400E" strokeWidth="1.6" strokeLinecap="round" fill="none" />

                {/* Mouth - Poised, Righteous Conviction */}
                <path d="M -10 50 Q 0 54 10 50" stroke="#881337" strokeWidth="2.2" strokeLinecap="round" fill="none" />

                {/* Advocate Lapel Gold Pin / Ashoka Emblem */}
                <circle cx="36" cy="120" r="5" fill="#F59E0B" />
                <path d="M 34 120 L 38 120 M 36 117 L 36 123" stroke="#000" strokeWidth="1" />
              </g>

              {/* Lower Foreground Banner: "DIRECTORATE OF PROSECUTION" */}
              <g transform="translate(300, 420)">
                <rect x="-190" y="-22" width="380" height="34" rx="17" fill="#0B132B" stroke="#D97706" strokeWidth="1.5" />
                <text x="0" y="0" textAnchor="middle" fill="#F59E0B" fontSize="13" fontWeight="bold" letterSpacing="2.5" fontFamily="'Cinzel', serif">
                  सत्यमेव जयते • UPHOLDING RIGHTEOUSNESS
                </text>
              </g>
            </svg>

            {/* Motivational Live Eye Tracking Indicator Pill */}
            <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md border border-amber-500/30 rounded-full px-3 py-1 flex items-center gap-1.5 text-[10px] text-amber-300 font-mono-code">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>Eyes of Justice Active • Watching the Evidence</span>
            </div>
          </div>
        </div>

        {/* Right Column: Motivational Message & Examination Focus */}
        <div className="md:col-span-5 flex flex-col justify-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span>Delhi Assistant Public Prosecutor (GNCTD)</span>
          </div>

          <h3 className="text-xl md:text-2xl font-bold font-serif-legal text-white leading-tight">
            Stand for the State. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-amber-200">
              Prosecute with Absolute Honor.
            </span>
          </h3>

          {/* Rotating Prosecution Creed Box */}
          <motion.div
            key={activeSpeechIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/20 backdrop-blur-md relative"
          >
            <div className="text-[11px] font-mono-code uppercase text-amber-400 tracking-wider font-semibold mb-1 flex items-center justify-between">
              <span>{quotes[activeSpeechIndex].speaker}</span>
              <span className="text-[10px] text-slate-500">Doctrine #{activeSpeechIndex + 1}</span>
            </div>
            <p className="text-sm text-slate-200 italic mb-2">
              {quotes[activeSpeechIndex].text}
            </p>
            <div className="text-[11px] text-amber-400/80 font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>{quotes[activeSpeechIndex].citation}</span>
            </div>
          </motion.div>

          <div className="space-y-2 pt-1 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              <span><strong>3+ Years Bar Standing:</strong> Strategic guidance for both eligible advocates and emerging aspirants.</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <span><strong>Statutory Transition:</strong> Master IPC → BNS 2023, CrPC → BNSS 2023, IEA → BSA 2023.</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
              <span><strong>Free Architecture:</strong> Research Notebooks, Apps Script DB, and Peer Collective at ₹0 cost.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LawyerAdvocatesVisual;
