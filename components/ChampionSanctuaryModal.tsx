import React from 'react';
import { motion } from 'framer-motion';
import { X, Award, Shield, Zap, Sparkles, Check, Lock, Swords } from 'lucide-react';
import { CHAMPIONS, SHINOBI_RANKS } from '../services/arcCurriculumData';
import { ChampionArchetype } from '../types';
import { UserArcScores } from '../services/aspirantStorage';

interface ChampionSanctuaryModalProps {
  selectedChampion: ChampionArchetype;
  onSelectChampion: (champion: ChampionArchetype) => void;
  userArcScores: { [arcId: string]: { scorePercent: number; passed: boolean; unlocked: boolean } };
  onClose: () => void;
}

interface Trophy {
  id: string;
  arcId: string;
  name: string;
  statute: string;
  icon: string;
  description: string;
  color: string;
}

const TROPHIES: Trophy[] = [
  {
    id: 'trophy-1',
    arcId: 'arc-1',
    name: 'Aegis Absolute Defense Badge',
    statute: 'BNS Secs. 14–44',
    icon: '🛡️',
    description: 'Mastery of General Exceptions, Doli Incapax infancy, and community service proviso.',
    color: 'from-amber-500/20 to-amber-600/20 border-amber-500/40 text-amber-300'
  },
  {
    id: 'trophy-2',
    arcId: 'arc-2',
    name: 'Crest of Objective Truth',
    statute: 'BNS Secs. 100–146',
    icon: '⚔️',
    description: 'Surgical distinction between Culpable Homicide and Murder under Secs. 100/101.',
    color: 'from-red-500/20 to-red-600/20 border-red-500/40 text-red-300'
  },
  {
    id: 'trophy-3',
    arcId: 'arc-3',
    name: 'Deep Vault Master Key',
    statute: 'BNSS Sec. 187',
    icon: '🗝️',
    description: 'Complete mastery of 15-day staggered police custody across 40/60 day windows.',
    color: 'from-blue-500/20 to-blue-600/20 border-blue-500/40 text-blue-300'
  },
  {
    id: 'trophy-4',
    arcId: 'arc-4',
    name: 'Charge Framing Sigil',
    statute: 'BNSS Secs. 234–247',
    icon: '📜',
    description: 'Mastery of joinder of charges, same-transaction trials, and Sec. 239 alterations.',
    color: 'from-purple-500/20 to-purple-600/20 border-purple-500/40 text-purple-300'
  },
  {
    id: 'trophy-5',
    arcId: 'arc-5',
    name: 'Digital Truth Certificate',
    statute: 'BSA Sec. 63',
    icon: '💎',
    description: 'Unassailable electronic evidence compliance replacing old Sec. 65B CrPC regimes.',
    color: 'from-cyan-500/20 to-cyan-600/20 border-cyan-500/40 text-cyan-300'
  },
  {
    id: 'trophy-6',
    arcId: 'arc-6',
    name: 'Imperial Shield Breaker',
    statute: 'PoCA Secs. 17A, 19 & 20',
    icon: '⚡',
    description: 'Vigilance mastery: Live trap exceptions to prior approval and Sec. 20 presumptions.',
    color: 'from-emerald-500/20 to-emerald-600/20 border-emerald-500/40 text-emerald-300'
  },
  {
    id: 'trophy-7',
    arcId: 'arc-7',
    name: 'Null-Stone Shackle Unlocker',
    statute: 'PMLA Sec. 45',
    icon: '🔓',
    description: 'Mastery of the 4 statutory keys reversing the PMLA twin bail burden of proof.',
    color: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/40 text-yellow-300'
  },
  {
    id: 'trophy-8',
    arcId: 'arc-8',
    name: 'Supreme Jurist Gavel of Justice',
    statute: 'BNSS Sec. 531 & Special Codes',
    icon: '👑',
    description: 'Pinnacle mastery of July 1, 2024 temporal cutoff, POCSO, NI Act & JJ Act.',
    color: 'from-amber-400/25 to-yellow-500/25 border-amber-400/50 text-amber-200'
  }
];

