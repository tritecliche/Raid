import { useState } from 'react';
import { LayoutDashboard, Users, ShieldAlert, Plus, Search, Sword, HardDrive, X, ArrowUpDown, Filter, Group, Info, Calculator } from 'lucide-react';
import { Champion, Upgrade, Element, Role, Team, Rarity, DailyWin, UserProfile } from './types';
import { ChampionCard } from './components/ChampionCard';
import { ChampionModal } from './components/ChampionModal';
import { UpgradeList } from './components/UpgradeList';
import { TeamManager } from './components/TeamManager';
import { DailyWins } from './components/DailyWins';
import { PreMissionChecklist } from './components/PreMissionChecklist';
import { StatAnalyzer } from './components/StatAnalyzer';
import { BackupPanel, ArmoryData } from './components/BackupPanel';
import { MyRoster } from './components/MyRoster';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Sun, Heart } from 'lucide-react';
import { useLocalState, newId } from './useLocalState';

const DEFAULT_PROFILE: UserProfile = { email: '', role: 'user', recoveryMode: false };

export default function App() {
  // Saved on this device (browser storage), so the armory works offline with no sign-in.
  const [champions, setChampions] = useLocalState<Champion[]>('champions', []);
  const [storedUpgrades, setUpgrades] = useLocalState<Upgrade[]>('upgrades', []);
  const [teams, setTeams] = useLocalState<Team[]>('teams', []);
  const [storedWins, setDailyWins] = useLocalState<DailyWin[]>('dailyWins', []);
  const [userProfile, setUserProfile] = useLocalState<UserProfile>('profile', DEFAULT_PROFILE);
  const upgrades = [...storedUpgrades].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const dailyWins = [...storedWins].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChampion, setEditingChampion] = useState<Champion | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedElement, setSelectedElement] = useState<Element | 'All'>('All');
  const [selectedRole, setSelectedRole] = useState<Role | 'All'>('All');
  const [selectedRarity, setSelectedRarity] = useState<Rarity | 'All'>('All');
  const [sortBy, setSortBy] = useState<'name' | 'totalSpeed' | 'accuracy' | 'resistance'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [activeTab, setActiveTab] = useState<'champions' | 'teams' | 'analyzer'>('champions');
  const [error, setError] = useState<string | null>(null);

  const toggleRecoveryMode = () => {
    setUserProfile(p => ({ ...p, recoveryMode: !p.recoveryMode }));
  };

  const saveChampion = (champion: Champion) => {
    setChampions(list => {
      const exists = list.some(c => c.id === champion.id);
      return exists
        ? list.map(c => (c.id === champion.id ? { ...c, ...champion } : c))
        : [...list, champion];
    });
  };

  const deleteChampion = (id: string) => {
    setChampions(list => list.filter(c => c.id !== id));
    setUpgrades(list => list.filter(u => u.championId !== id));
  };

  const handleEditChampion = (champion: Champion) => {
    setEditingChampion(champion);
    setIsModalOpen(true);
  };

  const handleAddChampion = () => {
    setEditingChampion(null);
    setIsModalOpen(true);
  };

  const addUpgrade = (upgrade: Omit<Upgrade, 'id'> & { id?: string }) => {
    setUpgrades(list => [...list, { ...upgrade, id: upgrade.id || newId() } as Upgrade]);
  };

  const toggleUpgrade = (id: string) => {
    setUpgrades(list => list.map(u => (u.id === id ? { ...u, completed: !u.completed } : u)));
  };

  const deleteUpgrade = (id: string) => {
    setUpgrades(list => list.filter(u => u.id !== id));
  };

  const reorderUpgrades = (newUpgrades: Upgrade[]) => {
    setUpgrades(newUpgrades);
  };

  const saveTeam = (team: Team) => {
    setTeams(list => {
      const exists = list.some(t => t.id === team.id);
      return exists
        ? list.map(t => (t.id === team.id ? { ...t, ...team } : t))
        : [...list, team];
    });
  };

  const deleteTeam = (id: string) => {
    setTeams(list => list.filter(t => t.id !== id));
  };

  const addDailyWin = (text: string) => {
    setDailyWins(list => [...list, { id: newId(), text, timestamp: new Date().toISOString() }]);
  };

  const deleteDailyWin = (id: string) => {
    setDailyWins(list => list.filter(w => w.id !== id));
  };

  const addRoster = (newChampions: Champion[], newTeams: Team[]) => {
    setChampions(list => [...list, ...newChampions]);
    setTeams(list => [...list, ...newTeams]);
  };

  const restoreBackup = (data: ArmoryData) => {
    setChampions(data.champions);
    setUpgrades(data.upgrades);
    setTeams(data.teams);
    setDailyWins(data.dailyWins);
    setUserProfile({ ...DEFAULT_PROFILE, ...data.profile });
  };

  const filteredChampions = champions.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesElement = selectedElement === 'All' || c.element === selectedElement;
    const matchesRole = selectedRole === 'All' || c.role === selectedRole;
    const matchesRarity = selectedRarity === 'All' || c.rarity === selectedRarity;
    return matchesSearch && matchesElement && matchesRole && matchesRarity;
  }).sort((a, b) => {
    let valA: any = a[sortBy] || 0;
    let valB: any = b[sortBy] || 0;
    
    if (sortBy === 'name') {
      valA = a.name.toLowerCase();
      valB = b.name.toLowerCase();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const elements: (Element | 'All')[] = ['All', 'Magic', 'Void', 'Spirit', 'Force'];
  const roles: (Role | 'All')[] = ['All', 'Attack', 'Defense', 'Support', 'HP'];
  const rarities: (Rarity | 'All')[] = ['All', 'Rare', 'Epic', 'Legendary'];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Error Toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 20 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-destructive text-destructive-foreground px-6 py-4 rounded-2xl shadow-2xl flex flex-col items-center gap-3 font-bold max-w-[90vw] text-center"
          >
            <div className="flex items-center gap-3">
              <ShieldAlert size={24} />
              <span className="text-sm">{error}</span>
              <button 
                onClick={() => setError(null)}
                className="ml-2 text-white/50 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar / Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <Sword size={24} className="text-primary-foreground" />
            </div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic">Digital Armory</h1>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6 text-[10px] md:text-sm font-bold uppercase tracking-wider">
            <button 
              onClick={() => setActiveTab('champions')}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition-colors ${activeTab === 'champions' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LayoutDashboard size={18} />
              <span className="hidden xs:inline">Champions</span>
            </button>
            <button 
              onClick={() => setActiveTab('teams')}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition-colors ${activeTab === 'teams' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Users size={18} />
              <span className="hidden xs:inline">Team Presets</span>
            </button>
            <button 
              onClick={() => setActiveTab('analyzer')}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-2 transition-colors ${activeTab === 'analyzer' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Calculator size={18} />
              <span className="hidden xs:inline">Stat Analyzer</span>
            </button>
            <div className="hidden md:flex items-center gap-2 text-muted-foreground">
              <span className="flex items-center gap-1 text-emerald-500" title="Everything is saved in this browser on this device">
                <HardDrive size={14} />
                Saved on this device
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input
                type="text"
                placeholder="Search champions..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-secondary border border-border rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 w-48 lg:w-64"
              />
            </div>
            <button
              onClick={handleAddChampion}
              className="bg-primary text-primary-foreground p-2 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={20} />
            </button>

            {(
              <button
                onClick={toggleRecoveryMode}
                className={`p-2 rounded-full transition-all ${
                  userProfile?.recoveryMode 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                    : 'bg-secondary text-muted-foreground hover:text-foreground'
                }`}
                title={userProfile?.recoveryMode ? 'Disable Recovery Mode' : 'Enable Recovery Mode'}
              >
                {userProfile?.recoveryMode ? <Heart size={20} className="fill-current" /> : <Heart size={20} />}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Champions Grid or Teams */}
        <div className="lg:col-span-8 space-y-6">
          {activeTab === 'analyzer' ? (
            <StatAnalyzer />
          ) : activeTab === 'champions' ? (
            <>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Sword size={24} className="text-primary" />
                    Champion Vault
                    <span className="text-xs font-mono bg-secondary px-2 py-0.5 rounded text-muted-foreground ml-2">
                      {champions.length}
                    </span>
                  </h2>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-secondary/50 p-1 rounded-lg border border-border">
                      <button
                        onClick={() => {
                          if (sortBy === 'totalSpeed') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else setSortBy('totalSpeed');
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 ${sortBy === 'totalSpeed' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Speed {sortBy === 'totalSpeed' && <ArrowUpDown size={10} />}
                      </button>
                      <button
                        onClick={() => {
                          if (sortBy === 'accuracy') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else setSortBy('accuracy');
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 ${sortBy === 'accuracy' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Acc {sortBy === 'accuracy' && <ArrowUpDown size={10} />}
                      </button>
                      <button
                        onClick={() => {
                          if (sortBy === 'resistance') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else setSortBy('resistance');
                        }}
                        className={`px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1 ${sortBy === 'resistance' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                      >
                        Res {sortBy === 'resistance' && <ArrowUpDown size={10} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Element</label>
                    <select 
                      value={selectedElement}
                      onChange={e => setSelectedElement(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      {elements.map(el => <option key={el} value={el}>{el}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Role</label>
                    <select 
                      value={selectedRole}
                      onChange={e => setSelectedRole(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      {roles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase ml-1">Rarity</label>
                    <select 
                      value={selectedRarity}
                      onChange={e => setSelectedRarity(e.target.value as any)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs font-bold"
                    >
                      {rarities.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <>
                    <AnimatePresence mode="popLayout">
                      {filteredChampions.map(champion => (
                        <ChampionCard
                          key={champion.id}
                          champion={champion}
                          onDelete={deleteChampion}
                          onEdit={handleEditChampion}
                        />
                      ))}
                    </AnimatePresence>
                    
                    {filteredChampions.length === 0 && (
                      <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-2xl">
                        <p className="text-muted-foreground">
                          {searchQuery || selectedElement !== 'All' || selectedRole !== 'All' || selectedRarity !== 'All'
                            ? 'No champions match your filters.' 
                            : 'No champions found. Summon some!'}
                        </p>
                      </div>
                    )}
                </>
              </div>
            </>
          ) : (
            <TeamManager 
              champions={champions}
              teams={teams}
              onSaveTeam={saveTeam}
              onDeleteTeam={deleteTeam}
            />
          )}
        </div>

        {/* Right Column: Upgrades & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <MyRoster champions={champions} teams={teams} onAdd={addRoster} />

          <PreMissionChecklist />

          <DailyWins
            wins={dailyWins}
            onAdd={addDailyWin}
            onDelete={deleteDailyWin}
          />

          {userProfile?.recoveryMode ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-8 text-center shadow-xl shadow-emerald-500/5"
            >
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart size={32} className="text-emerald-500 fill-emerald-500" />
              </div>
              <h3 className="text-2xl font-black text-emerald-500 uppercase tracking-tighter italic mb-2">
                Great Job, Jessica!
              </h3>
              <p className="text-sm text-emerald-500/70 font-bold uppercase tracking-widest">
                Recovery Mode Active
              </p>
            </motion.div>
          ) : (
            <UpgradeList
              upgrades={upgrades}
              champions={champions}
              onToggle={toggleUpgrade}
              onDelete={deleteUpgrade}
              onAdd={addUpgrade}
              onReorder={reorderUpgrades}
            />
          )}

          <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <ShieldAlert size={18} className="text-primary" />
              Armory Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Legendary</div>
                <div className="text-2xl font-black text-orange-500">
                  {champions.filter(c => c.rarity === 'Legendary').length}
                </div>
              </div>
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Epic</div>
                <div className="text-2xl font-black text-purple-500">
                  {champions.filter(c => c.rarity === 'Epic').length}
                </div>
              </div>
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Max Rank</div>
                <div className="text-2xl font-black text-foreground">
                  {champions.filter(c => c.rank === 6).length}
                </div>
              </div>
              <div className="bg-secondary p-3 rounded-lg">
                <div className="text-xs text-muted-foreground uppercase font-bold">Pending</div>
                <div className="text-2xl font-black text-primary">
                  {upgrades.filter(u => !u.completed).length}
                </div>
              </div>
            </div>
          </div>

          <BackupPanel
            data={{ champions, upgrades: storedUpgrades, teams, dailyWins: storedWins, profile: userProfile }}
            onRestore={restoreBackup}
          />
        </div>
      </main>

      <ChampionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={saveChampion}
        initialData={editingChampion}
      />

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        <p>&copy; 2026 RAID Digital Armory • Built for Champions</p>
      </footer>
    </div>
  );
}
