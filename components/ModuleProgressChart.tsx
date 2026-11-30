/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid, 
  ReferenceLine, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  Cell 
} from 'recharts';
import { 
  Award, 
  TrendingUp, 
  Target, 
  CheckCircle2, 
  Lock, 
  Swords, 
  Zap, 
  BarChart3, 
  Radar as RadarIcon,
  Sparkles,
  Info
} from 'lucide-react';
import { CURRICULUM_ARCS } from '../services/arcCurriculumData';

interface ModuleProgressChartProps {
  userArcScores: { [arcId: string]: { scorePercent: number; passed: boolean; unlocked: boolean } };
  isAdminUser: boolean;
  currentArcIndex: number;
  totalXP: number;
  onSelectLevel: (index: number) => void;
}

export const ModuleProgressChart: React.FC<ModuleProgressChartProps> = ({
  userArcScores,
  isAdminUser,
  currentArcIndex,
  totalXP,
  onSelectLevel,
}) => {
  const [chartView, setChartView] = useState<'bar' | 'radar'>('bar');
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null);

  // 1. Prepare Bar / Composed Chart Data across all 8 Criminal Law Modules
  const chartData = CURRICULUM_ARCS.map((arc, idx) => {
    const prog = userArcScores[arc.id] || { scorePercent: 0, passed: false, unlocked: idx === 0 || isAdminUser };
    const isUnlocked = isAdminUser || prog.unlocked;
    const isPassed = prog.passed;
    const score = isUnlocked ? (prog.scorePercent || 0) : 0;
    
    // Module short codes
    const shortNames = [
      'L1: BNS Exceptions',
      'L2: BNS Body Crimes',
      'L3: BNSS Remand (187)',
      'L4: BNSS Trial & Bail',
      'L5: BSA Digital (63)',
      'L6: PoCA Corruption',
      'L7: PMLA Economic',
      'L8: Transition (531)'
    ];

    const estimatedXP = isPassed ? 500 + Math.round(score * 2.5) : (isUnlocked && score > 0 ? Math.round(score * 2) : 0);

    return {
      index: idx,
      levelId: arc.id,
      levelNumber: arc.arcNumber,
      levelLabel: `L${arc.arcNumber}`,
      name: shortNames[idx] || `L${arc.arcNumber}`,
      fullTitle: arc.title,
      subjectBadge: arc.subjectBadge,
      score: score,
      passTarget: 80, // Standard 80% passing floor
      status: isPassed ? 'Cleared' : isUnlocked ? 'In Progress' : 'Locked',
      isUnlocked,
      isPassed,
      xp: estimatedXP,
      fillColor: isPassed ? '#ef4444' : isUnlocked ? '#ffffff' : '#27272a',
    };
  });

  // Calculate high-level summary KPIs
  const passedCount = chartData.filter(d => d.isPassed).length;
  const attemptedCount = chartData.filter(d => d.score > 0).length;
  const avgScore = attemptedCount > 0
    ? Math.round(chartData.reduce((acc, d) => acc + (d.score > 0 ? d.score : 0), 0) / attemptedCount)
    : 0;
  const overallCompletionPercent = Math.round((passedCount / 8) * 100);

  // 2. Prepare Radar Chart Data for 5 Core Criminal Law Domains
  const radarData = [
    {
      domain: 'Substantive Penal (BNS)',
      aspirantMastery: Math.max(chartData[0].score, chartData[1].score),
      benchmarkCutoff: 80,
      fullMark: 100
    },
    {
      domain: 'Criminal Procedure (BNSS)',
      aspirantMastery: Math.max(chartData[2].score, chartData[3].score),
      benchmarkCutoff: 80,
      fullMark: 100
    },
    {
      domain: 'Evidence & Digital Proof (BSA)',
      aspirantMastery: chartData[4].score,
      benchmarkCutoff: 80,
      fullMark: 100
    },
    {
      domain: 'Anti-Corruption & Vigilance',
      aspirantMastery: chartData[5].score,
      benchmarkCutoff: 80,
      fullMark: 100
    },
    {
      domain: 'Special & Economic Statutes',
      aspirantMastery: Math.max(chartData[6].score, chartData[7].score),
      benchmarkCutoff: 80,
      fullMark: 100
    }
  ];

  // Custom Tooltip for Recharts
  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-zinc-950/95 border border-red-500/40 rounded-xl p-3 shadow-2xl backdrop-blur-md text-xs font-sans max-w-xs z-50">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-1.5 mb-2">
            <span className="font-bold text-white font-mono-code">{data.fullTitle}</span>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono-code font-bold ${
              data.isPassed 
                ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                : data.isUnlocked 
                ? 'bg-zinc-800 text-white border border-zinc-700' 
                : 'bg-zinc-900 text-zinc-500'
            }`}>
              {data.status}
            </span>
          </div>

          <div className="space-y-1 text-zinc-300">
            <div className="flex justify-between items-center">
              <span>Domain:</span>
              <span className="text-white font-medium">{data.subjectBadge}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Aspirant Score:</span>
              <span className={`font-mono-code font-bold ${data.score >= 80 ? 'text-white font-extrabold' : data.score > 0 ? 'text-red-400' : 'text-zinc-500'}`}>
                {data.isUnlocked ? `${data.score}%` : 'Fog of War (Locked)'}
              </span>
            </div>
            <div className="flex justify-between items-center text-zinc-400">
              <span>Passing Target:</span>
              <span className="font-mono-code text-red-400 font-semibold">80% Floor</span>
            </div>
            <div className="flex justify-between items-center text-zinc-400">
              <span>Module Ki XP:</span>
              <span className="font-mono-code text-zinc-200 font-bold">+{data.xp} XP</span>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-zinc-800/80 text-[10px] text-red-400 italic flex items-center gap-1">
            <Zap className="w-3 h-3 shrink-0" />
            <span>Click bar to jump directly into Level {data.levelNumber}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full rounded-3xl border border-red-500/30 bg-[#0B0D14]/90 p-4 sm:p-6 backdrop-blur-xl shadow-2xl relative overflow-hidden transition-all">
      {/* Ambient background glow matching the cyber court palette */}
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-zinc-700/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header with Title and Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-zinc-800/80 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-semibold">
              <TrendingUp className="w-3.5 h-3.5 text-red-400" />
              <span>Real-Time Recharts Analytics</span>
            </span>
            <span className="text-xs text-zinc-400 font-mono-code">
              UPSC 80% Cutoff Benchmark
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-serif-legal text-white flex items-center gap-2">
            <span>Criminal Law Module Progression</span>
          </h2>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-800 p-1 rounded-2xl shrink-0 self-start md:self-auto">
          <button
            onClick={() => setChartView('bar')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              chartView === 'bar'
                ? 'bg-gradient-to-r from-red-600/40 to-red-800/40 border border-red-500/50 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Modules (8 Levels)</span>
          </button>
          <button
            onClick={() => setChartView('radar')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              chartView === 'radar'
                ? 'bg-gradient-to-r from-red-600/40 to-red-800/40 border border-red-500/50 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <RadarIcon className="w-3.5 h-3.5" />
            <span>Domain Radar</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {/* Metric 1 */}
        <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-3">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span>Modules Cleared</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold font-mono-code text-white">{passedCount}</span>
            <span className="text-xs text-zinc-400 font-mono-code">/ 8</span>
          </div>
          <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div 
              className="bg-red-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${overallCompletionPercent}%` }}
            />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-3">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span>Average Duel Score</span>
            <Award className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold font-mono-code text-white">
              {avgScore}%
            </span>
            <span className="text-[10px] text-zinc-400 font-mono-code">
              {avgScore >= 80 ? 'Target Met' : 'Pass floor: 80%'}
            </span>
          </div>
          <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div 
              className="bg-red-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, avgScore)}%` }}
            />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-3">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span>Total Campaign XP</span>
            <Zap className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold font-mono-code text-white">
              {totalXP.toLocaleString()}
            </span>
            <span className="text-[10px] text-red-400 font-mono-code">XP</span>
          </div>
          <span className="text-[10px] text-zinc-400 block mt-1 truncate">
            Level + Mission + Battle Ki
          </span>
        </div>

        {/* Metric 4 */}
        <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-3">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-1">
            <span>Curriculum Mastery</span>
            <Target className="w-3.5 h-3.5 text-zinc-300" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-bold font-mono-code text-white">
              {overallCompletionPercent}%
            </span>
            <span className="text-[10px] text-zinc-400 font-mono-code">
              {overallCompletionPercent === 100 ? 'Sovereign' : 'In Ascent'}
            </span>
          </div>
          <span className="text-[10px] text-zinc-400 block mt-1 truncate">
            {8 - passedCount} Modules remaining
          </span>
        </div>
      </div>

      {/* Main Chart Canvas Area */}
      <div className="w-full h-72 sm:h-80 select-none">
        {chartView === 'bar' ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 20, right: 15, left: -15, bottom: 25 }}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload.length) {
                  const clickedIndex = e.activePayload[0].payload.index;
                  onSelectLevel(clickedIndex);
                }
              }}
            >
              <defs>
                {/* Gradient for Cleared / Passed */}
                <linearGradient id="passedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#991b1b" stopOpacity={0.7} />
                </linearGradient>
                {/* Gradient for In-Progress */}
                <linearGradient id="activeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#a1a1aa" stopOpacity={0.7} />
                </linearGradient>
                {/* Gradient for Locked */}
                <linearGradient id="lockedGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#27272a" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#18181b" stopOpacity={0.4} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />

              <XAxis 
                dataKey="levelLabel" 
                stroke="#52525b" 
                tick={{ fill: '#a1a1aa', fontSize: 11, fontFamily: 'monospace' }}
                interval={0}
              />
              <YAxis 
                domain={[0, 100]} 
                stroke="#52525b" 
                tick={{ fill: '#a1a1aa', fontSize: 11, fontFamily: 'monospace' }}
                ticks={[0, 25, 50, 75, 80, 100]}
              />

              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(239, 68, 68, 0.08)' }} />

              {/* 80% Minimum Passing Floor Target Line */}
              <ReferenceLine 
                y={80} 
                stroke="#ffffff" 
                strokeDasharray="4 4" 
                label={{ 
                  value: '80% Pass Floor', 
                  fill: '#ffffff', 
                  position: 'right', 
                  fontSize: 10,
                  fontFamily: 'monospace',
                  offset: 5
                }} 
              />

              {/* Module Progression Bars */}
              <Bar 
                dataKey="score" 
                name="Aspirant Score %" 
                radius={[8, 8, 2, 2]} 
                maxBarSize={48}
              >
                {chartData.map((entry, index) => {
                  const isCurrentActive = index === currentArcIndex;
                  return (
                    <Cell 
                       key={`cell-${index}`} 
                      fill={
                        entry.isPassed 
                          ? 'url(#passedGradient)' 
                          : entry.isUnlocked 
                          ? 'url(#activeGradient)' 
                          : 'url(#lockedGradient)'
                      }
                      stroke={isCurrentActive ? '#ffffff' : entry.isPassed ? '#f87171' : entry.isUnlocked ? '#ffffff' : '#3f3f46'}
                      strokeWidth={isCurrentActive ? 2 : 1}
                      className="cursor-pointer transition-all hover:opacity-90"
                    />
                  );
                })}
              </Bar>

              {/* Benchmark Reference Curve */}
              <Line 
                type="monotone" 
                dataKey="passTarget" 
                name="80% Benchmark Line" 
                stroke="#ffffff" 
                strokeWidth={1.5}
                dot={false}
                activeDot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid stroke="#27272a" />
              <PolarAngleAxis 
                dataKey="domain" 
                stroke="#a1a1aa" 
                tick={{ fill: '#e4e4e7', fontSize: 10, fontWeight: 600 }}
              />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                stroke="#52525b" 
                tick={{ fill: '#71717a', fontSize: 9 }}
              />
              <Radar
                name="Delhi APP 80% Benchmark"
                dataKey="benchmarkCutoff"
                stroke="#ffffff"
                fill="#ffffff"
                fillOpacity={0.15}
                strokeDasharray="3 3"
              />
              <Radar
                name="Your Current Mastery"
                dataKey="aspirantMastery"
                stroke="#ef4444"
                fill="#ef4444"
                fillOpacity={0.4}
              />
              <Legend 
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                formatter={(value) => <span className="text-zinc-300 font-medium">{value}</span>}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#090a0f', 
                  borderColor: '#ef4444', 
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '12px'
                }} 
              />
            </RadarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Interactive Legend & Level Pills */}
      <div className="pt-4 mt-2 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" />
            <span className="text-red-300 font-medium">Cleared (≥80%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-white inline-block" />
            <span className="text-white font-medium">In-Progress Level</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-zinc-700 inline-block" />
            <span className="text-zinc-400">Fog of War (Locked)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 border-b-2 border-dashed border-white inline-block" />
            <span className="text-white">80% Passing Floor</span>
          </div>
        </div>

        <div className="text-[11px] text-zinc-400 font-mono-code flex items-center gap-1.5">
          <Info className="w-3 h-3 text-red-400" />
          <span>Interactive: Click bars or modules to practice</span>
        </div>
      </div>
    </div>
  );
};

export default ModuleProgressChart;