export const ChampionSanctuaryModal: React.FC<ChampionSanctuaryModalProps> = ({
  selectedChampion,
  onSelectChampion,
  userArcScores,
  onClose
}) => {
  // Calculate total passed arcs and Ki power
  const passedArcCount = (Object.values(userArcScores) as Array<{ passed: boolean }>).filter((s) => s.passed).length;
  const currentRankTier = SHINOBI_RANKS[Math.min(passedArcCount, SHINOBI_RANKS.length - 1)];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-4xl rounded-3xl border border-amber-500/40 bg-[#090D16] shadow-2xl text-white overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-gradient-to-r from-amber-950/40 via-slate-900 to-indigo-950/40 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Sanctuary &amp; Wardrobe • Tier-2 Original Parody Archetypes</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif-legal text-white flex items-center gap-2">
              <span>Champion Sanctuary &amp; Trophy Hall</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
              Equip your preferred legal warrior archetype and review the honors earned through victory in the 2D Boss Battle arenas.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Current Rank & Ki Meter */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl">
                {currentRankTier.icon}
              </div>
              <div>
                <div className="text-[10px] font-mono-code uppercase text-amber-400 tracking-wider">
                  Current Jurisprudential Rank
                </div>
                <div className="text-base font-bold text-white">
                  {currentRankTier.name}
                </div>
                <div className="text-xs text-slate-400 font-mono-code">
                  Level {passedArcCount} / 8 Completed &bull; {currentRankTier.powerKi.toLocaleString()} Ki Power
                </div>
              </div>
            </div>

            <div className="w-full sm:w-64 space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono-code text-slate-400">
                <span>Progress:</span>
                <span className="text-amber-300 font-bold">{currentRankTier.fillPercent}</span>
              </div>
              <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-500"
                  style={{ width: currentRankTier.fillPercent }}
                />
              </div>
            </div>
          </div>

          {/* Section 1: Choose Active Champion */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono-code text-amber-300 mb-3 flex items-center gap-2">
              <Swords className="w-4 h-4 text-amber-400" />
              <span>Select Active Champion Archetype</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CHAMPIONS.map((champ) => {
                const isSelected = selectedChampion.id === champ.id;
                return (
                  <div
                    key={champ.id}
                    onClick={() => onSelectChampion(champ)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 shadow-xl shadow-amber-950/40 ring-1 ring-amber-400/50'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner shrink-0"
                          style={{ backgroundColor: `${champ.themeColor}20`, borderColor: champ.themeColor }}
                        >
                          {champ.icon}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-white flex items-center gap-1.5">
                            <span>{champ.name}</span>
                            {isSelected && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase">
                                Equipped
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 font-medium">
                            {champ.gender} &bull; {champ.inspiration}
                          </div>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5 text-xs">
                      <div className="flex items-center gap-2 text-emerald-400 font-mono-code text-[11px]">
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span><strong>Hit Attack:</strong> {champ.signatureHit}</span>
                      </div>
                      <div className="flex items-center gap-2 text-cyan-300 font-mono-code text-[11px]">
                        <Shield className="w-3.5 h-3.5 shrink-0" />
                        <span><strong>Tactical Evasion:</strong> {champ.tacticalSkip}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Trophy Hall */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono-code text-amber-300 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Statutory Trophy Hall ({passedArcCount} / 8 Unlocked)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TROPHIES.map((trophy) => {
                const arcScore = userArcScores[trophy.arcId];
                const isEarned = arcScore?.passed;

                return (
                  <div
                    key={trophy.id}
                    className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between ${
                      isEarned
                        ? `bg-gradient-to-br ${trophy.color} shadow-lg`
                        : 'bg-slate-900/40 border-slate-800/80 text-slate-500 opacity-60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{isEarned ? trophy.icon : '🔒'}</span>
                        <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-md bg-black/40 border border-white/10">
                          {trophy.statute}
                        </span>
                      </div>
                      <div className={`font-bold text-xs ${isEarned ? 'text-white' : 'text-slate-400'}`}>
                        {trophy.name}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                        {trophy.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-white/5 text-[10px] font-mono-code flex items-center justify-between">
                      {isEarned ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          <span>Score: {arcScore.scorePercent}%</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>Requires &ge;80%</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="text-[10px] text-slate-400 font-mono-code">
            Section 52 Indian Copyright Act &bull; 100% Original Tier-2 Educational Parody
          </div>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition-all"
          >
            Confirm &amp; Return to Arena
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ChampionSanctuaryModal;
