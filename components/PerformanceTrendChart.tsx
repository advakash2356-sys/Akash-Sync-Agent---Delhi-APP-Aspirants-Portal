/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Performance Trend Visualization (Recharts)
 * Extends the MCQ session statistics view to visualize accuracy progression
 * across the last 5 combat sessions, highlighting peak INT (Legal Precision)
 * and AGI (Exam Speed) growth sessions.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { TrendingUp, Brain, Zap, Award } from 'lucide-react';
import {
  CombatSessionRecord,
  getLastFiveCombatSessions,
  COMBAT_SESSIONS_UPDATED_EVENT,
} from '../services/combatSessionStorage';

interface PerformanceTrendChartProps {
  userEmail?: string;
}

export const PerformanceTrendChart: React.FC<PerformanceTrendChartProps> = ({
  userEmail,
}) => {
  const [sessions, setSessions] = useState<CombatSessionRecord[]>(() =>
    getLastFiveCombatSessions(userEmail)
  );

  useEffect(() => {
    setSessions(getLastFiveCombatSessions(userEmail));
    const handleUpdate = () => {
      setSessions(getLastFiveCombatSessions(userEmail));
    };
    window.addEventListener(COMBAT_SESSIONS_UPDATED_EVENT, handleUpdate);
    return () => window.removeEventListener(COMBAT_SESSIONS_UPDATED_EVENT, handleUpdate);
  }, [userEmail]);

  const { peakIntSession, peakAgiSession, accuracyDelta } = useMemo(() => {
    if (sessions.length === 0) {
      return { peakIntSession: null, peakAgiSession: null, accuracyDelta: 0 };
    }
    const maxInt = sessions.reduce((best, s) => (s.intGain > best.intGain ? s : best), sessions[0]);
    const maxAgi = sessions.reduce((best, s) => (s.agiGain > best.agiGain ? s : best), sessions[0]);
    const delta =
      sessions.length >= 2
        ? sessions[sessions.length - 1].accuracy - sessions[0].accuracy
        : 0;
    return { peakIntSession: maxInt, peakAgiSession: maxAgi, accuracyDelta: delta };
  }, [sessions]);

  const chartData = useMemo(
    () =>
      sessions.map((s) => ({
        ...s,
        // Scale INT/AGI deltas visually on secondary axis
        intGrowth: s.intGain,
        agiGrowth: s.agiGain,
      })),
    [sessions]
  );

  return (
    <div className="p-4 rounded-xl bg-slate-950 border-2 border-black shadow-[3px_3px_0px_#000000] space-y-3.5">
      {/* Header & Peak INT / AGI Growth Highlights */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-black font-mono-code text-white uppercase tracking-wide">
              <TrendingUp className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Performance Trend (Last 5 Combat Sessions)</span>
            </span>
            <span
              className={`text-[10px] font-mono-code font-black px-2 py-0.5 rounded border border-black ${
                accuracyDelta >= 0
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-red-500/20 text-red-300'
              }`}
            >
              {accuracyDelta >= 0 ? `+${accuracyDelta}%` : `${accuracyDelta}%`} Accuracy Shift
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Tracks MCQ accuracy trajectory alongside <strong className="text-sky-300">INT</strong> (Legal Precision) &amp; <strong className="text-[#FACC15]">AGI</strong> (Exam Speed) surges.
          </p>
        </div>

        {/* Peak Growth Callout Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {peakIntSession && (
            <div className="px-2.5 py-1.5 rounded-lg bg-sky-950/70 border border-sky-500/40 text-[10px] font-mono-code flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="text-slate-300">Peak INT:</span>
              <strong className="text-sky-300">
                +{peakIntSession.intGain} ({peakIntSession.sessionLabel})
              </strong>
            </div>
          )}

          {peakAgiSession && (
            <div className="px-2.5 py-1.5 rounded-lg bg-amber-950/60 border border-[#FACC15]/40 text-[10px] font-mono-code flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span className="text-slate-300">Peak AGI:</span>
              <strong className="text-[#FACC15]">
                +{peakAgiSession.agiGain} ({peakAgiSession.sessionLabel})
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* Recharts Visualization */}
      <div className="w-full h-[215px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="accuracyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
            <XAxis
              dataKey="sessionLabel"
              tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
            />
            <YAxis
              yAxisId="acc"
              domain={[0, 100]}
              tick={{ fill: '#94A3B8', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
              axisLine={false}
              tickLine={false}
              unit="%"
            />
            <YAxis
              yAxisId="stat"
              orientation="right"
              domain={[0, 16]}
              hide
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const d = payload[0].payload as CombatSessionRecord;
                const isPeakInt = peakIntSession?.id === d.id;
                const isPeakAgi = peakAgiSession?.id === d.id;
                return (
                  <div className="p-3 rounded-xl bg-[#090D16] border-2 border-black shadow-[4px_4px_0px_#000000] text-[11px] font-mono-code space-y-1.5 max-w-[230px]">
                    <div className="font-black text-white">{d.sourceTitle}</div>
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>Accuracy:</span>
                      <strong>{d.accuracy}% ({d.correctCount}/{d.answeredCount})</strong>
                    </div>
                    <div className="flex items-center justify-between text-sky-300">
                      <span>INT Growth:</span>
                      <strong>+{d.intGain} {isPeakInt ? '★ PEAK' : ''}</strong>
                    </div>
                    <div className="flex items-center justify-between text-[#FACC15]">
                      <span>AGI Growth:</span>
                      <strong>+{d.agiGain} {isPeakAgi ? '★ PEAK' : ''}</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
                      <span>Avg Time Left:</span>
                      <span>{d.avgTimeRemainingSec}s</span>
                    </div>
                  </div>
                );
              }}
            />
            <ReferenceLine
              yAxisId="acc"
              y={80}
              stroke="#EF4444"
              strokeDasharray="4 4"
              label={{
                value: '80% UPSC Cutoff',
                position: 'insideTopRight',
                fill: '#F87171',
                fontSize: 9,
                fontFamily: 'JetBrains Mono, monospace',
              }}
            />
            <Bar
              yAxisId="stat"
              dataKey="intGrowth"
              name="INT Gain"
              fill="#38BDF8"
              fillOpacity={0.75}
              radius={[4, 4, 0, 0]}
              barSize={12}
            />
            <Bar
              yAxisId="stat"
              dataKey="agiGrowth"
              name="AGI Gain"
              fill="#FACC15"
              fillOpacity={0.8}
              radius={[4, 4, 0, 0]}
              barSize={12}
            />
            <Area
              yAxisId="acc"
              type="monotone"
              dataKey="accuracy"
              stroke="#10B981"
              strokeWidth={2.5}
              fill="url(#accuracyAreaGrad)"
              dot={{ r: 4, fill: '#10B981', stroke: '#000000', strokeWidth: 1.5 }}
              activeDot={{ r: 6, fill: '#FACC15', stroke: '#000000', strokeWidth: 2 }}
            />
            <Line
              yAxisId="acc"
              type="monotone"
              dataKey="accuracy"
              stroke="transparent"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Compact Legend Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[10px] font-mono-code text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-black" />
            <span>Accuracy %</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-sky-400 border border-black" />
            <span>INT Gain (Precision)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#FACC15] border border-black" />
            <span>AGI Gain (Speed)</span>
          </span>
        </div>
        <span className="flex items-center gap-1 text-slate-300">
          <Award className="w-3 h-3 text-[#FACC15]" />
          <span>Updates live on every Sprint &amp; Boss Duel</span>
        </span>
      </div>
    </div>
  );
};

export default PerformanceTrendChart;
