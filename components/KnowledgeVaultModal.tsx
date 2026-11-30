/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  X, 
  FileText, 
  Download, 
  BookOpen, 
  Scale, 
  ExternalLink, 
  Layers, 
  Check, 
  Copy, 
  Sparkles, 
  ShieldCheck, 
  Bookmark, 
  ChevronRight,
  Filter,
  FileCode,
  Calendar,
  UserCheck
} from 'lucide-react';
import { KNOWLEDGE_VAULT_ITEMS, VaultDocument } from '../services/knowledgeVaultData';

interface KnowledgeVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KnowledgeVaultModal: React.FC<KnowledgeVaultModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'pdf' | 'precedent' | 'brief' | 'rules'>('all');
  const [selectedStatute, setSelectedStatute] = useState<string>('all');
  const [activeDocument, setActiveDocument] = useState<VaultDocument | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadSuccessId, setDownloadSuccessId] = useState<string | null>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeDocument) {
          setActiveDocument(null);
        } else {
          onClose();
        }
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeDocument, onClose]);

  // Filtered documents
  const filteredDocuments = useMemo(() => {
    return KNOWLEDGE_VAULT_ITEMS.filter((doc) => {
      // Category filter
      if (selectedCategory !== 'all' && doc.category !== selectedCategory) {
        return false;
      }
      // Statute filter
      if (selectedStatute !== 'all' && !doc.statute.toLowerCase().includes(selectedStatute.toLowerCase())) {
        return false;
      }
      // Text search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = doc.title.toLowerCase().includes(query);
        const matchesSummary = doc.summary.toLowerCase().includes(query);
        const matchesRatio = doc.ratioDecidendi.toLowerCase().includes(query);
        const matchesCitation = doc.citation ? doc.citation.toLowerCase().includes(query) : false;
        const matchesSections = doc.keySections.some(s => s.toLowerCase().includes(query));
        const matchesTags = doc.tags.some(t => t.toLowerCase().includes(query));
        return matchesTitle || matchesSummary || matchesRatio || matchesCitation || matchesSections || matchesTags;
      }
      return true;
    });
  }, [searchQuery, selectedCategory, selectedStatute]);

  const handleCopyBrief = (doc: VaultDocument) => {
    const textToCopy = `${doc.title}\nCitation: ${doc.citation || 'N/A'}\nStatute: ${doc.statute}\n\n[RATIO DECIDENDI]\n${doc.ratioDecidendi}\n\n[PROSECUTION IMPACT]\n${doc.prosecutionImpact}\n\n[FULL BRIEF]\n${doc.fullBriefContent}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(doc.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDownloadPDF = (doc: VaultDocument) => {
    // Generate text/pdf file download
    const blob = new Blob([doc.fullBriefContent], { type: 'application/pdf;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.downloadName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccessId(doc.id);
    setTimeout(() => setDownloadSuccessId(null), 3000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-hidden animate-fadeIn">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-6xl h-[90vh] max-h-[850px] rounded-3xl bg-[#090d16] border border-amber-500/40 shadow-2xl flex flex-col overflow-hidden relative"
      >
        {/* Top Header Banner */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-sm">
              <BookOpen className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono-code font-bold uppercase tracking-wider text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30">
                  Gazetted Repository
                </span>
                <span className="text-xs text-slate-400 font-mono-code">
                  UPSC Advt. 11/2026 Delhi APP
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold font-serif-legal text-white flex items-center gap-2">
                <span>Knowledge Vault: Static PDFs &amp; Case Briefs</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block text-xs font-mono-code text-slate-400 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
              {filteredDocuments.length} Documents Available
            </span>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Close Knowledge Vault"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="px-5 sm:px-7 py-3 border-b border-slate-800/80 bg-slate-900/60 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sections, case names, citations, or keywords..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/40 text-xs text-white placeholder-slate-500 transition-all font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'All Resources' },
              { id: 'pdf', label: 'Static PDFs' },
              { id: 'precedent', label: 'Precedents' },
              { id: 'brief', label: 'Case Briefs' },
              { id: 'rules', label: 'Delhi HC Rules' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === tab.id
                    ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 shadow-sm'
                    : 'bg-slate-950/50 hover:bg-slate-800/80 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Statute Quick Pills */}
        <div className="px-5 sm:px-7 py-2 border-b border-slate-800/50 bg-slate-950/40 flex items-center gap-2 overflow-x-auto shrink-0 text-xs">
          <span className="text-[11px] text-slate-400 font-mono-code flex items-center gap-1 shrink-0">
            <Filter className="w-3 h-3 text-amber-400" />
            <span>Statute:</span>
          </span>
          {['all', 'BNS', 'BNSS', 'BSA', 'PoCA', 'PMLA', 'POCSO', 'Delhi'].map((stat) => (
            <button
              key={stat}
              onClick={() => setSelectedStatute(stat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-semibold transition-all cursor-pointer shrink-0 ${
                selectedStatute === stat
                  ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-900/60 border border-slate-800/80 text-slate-400 hover:text-slate-300'
              }`}
            >
              {stat === 'all' ? 'All Acts' : stat}
            </button>
          ))}
        </div>

        {/* Main Body: Document Grid & Side Reader Drawer */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Grid: Document List */}
          <div className={`flex-1 overflow-y-auto p-4 sm:p-6 space-y-3.5 transition-all ${activeDocument ? 'hidden lg:block lg:w-1/2' : 'w-full'}`}>
            {filteredDocuments.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-slate-900/40 rounded-3xl border border-slate-800/80">
                <FileText className="w-10 h-10 text-slate-600 mb-2" />
                <h4 className="text-sm font-bold text-slate-300">No documents found matching "{searchQuery}"</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Try clearing your search filters or browse across all statutory modules.
                </p>
                <button
                  onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedStatute('all'); }}
                  className="mt-3 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredDocuments.map((doc) => {
                  const isSelected = activeDocument?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setActiveDocument(doc)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500/60 ring-2 ring-amber-400/30 shadow-lg'
                          : 'bg-slate-900/80 hover:bg-slate-850 border-slate-800 hover:border-amber-500/40 shadow-sm'
                      }`}
                    >
                      <div>
                        {/* Tags & Meta */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className={`text-[10px] font-mono-code font-bold uppercase px-2 py-0.5 rounded-md border ${
                            doc.category === 'pdf'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              : doc.category === 'precedent'
                              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                              : doc.category === 'rules'
                              ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}>
                            {doc.category === 'pdf' ? 'Static PDF' : doc.category}
                          </span>

                          {doc.pdfFileSize && (
                            <span className="text-[10px] font-mono-code text-slate-400 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                              {doc.pdfFileSize}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors leading-snug mb-1.5 font-serif-legal">
                          {doc.title}
                        </h3>

                        {/* Citation & Statute */}
                        <div className="text-[11px] font-mono-code text-slate-400 mb-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-cyan-400 font-semibold">{doc.statute}</span>
                          {doc.citation && (
                            <>
                              <span>&bull;</span>
                              <span className="text-slate-300">{doc.citation}</span>
                            </>
                          )}
                        </div>

                        {/* Summary */}
                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                          {doc.summary}
                        </p>
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 text-[11px] font-mono-code text-slate-400">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          <span>{doc.year}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownloadPDF(doc);
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                            title="Download PDF"
                          >
                            {downloadSuccessId === doc.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Download className="w-3.5 h-3.5 text-amber-400" />
                            )}
                          </button>
                          <span className="text-xs font-semibold text-amber-400 group-hover:translate-x-1 transition-transform flex items-center">
                            <span>Read Brief</span>
                            <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Drawer: In-Modal Document Reader */}
          <AnimatePresence>
            {activeDocument && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="w-full lg:w-1/2 border-l border-slate-800 bg-slate-950/95 flex flex-col overflow-hidden h-full z-10"
              >
                {/* Reader Header */}
                <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/80 shrink-0">
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-xs font-bold font-mono-code text-slate-200 truncate">
                      {activeDocument.downloadName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Copy Brief Button */}
                    <button
                      onClick={() => handleCopyBrief(activeDocument)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                      title="Copy Brief to clipboard"
                    >
                      {copiedId === activeDocument.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    {/* Download PDF Button */}
                    <button
                      onClick={() => handleDownloadPDF(activeDocument)}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                      title="Download static PDF copy"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>

                    {/* Close Drawer Button */}
                    <button
                      onClick={() => setActiveDocument(null)}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
                      title="Close Reader"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Reader Content Area */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 font-sans text-xs">
                  {/* Meta Chips */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 font-mono-code font-bold">
                      {activeDocument.statute}
                    </span>
                    {activeDocument.citation && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 font-mono-code">
                        {activeDocument.citation}
                      </span>
                    )}
                    {activeDocument.bench && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-slate-400" />
                        <span>{activeDocument.bench}</span>
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="text-lg sm:text-xl font-bold font-serif-legal text-white">
                    {activeDocument.title}
                  </h2>

                  {/* Ratio Decidendi Callout */}
                  <div className="p-3.5 rounded-2xl bg-amber-950/25 border border-amber-500/35 space-y-1">
                    <div className="text-[10px] font-mono-code font-bold uppercase text-amber-400 flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-amber-400" />
                      <span>Ratio Decidendi / Legal Holding</span>
                    </div>
                    <p className="text-amber-200/90 leading-relaxed font-mono-code">
                      {activeDocument.ratioDecidendi}
                    </p>
                  </div>

                  {/* Prosecution Impact Callout */}
                  <div className="p-3.5 rounded-2xl bg-cyan-950/25 border border-cyan-500/35 space-y-1">
                    <div className="text-[10px] font-mono-code font-bold uppercase text-cyan-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Delhi APP Prosecutorial Strategy</span>
                    </div>
                    <p className="text-cyan-200/90 leading-relaxed">
                      {activeDocument.prosecutionImpact}
                    </p>
                  </div>

                  {/* Key Sections Tags */}
                  <div>
                    <span className="text-[10px] font-mono-code font-bold uppercase text-slate-400 block mb-1.5">
                      Operative Statutory Provisions:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activeDocument.keySections.map((sec, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-amber-300 font-mono-code text-[11px]"
                        >
                          {sec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Full Markdown Document Render */}
                  <div className="pt-3 border-t border-slate-800">
                    <span className="text-[10px] font-mono-code font-bold uppercase text-slate-400 block mb-2">
                      Full Text Brief &amp; Analysis:
                    </span>
                    <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 text-slate-300 font-mono-code text-[11px] leading-relaxed whitespace-pre-wrap select-text">
                      {activeDocument.fullBriefContent}
                    </div>
                  </div>
                </div>

                {/* Reader Footer Notification */}
                <div className="p-3 border-t border-slate-800 bg-slate-950 text-center text-[10px] font-mono-code text-slate-500">
                  Delhi Assistant Public Prosecutor (UPSC Advt. 11/2026) Official Gazetted Digest
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default KnowledgeVaultModal;
