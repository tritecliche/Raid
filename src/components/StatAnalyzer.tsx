import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, Shield, Zap, Target, Flame, Heart, ArrowRight, Info, Plus, Trash2 } from 'lucide-react';
import { ChampionStats, GearSet, RoleBenchmark } from '../types';
import { GEAR_SETS, ROLE_BENCHMARKS } from '../constants';

const STATS_CONFIG: { key: keyof ChampionStats; label: string; icon: any; color: string }[] = [
  { key: 'hp', label: 'HP', icon: Heart, color: 'text-red-500' },
  { key: 'atk', label: 'ATK', icon: Flame, color: 'text-orange-500' },
  { key: 'def', label: 'DEF', icon: Shield, color: 'text-blue-500' },
  { key: 'speed', label: 'SPD', icon: Zap, color: 'text-yellow-500' },
  { key: 'critRate', label: 'C. RATE', icon: Target, color: 'text-cyan-500' },
  { key: 'critDamage', label: 'C. DMG', icon: Target, color: 'text-purple-500' },
  { key: 'accuracy', label: 'ACC', icon: Target, color: 'text-emerald-500' },
  { key: 'resistance', label: 'RES', icon: Shield, color: 'text-slate-500' },
];

export const StatAnalyzer: React.FC = () => {
  const [baseStats, setBaseStats] = useState<ChampionStats>({
    hp: 15000,
    atk: 1000,
    def: 1000,
    speed: 100,
    critRate: 15,
    critDamage: 50,
    accuracy: 0,
    resistance: 30,
  });

  const [gearAdditions, setGearAdditions] = useState<ChampionStats>({
    hp: 0,
    atk: 0,
    def: 0,
    speed: 0,
    critRate: 0,
    critDamage: 0,
    accuracy: 0,
    resistance: 0,
  });

  const [gearPercents, setGearPercents] = useState<Partial<ChampionStats>>({
    hp: 0,
    atk: 0,
    def: 0,
  });

  const [activeSets, setActiveSets] = useState<(GearSet | null)[]>([null, null, null]);

  const totalStats = useMemo(() => {
    const stats = { ...baseStats };

    // Apply gear percents
    stats.hp += baseStats.hp * ((gearPercents.hp || 0) / 100);
    stats.atk += baseStats.atk * ((gearPercents.atk || 0) / 100);
    stats.def += baseStats.def * ((gearPercents.def || 0) / 100);

    // Apply set bonuses
    activeSets.forEach(set => {
      if (!set) return;
      const { stat, value, isPercent } = set.bonus;
      if (isPercent) {
        // In Raid, set % bonuses apply to base stats
        const bonus = baseStats[stat] * (value / 100);
        (stats[stat] as number) += bonus;
      } else {
        (stats[stat] as number) += value;
      }
    });

    // Apply flat additions
    Object.keys(gearAdditions).forEach((key) => {
      const k = key as keyof ChampionStats;
      stats[k] += gearAdditions[k];
    });

    return stats;
  }, [baseStats, gearAdditions, gearPercents, activeSets]);

  const handleBaseChange = (stat: keyof ChampionStats, value: string) => {
    setBaseStats(prev => ({ ...prev, [stat]: parseFloat(value) || 0 }));
  };

  const handleAdditionChange = (stat: keyof ChampionStats, value: string) => {
    setGearAdditions(prev => ({ ...prev, [stat]: parseFloat(value) || 0 }));
  };

  const handlePercentChange = (stat: keyof ChampionStats, value: string) => {
    setGearPercents(prev => ({ ...prev, [stat]: parseFloat(value) || 0 }));
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Input Section */}
        <div className="lg:w-2/3 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2 uppercase italic tracking-tighter">
              <Calculator size={24} className="text-primary" />
              Base Stats Configuration
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {STATS_CONFIG.map(({ key, label, icon: Icon, color }) => (
                <div key={`base-${key}`} className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                    <Icon size={12} className={color} /> {label}
                  </label>
                  <input
                    type="number"
                    value={baseStats[key]}
                    onChange={(e) => handleBaseChange(key, e.target.value)}
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2 uppercase italic tracking-tighter">
              <Shield size={24} className="text-primary" />
              Gear Bonuses
            </h3>
            <div className="space-y-8">
              {/* Flat Stats */}
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground mb-3 tracking-widest px-1">Flat Additions (from Main/Substats)</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {STATS_CONFIG.map(({ key, label, icon: Icon, color }) => (
                    <div key={`plus-${key}`} className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                        <Icon size={12} className={color} /> + {label}
                      </label>
                      <input
                        type="number"
                        value={gearAdditions[key]}
                        onChange={(e) => handleAdditionChange(key, e.target.value)}
                        className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary outline-none"
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* % Stats */}
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground mb-3 tracking-widest px-1">% Bonuses (from Main/Substats)</p>
                <div className="grid grid-cols-3 gap-4">
                  {['hp', 'atk', 'def'].map((key) => (
                    <div key={`percent-${key}`} className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-muted-foreground">
                        {key.toUpperCase()} %
                      </label>
                      <input
                        type="number"
                        value={gearPercents[key as keyof ChampionStats] || ''}
                        onChange={(e) => handlePercentChange(key as keyof ChampionStats, e.target.value)}
                        className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-primary outline-none"
                        placeholder="0%"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Set Bonuses */}
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground mb-3 tracking-widest px-1">Active Sets</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[0, 1, 2].map((index) => (
                    <select
                      key={`set-${index}`}
                      value={activeSets[index]?.id || ''}
                      onChange={(e) => {
                        const set = GEAR_SETS.find(s => s.id === e.target.value) || null;
                        const newSets = [...activeSets];
                        newSets[index] = set;
                        setActiveSets(newSets);
                      }}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm appearance-none focus:ring-2 focus:ring-primary outline-none"
                    >
                      <option value="">No Set Selected</option>
                      {GEAR_SETS.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.pieces}pc)</option>
                      ))}
                    </select>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="lg:w-1/3 space-y-6">
          <div className="sticky top-6 space-y-6">
            <div className="bg-primary text-primary-foreground rounded-2xl p-6 shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                <Zap size={120} />
              </div>
              <h3 className="text-2xl font-black mb-6 uppercase italic tracking-tighter">Final Result</h3>
              <div className="space-y-4">
                {STATS_CONFIG.map(({ key, label, icon: Icon, color }) => {
                  const val = totalStats[key];
                  const displayVal = ['hp', 'atk', 'def', 'speed', 'accuracy', 'resistance'].includes(key)
                    ? Math.round(val).toLocaleString()
                    : `${val.toFixed(1)}%`;
                  
                  return (
                    <div key={`result-${key}`} className="flex items-center justify-between border-b border-white/10 pb-2 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2">
                        <Icon size={16} className="opacity-80" />
                        <span className="text-[10px] font-bold uppercase opacity-80">{label}</span>
                      </div>
                      <span className="text-xl font-black font-mono">{displayVal}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
              <h3 className="text-sm font-bold mb-4 uppercase flex items-center gap-2 text-muted-foreground">
                <Info size={16} />
                Role Reference
              </h3>
              <div className="space-y-4">
                {ROLE_BENCHMARKS.map((benchmark) => (
                  <div key={benchmark.role} className="group cursor-help">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm group-hover:text-primary transition-colors">{benchmark.role}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground leading-tight mb-2">{benchmark.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(benchmark.recommendedValues).map(([stat, val]) => (
                        <span key={stat} className="bg-secondary px-2 py-0.5 rounded text-[8px] font-bold uppercase whitespace-nowrap">
                          {stat}: {val}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
