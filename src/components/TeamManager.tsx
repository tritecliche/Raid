import React, { useState } from 'react';
import { Users, Plus, X, Sword, Zap, Heart, Shield, Info, Trash2, Save, BookOpen, Timer, Target } from 'lucide-react';
import { Champion, Team } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { StrategyGuide } from './StrategyGuide';

interface TeamManagerProps {
  champions: Champion[];
  teams: Team[];
  onSaveTeam: (team: Team) => void;
  onDeleteTeam: (id: string) => void;
}

export const TeamManager: React.FC<TeamManagerProps> = ({ champions, teams, onSaveTeam, onDeleteTeam }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [selectedChampionIds, setSelectedChampionIds] = useState<string[]>([]);
  const [teamNotes, setTeamNotes] = useState('');
  const [optimalStage, setOptimalStage] = useState('');
  const [avgRunTime, setAvgRunTime] = useState<string | number>('');
  const [selectedStrategyTeam, setSelectedStrategyTeam] = useState<string | null>(null);

  const handleAddTeam = () => {
    if (!newTeamName || selectedChampionIds.length === 0) return;

    const newTeam: Team = {
      id: Math.random().toString(36).substring(2, 15),
      name: newTeamName,
      championIds: selectedChampionIds,
      notes: teamNotes,
      userId: '' // Will be set by App.tsx
    };

    if (optimalStage) newTeam.optimalStage = optimalStage;
    if (avgRunTime) newTeam.avgRunTime = Number(avgRunTime);

    onSaveTeam(newTeam);
    resetForm();
  };

  const resetForm = () => {
    setNewTeamName('');
    setSelectedChampionIds([]);
    setTeamNotes('');
    setOptimalStage('');
    setAvgRunTime('');
    setIsAdding(false);
  };

  const toggleChampion = (id: string) => {
    setSelectedChampionIds(prev => 
      prev.includes(id) 
        ? prev.filter(cid => cid !== id) 
        : prev.length < 5 ? [...prev, id] : prev
    );
  };

  const getTeamChampions = (team: Team) => {
    return team.championIds
      .map(id => champions.find(c => c.id === id))
      .filter((c): c is Champion => !!c)
      .sort((a, b) => b.totalSpeed - a.totalSpeed); // Turn order
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Users size={24} className="text-primary" />
          Team Presets
          <span className="text-xs font-mono bg-secondary px-2 py-0.5 rounded text-muted-foreground ml-2">
            {teams.length}
          </span>
        </h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <Plus size={18} />
          Create Team
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-card border border-primary/30 p-6 rounded-2xl shadow-xl space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">New Team Configuration</h3>
              <button onClick={resetForm} className="text-muted-foreground hover:text-foreground">
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Team Name</label>
                  <input
                    type="text"
                    value={newTeamName}
                    onChange={e => setNewTeamName(e.target.value)}
                    placeholder="e.g. Clan Boss Nightmare, Arena Offense..."
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Strategy Notes</label>
                  <textarea
                    value={teamNotes}
                    onChange={e => setTeamNotes(e.target.value)}
                    placeholder="Turn order details, skill priorities..."
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[100px] resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Optimal Stage</label>
                    <input
                      type="text"
                      value={optimalStage}
                      onChange={e => setOptimalStage(e.target.value)}
                      placeholder="e.g. Dragon 13"
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Avg Run Time (sec)</label>
                    <input
                      type="number"
                      value={avgRunTime}
                      onChange={e => setAvgRunTime(e.target.value)}
                      placeholder="e.g. 120"
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Select Champions ({selectedChampionIds.length}/5)
                </label>
                <div className="bg-secondary/30 border border-border rounded-xl p-2 max-h-[250px] overflow-y-auto no-scrollbar grid grid-cols-1 gap-1">
                  {champions.sort((a, b) => a.name.localeCompare(b.name)).map(champion => (
                    <button
                      key={champion.id}
                      type="button"
                      onClick={() => toggleChampion(champion.id)}
                      className={`flex items-center justify-between p-2 rounded-lg transition-colors text-left ${
                        selectedChampionIds.includes(champion.id)
                          ? 'bg-primary/20 border border-primary/40'
                          : 'hover:bg-secondary border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full rarity-${champion.rarity.toLowerCase()}`} />
                        <span className="text-sm font-medium">{champion.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-muted-foreground">SPD: {champion.totalSpeed}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={resetForm}
                className="px-4 py-2 text-sm font-bold text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTeam}
                disabled={!newTeamName || selectedChampionIds.length === 0}
                className="bg-primary text-primary-foreground px-6 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <Save size={18} />
                Save Team
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <StrategyGuide 
        isOpen={!!selectedStrategyTeam} 
        onClose={() => setSelectedStrategyTeam(null)} 
        bossName={selectedStrategyTeam || ''} 
      />

      <div className="grid grid-cols-1 gap-6">
        {teams.map(team => {
          const teamChamps = getTeamChampions(team);
          const avgSpeed = Math.round(teamChamps.reduce((acc, c) => acc + c.totalSpeed, 0) / teamChamps.length);
          const hasStrategy = team.name.toLowerCase().includes('nether spider');
          const runsPerHour = team.avgRunTime ? Math.floor(3600 / team.avgRunTime) : null;
          
          return (
            <motion.div
              layout
              key={team.id}
              className="bg-card border border-border rounded-2xl p-6 shadow-lg hover:border-primary/30 transition-colors"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-black uppercase tracking-tighter italic text-primary">{team.name}</h3>
                    {hasStrategy && (
                      <button 
                        onClick={() => setSelectedStrategyTeam(team.name)}
                        className="p-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest"
                      >
                        <BookOpen size={12} />
                        Strategy Guide
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                      <Zap size={10} /> Avg Speed: {avgSpeed}
                    </span>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                      <Users size={10} /> {teamChamps.length} Champions
                    </span>
                    {team.optimalStage && (
                      <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                        <Target size={10} /> {team.optimalStage}
                      </span>
                    )}
                    {runsPerHour && (
                      <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1">
                        <Timer size={10} /> {runsPerHour} Runs/Hr
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => onDeleteTeam(team.id)}
                  className="text-muted-foreground/30 hover:text-destructive transition-colors p-2 hover:bg-destructive/10 rounded-full"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
                {teamChamps.map((champion, idx) => (
                  <div 
                    key={champion.id}
                    className="bg-secondary/30 border border-white/5 p-3 rounded-xl relative group"
                  >
                    <div className="absolute -top-2 -left-2 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-[10px] font-black shadow-lg">
                      {idx + 1}
                    </div>
                    <div className={`text-sm font-bold truncate rarity-${champion.rarity.toLowerCase()}`}>
                      {champion.name}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] font-mono text-muted-foreground">SPD: {champion.totalSpeed}</span>
                      <div className={`text-[10px] font-bold uppercase element-${champion.element.toLowerCase()}`}>
                        {champion.element}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {team.notes && (
                <div className="bg-secondary/20 p-4 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Info size={14} className="text-primary" />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Strategy & Turn Order</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {team.notes}
                  </p>
                </div>
              )}
            </motion.div>
          );
        })}

        {teams.length === 0 && !isAdding && (
          <div className="py-20 text-center border-2 border-dashed border-border rounded-2xl">
            <Users size={40} className="text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-muted-foreground">No team presets created yet. Start strategizing!</p>
          </div>
        )}
      </div>
    </div>
  );
};
