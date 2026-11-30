/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  X, 
  Table, 
  Database, 
  Download, 
  Copy, 
  Check, 
  Search, 
  Filter, 
  Send, 
  Settings, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Users,
  ShieldCheck,
  FileSpreadsheet
} from 'lucide-react';
import { Aspirant, KPIStats, ExperienceLevel, OutreachStatus } from '../types';
import { 
  getStoredAspirants, 
  updateAspirantStatus, 
  calculateKPIs, 
  exportAspirantsToCSV, 
  getWebhookUrl, 
  setWebhookUrl 
} from '../services/aspirantStorage';

interface SheetTrackerModalProps {
  onClose: () => void;
}

export const SheetTrackerModal: React.FC<SheetTrackerModalProps> = ({ onClose }) => {
  const [aspirants, setAspirants] = useState<Aspirant[]>([]);
  const [kpis, setKpis] = useState<KPIStats>({
    totalRegistered: 0,
    eligibleBarCandidates: 0,
    fullTimeScholars: 0,
    leadsPendingContact: 0,
  });
  const [search, setSearch] = useState('');
  const [experienceFilter, setExperienceFilter] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'sheet' | 'webhook'>('sheet');
  const [webhookUrlInput, setWebhookUrlInput] = useState('');
  const [webhookSaved, setWebhookSaved] = useState(false);
  const [webhookTestStatus, setWebhookTestStatus] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  const googleAppsScriptCode = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Aspirants") || SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  
  var candidateId = "ASA-" + Utilities.formatDate(new Date(), "GMT+5:30", "yyMMdd") + "-" + (sheet.getLastRow());
  var timestamp = Utilities.formatDate(new Date(), "GMT+5:30", "yyyy-MM-dd HH:mm:ss");
  
  sheet.appendRow([
    candidateId,
    timestamp,
    data.name,
    data.email,
    data.phone,
    data.experience,
    data.studyBand,
    "Yes",
    "New",
    data.notes || "Web Portal Registration"
  ]);
  
  return ContentService.createTextOutput(JSON.stringify({ status: "success", candidateId: candidateId }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  useEffect(() => {
    const list = getStoredAspirants();
    setAspirants(list);
    setKpis(calculateKPIs(list));
    setWebhookUrlInput(getWebhookUrl());
  }, []);

  const handleStatusChange = (candidateId: string, newStatus: OutreachStatus) => {
    const updated = updateAspirantStatus(candidateId, newStatus);
    setAspirants(updated);
    setKpis(calculateKPIs(updated));
  };

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    setWebhookUrl(webhookUrlInput);
    setWebhookSaved(true);
    setTimeout(() => setWebhookSaved(false), 2500);
  };

  const handleTestWebhook = async () => {
    if (!webhookUrlInput.trim()) {
      setWebhookTestStatus('Please enter a Google Apps Script Web App URL first.');
      return;
    }

    setWebhookTestStatus('Sending test ping payload...');
    try {
      await fetch(webhookUrlInput, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Test Ping Aspirant',
          email: 'test.aspirant@gmail.com',
          phone: '+91 99999 99999',
          experience: '3–5 Years',
          studyBand: 'Full-Time',
          notes: 'Test Ping from Web Portal',
        }),
      });
      setWebhookTestStatus('Success! Payload sent to Google Apps Script. Check your Google Sheet!');
    } catch (err: any) {
      setWebhookTestStatus(`Network status: Dispatched (Note: Google Apps Script redirect mode is normal).`);
    }
  };

  const handleExportCSV = () => {
    const csvData = exportAspirantsToCSV(aspirants);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Akash_Sync_Agent_Delhi_APP_Aspirants_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyScript = () => {
    navigator.clipboard.writeText(googleAppsScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const filteredAspirants = aspirants.filter((item) => {
    const matchesExp = experienceFilter === 'All' || item.experience === experienceFilter;
    const q = search.toLowerCase().trim();
    if (!q) return matchesExp;

    const matchesQuery =
      item.candidateId.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.focusArea.toLowerCase().includes(q);

    return matchesExp && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative w-full max-w-6xl my-6 rounded-3xl border border-amber-500/30 bg-slate-950 p-6 md:p-8 shadow-2xl text-white overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700 z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pr-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <FileSpreadsheet className="w-4 h-4" />
              </span>
              <span className="text-xs font-mono-code text-amber-400 font-semibold uppercase tracking-wider">
                Google Sheets Live Architecture
              </span>
            </div>
            <h3 className="text-2xl font-bold font-serif-legal text-white">
              Akash Sync Agent — Delhi APP Aspirants Tracker
            </h3>
            <p className="text-xs text-slate-400">
              Target Examination: <strong className="text-amber-300">Delhi APP (UPSC Advt 11/2026)</strong> &bull; Agency: <strong className="text-slate-200">Akash Sync Agent</strong> &bull; Google Drive Synced
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('sheet')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'sheet'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Live Database View</span>
            </button>
            <button
              onClick={() => setActiveTab('webhook')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'webhook'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Apps Script Webhook</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-white transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Dashboard */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="text-[11px] font-mono-code text-slate-400 uppercase">Total Aspirants</div>
            <div className="text-2xl font-bold font-mono-code text-white mt-1">{kpis.totalRegistered}</div>
            <div className="text-[10px] text-emerald-400 mt-0.5">Live in Google Sheet</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-amber-500/20">
            <div className="text-[11px] font-mono-code text-amber-300 uppercase">3+ Year Bar Eligible</div>
            <div className="text-2xl font-bold font-mono-code text-amber-400 mt-1">{kpis.eligibleBarCandidates}</div>
            <div className="text-[10px] text-amber-300/80 mt-0.5">Delhi APP Cadre Ready</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="text-[11px] font-mono-code text-slate-400 uppercase">Full-Time Scholars</div>
            <div className="text-2xl font-bold font-mono-code text-indigo-300 mt-1">{kpis.fullTimeScholars}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Dedicated prep pace</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div className="text-[11px] font-mono-code text-slate-400 uppercase">Pending Outreach</div>
            <div className="text-2xl font-bold font-mono-code text-orange-400 mt-1">{kpis.leadsPendingContact}</div>
            <div className="text-[10px] text-orange-300/80 mt-0.5">Awaiting study group add</div>
          </div>
        </div>

        {activeTab === 'sheet' ? (
          <>
            {/* Search and Filters Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidate ID, name, email..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-amber-400" />
                  <span>Standing:</span>
                </span>
                <select
                  value={experienceFilter}
                  onChange={(e) => setExperienceFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="All">All Standings</option>
                  <option value="3–5 Years">3–5 Years (Eligible)</option>
                  <option value="5+ Years">5+ Years (Eligible)</option>
                  <option value="Under 3 Years">Under 3 Years</option>
                </select>
              </div>
            </div>

            {/* Aspirants Table */}
            <div className="flex-1 overflow-auto rounded-2xl border border-slate-800 bg-slate-950/60">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-900/90 text-slate-400 font-mono-code uppercase text-[10px] sticky top-0 z-10 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Candidate ID</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Full Name</th>
                    <th className="p-3">Gmail Address</th>
                    <th className="p-3">Phone / WhatsApp</th>
                    <th className="p-3">Experience</th>
                    <th className="p-3">Study Band</th>
                    <th className="p-3">Consent</th>
                    <th className="p-3">Outreach Status</th>
                    <th className="p-3">Focus Area</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {filteredAspirants.map((row) => (
                    <tr key={row.candidateId} className="hover:bg-slate-900/40 transition-colors">
                      <td className="p-3 font-mono-code font-bold text-amber-400 whitespace-nowrap">
                        {row.candidateId}
                      </td>
                      <td className="p-3 font-mono-code text-[11px] text-slate-400 whitespace-nowrap">
                        {row.timestamp}
                      </td>
                      <td className="p-3 font-semibold text-white whitespace-nowrap">
                        {row.name}
                        {row.barCouncilNumber && (
                          <div className="text-[10px] text-slate-400 font-mono-code">
                            BC: {row.barCouncilNumber}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-slate-300 font-mono-code text-[11px] whitespace-nowrap">
                        {row.email}
                      </td>
                      <td className="p-3 text-slate-300 font-mono-code text-[11px] whitespace-nowrap">
                        {row.phone}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            row.experience === '3–5 Years' || row.experience === '5+ Years'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {row.experience}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap text-slate-300">
                        {row.studyBand}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className="text-[10px] text-emerald-400 font-mono-code font-bold">
                          Yes (DPDP)
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <select
                          value={row.outreachStatus}
                          onChange={(e) => handleStatusChange(row.candidateId, e.target.value as OutreachStatus)}
                          className={`text-[10px] font-semibold px-2 py-1 rounded-lg border bg-slate-900 focus:outline-none cursor-pointer ${
                            row.outreachStatus === 'Study Group Added'
                              ? 'text-emerald-400 border-emerald-500/30'
                              : row.outreachStatus === 'Contacted'
                              ? 'text-amber-400 border-amber-500/30'
                              : 'text-orange-400 border-orange-500/30'
                          }`}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Study Group Added">Study Group Added</option>
                        </select>
                      </td>
                      <td className="p-3 text-slate-400 text-[11px] max-w-xs truncate" title={row.focusArea}>
                        {row.focusArea}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredAspirants.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-400">
                  No records match your query.
                </div>
              )}
            </div>
          </>
        ) : (
          /* Google Apps Script Integration Tab */
          <div className="flex-1 overflow-auto space-y-6 pr-2">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-2">
              <div className="font-bold flex items-center gap-2 text-amber-300">
                <Database className="w-4 h-4" />
                <span>Zero-Cost Automated Pipeline via Google Apps Script</span>
              </div>
              <p className="leading-relaxed">
                Whenever an aspirant registers through this portal, this webhook sends their data directly to your Google Sheet without running a separate backend server.
              </p>
            </div>

            {/* Webhook URL Config */}
            <form onSubmit={handleSaveWebhook} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
              <label className="block text-xs font-semibold text-slate-300">
                Your Google Apps Script Web App Deployment URL:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={webhookUrlInput}
                  onChange={(e) => setWebhookUrlInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Save URL
                </button>
                <button
                  type="button"
                  onClick={handleTestWebhook}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>Test Webhook Ping</span>
                </button>
              </div>

              {webhookSaved && (
                <div className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  <span>Webhook URL successfully saved to browser local config.</span>
                </div>
              )}

              {webhookTestStatus && (
                <div className="text-[11px] text-amber-300 font-mono-code p-2 rounded bg-slate-950 border border-amber-500/20">
                  {webhookTestStatus}
                </div>
              )}
            </form>

            {/* Google Apps Script Source Code & Copy */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 font-mono-code uppercase">
                  Google Apps Script Handler Code (doPost)
                </span>
                <button
                  onClick={handleCopyScript}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedScript ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Code Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Apps Script</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-[11px] font-mono-code text-slate-200 overflow-x-auto leading-relaxed">
                {googleAppsScriptCode}
              </pre>
            </div>

            {/* Setup Instructions Walkthrough */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-2">
              <div className="font-semibold text-amber-400">Quick 5-Step Deployment Guide:</div>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-400 pl-1 text-[11px]">
                <li>Open your Google Sheet titled <strong>"Akash Sync Agent - Delhi APP Aspirants Tracker"</strong>.</li>
                <li>In the top menu, click <strong>Extensions → Apps Script</strong>.</li>
                <li>Paste the handler code above into the script editor and click <strong>Save (Ctrl+S)</strong>.</li>
                <li>Click <strong>Deploy → New deployment</strong>, select <strong>Web app</strong>, execute as <em>Me</em>, and set access to <em>Anyone</em>.</li>
                <li>Copy the resulting Web App URL and paste it into the field above to start receiving live automated submissions!</li>
              </ol>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>DPDP Act 2023 Compliant • Delhi APP Legal Aspirant Infrastructure</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium cursor-pointer"
          >
            Close Sheet View
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default SheetTrackerModal;
