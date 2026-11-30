/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Database, 
  ExternalLink, 
  Users, 
  Key, 
  CheckCircle2, 
  Unlock, 
  Download, 
  ChevronDown, 
  ChevronUp, 
  FileSpreadsheet,
  Settings
} from 'lucide-react';
import { AuthUser, Aspirant } from '../types';
import { getStoredAspirants, exportAspirantsToCSV, updateAspirantStatus } from '../services/aspirantStorage';

interface AdminMasterBarProps {
  currentUser: AuthUser;
  onOpenSheetModal: () => void;
}

export const AdminMasterBar: React.FC<AdminMasterBarProps> = ({ currentUser, onOpenSheetModal }) => {
  const [leadsConsoleOpen, setLeadsConsoleOpen] = useState(false);
  const [aspirantsList, setAspirantsList] = useState<Aspirant[]>(getStoredAspirants());

  const handleRefreshLeads = () => {
    setAspirantsList(getStoredAspirants());
  };

  const handleExportCSV = () => {
    const csv = exportAspirantsToCSV(aspirantsList);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `Akash_Sync_Aspirants_Leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 border-b border-amber-500/40 shadow-lg text-white text-xs">
      {/* Top Banner Row */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Admin Identifier */}
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40">
            <ShieldCheck className="w-3.5 h-3.5" />
          </span>
          <span className="font-bold text-amber-300 font-mono-code uppercase tracking-wider">
            ADMIN MASTER BAR
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-300 font-mono-code">
            Logged in: <strong className="text-white">{currentUser.email}</strong>
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <Unlock className="w-2.5 h-2.5" />
            <span>All 6 Arcs Unlocked (Master Bypass)</span>
          </span>
          {currentUser.googleVerified && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
              <ShieldCheck className="w-2.5 h-2.5 text-blue-400" />
              <span>Google Verified</span>
            </span>
          )}
        </div>

        {/* Right: Master Control Actions */}
        <div className="flex items-center gap-2">
          {/* Toggle Leads Button */}
          <button
            onClick={() => {
              setLeadsConsoleOpen(!leadsConsoleOpen);
              handleRefreshLeads();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Toggle Leads &amp; Admin Tools</span>
            {leadsConsoleOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {/* Direct Google Sheet Button */}
          <button
            onClick={onOpenSheetModal}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Direct Google Sheet View</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Expandable Master Console & Leads Viewer */}
      {leadsConsoleOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="border-t border-amber-500/20 bg-slate-950/95 p-4 md:p-6"
        >
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold font-serif-legal text-white flex items-center gap-2">
                  <span>Enrolled Aspirants Lead Registry ({aspirantsList.length} Registered)</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Real-time synchronization with Akash Sync Agent Google Sheet database.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Download Lead CSV</span>
                </button>
                <button
                  onClick={onOpenSheetModal}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-amber-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Settings className="w-3 h-3" />
                  <span>Apps Script Webhook Settings</span>
                </button>
              </div>
            </div>

            {/* Leads Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60 max-h-72">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead className="bg-slate-900 text-slate-400 font-mono-code uppercase text-[10px] sticky top-0 border-b border-slate-800">
                  <tr>
                    <th className="p-2.5">Candidate ID</th>
                    <th className="p-2.5">Timestamp</th>
                    <th className="p-2.5">Full Name</th>
                    <th className="p-2.5">Gmail Address</th>
                    <th className="p-2.5">WhatsApp / Phone</th>
                    <th className="p-2.5">Bar Experience</th>
                    <th className="p-2.5">Study Band</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {aspirantsList.map((row) => (
                    <tr key={row.candidateId} className="hover:bg-slate-800/40">
                      <td className="p-2.5 font-mono-code font-bold text-amber-400 whitespace-nowrap">
                        {row.candidateId}
                      </td>
                      <td className="p-2.5 font-mono-code text-slate-400 whitespace-nowrap">
                        {row.timestamp}
                      </td>
                      <td className="p-2.5 font-semibold text-white whitespace-nowrap">
                        {row.name}
                      </td>
                      <td className="p-2.5 font-mono-code text-slate-300 whitespace-nowrap">
                        {row.email}
                      </td>
                      <td className="p-2.5 font-mono-code text-amber-300 whitespace-nowrap">
                        {row.phone}
                      </td>
                      <td className="p-2.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          row.experience === '3–5 Years' || row.experience === '5+ Years'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {row.experience}
                        </span>
                      </td>
                      <td className="p-2.5 whitespace-nowrap text-slate-400">
                        {row.studyBand}
                      </td>
                      <td className="p-2.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                          {row.outreachStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AdminMasterBar;
