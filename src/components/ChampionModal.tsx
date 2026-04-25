import React, { useState, useEffect } from 'react';
import { X, Plus, Sword, Loader2, Save, Search, Sparkles, AlertTriangle } from 'lucide-react';
import { Rarity, Element, Role, Champion } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { RAID_CHAMPIONS, BaseChampion } from '../constants/championData';

interface ChampionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (champion: any) => void;
  initialData?: Champion | null;
}

const GEAR_SETS = [
  'Speed', 'Lifesteal', 'Perception', 'Accuracy', 'Cruel', 'Immortal', 
  'Savage', 'Stun', 'Relentless', 'Regeneration', 'Shield', 'Resilience'
];

const StatDiff = ({ current, previous, isKeyStat }: { current: number, previous: number, isKeyStat?: boolean }) => {
  if (!previous || current === previous) return null;
  const diff = current - previous;
  const percentDrop = previous > 0 ? ((previous - current) / previous) * 100 : 0;
  const showWarning = isKeyStat && percentDrop > 20;

  return (
    <div className="flex items-center gap-1">
      <span className={`text-[9px] font-bold ${diff > 0 ? 'text-emerald-500' : 'text-destructive'}`}>
        {diff > 0 ? '+' : ''}{diff}
      </span>
      {showWarning && (
        <div className="flex items-center gap-0.5 bg-destructive/10 px-1 rounded text-[8px] text-destructive font-black animate-pulse">
          <AlertTriangle size={8} />
          -20% DROP!
        </div>
      )}
    </div>
  );
};

export const ChampionModal: React.FC<ChampionModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [name, setName] = useState('');
  const [level, setLevel] = useState<string | number>(60);
  const [rank, setRank] = useState<number>(6);
  const [totalSpeed, setTotalSpeed] = useState<string | number>(100);
  const [rarity, setRarity] = useState<Rarity>('Rare');
  const [element, setElement] = useState<Element>('Magic');
  const [role, setRole] = useState<Role>('Attack');
  const [selectedSets, setSelectedSets] = useState<string[]>([]);
  const [gearStats, setGearStats] = useState('');
  const [hp, setHp] = useState<string | number>(0);
  const [atk, setAtk] = useState<string | number>(0);
  const [def, setDef] = useState<string | number>(0);
  const [critRate, setCritRate] = useState<string | number>(0);
  const [critDamage, setCritDamage] = useState<string | number>(0);
  const [accuracy, setAccuracy] = useState<string | number>(0);
  const [resistance, setResistance] = useState<string | number>(0);
  const [strategyNotes, setStrategyNotes] = useState('');
  const [a1SingleTarget, setA1SingleTarget] = useState(false);
  const [a2SingleTarget, setA2SingleTarget] = useState(false);
  const [a3SingleTarget, setA3SingleTarget] = useState(false);
  const [awakeningStars, setAwakeningStars] = useState(0);
  const [blessingName, setBlessingName] = useState('');
  // Masteries
  const [hasWarmaster, setHasWarmaster] = useState(false);
  const [hasGiantSlayer, setHasGiantSlayer] = useState(false);
  const [hasEagleEye, setHasEagleEye] = useState(false);
  // Buffs/Debuffs
  const [providesDecreaseDef, setProvidesDecreaseDef] = useState(false);
  const [providesWeaken, setProvidesWeaken] = useState(false);
  const [providesSpeedAura, setProvidesSpeedAura] = useState(false);
  const [providesIncreaseSpeed, setProvidesIncreaseSpeed] = useState(false);
  const [providesIncreaseAtk, setProvidesIncreaseAtk] = useState(false);
  const [providesIncreaseDef, setProvidesIncreaseDef] = useState(false);
  const [silverInvestment, setSilverInvestment] = useState<string | number>(0);
  const [valueCheckNote, setValueCheckNote] = useState('');
  const [relicName, setRelicName] = useState('');
  const [relicLevel, setRelicLevel] = useState<string | number>(1);
  const [relicPassive, setRelicPassive] = useState('');

  const [searchFilter, setSearchFilter] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);

  // Load draft from LocalStorage
  useEffect(() => {
    if (!isOpen) return;
    const key = initialData ? `raid_draft_edit_${initialData.id}` : 'raid_draft_new';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const draft = JSON.parse(saved);
        // If it's a new champion, auto-load the draft
        if (!initialData) {
          setName(draft.name || '');
          setLevel(draft.level || 60);
          setRank(draft.rank || 6);
          setTotalSpeed(draft.totalSpeed || 100);
          setRarity(draft.rarity || 'Rare');
          setElement(draft.element || 'Magic');
          setRole(draft.role || 'Attack');
          setSelectedSets(draft.selectedSets || []);
          setGearStats(draft.gearStats || '');
          setHp(draft.hp || 0);
          setAtk(draft.atk || 0);
          setDef(draft.def || 0);
          setCritRate(draft.critRate || 0);
          setCritDamage(draft.critDamage || 0);
          setAccuracy(draft.accuracy || 0);
          setResistance(draft.resistance || 0);
          setStrategyNotes(draft.strategyNotes || '');
          setA1SingleTarget(draft.a1SingleTarget || false);
          setA2SingleTarget(draft.a2SingleTarget || false);
          setA3SingleTarget(draft.a3SingleTarget || false);
          setAwakeningStars(draft.awakeningStars || 0);
          setBlessingName(draft.blessingName || '');
          setHasWarmaster(draft.hasWarmaster || false);
          setHasGiantSlayer(draft.hasGiantSlayer || false);
          setHasEagleEye(draft.hasEagleEye || false);
          setProvidesDecreaseDef(draft.providesDecreaseDef || false);
          setProvidesWeaken(draft.providesWeaken || false);
          setProvidesSpeedAura(draft.providesSpeedAura || false);
          setProvidesIncreaseSpeed(draft.providesIncreaseSpeed || false);
          setProvidesIncreaseAtk(draft.providesIncreaseAtk || false);
          setProvidesIncreaseDef(draft.providesIncreaseDef || false);
          setSilverInvestment(draft.silverInvestment || 0);
          setValueCheckNote(draft.valueCheckNote || '');
          setRelicName(draft.relicName || '');
          setRelicLevel(draft.relicLevel || 1);
          setRelicPassive(draft.relicPassive || '');
          setHasDraft(true);
        }
      } catch (e) {
        console.error("Failed to load draft", e);
      }
    }
  }, [isOpen, initialData]);

  // Save draft to LocalStorage
  useEffect(() => {
    if (!isOpen || isSubmitting) return;
    const draft = {
      name, level, rank, totalSpeed, rarity, element, role, selectedSets, gearStats,
      hp, atk, def, critRate, critDamage, accuracy, resistance, strategyNotes,
      a1SingleTarget, a2SingleTarget, a3SingleTarget, awakeningStars, blessingName,
      hasWarmaster, hasGiantSlayer, hasEagleEye,
      providesDecreaseDef, providesWeaken, providesSpeedAura, providesIncreaseSpeed, providesIncreaseAtk, providesIncreaseDef,
      silverInvestment, valueCheckNote, relicName, relicLevel, relicPassive
    };
    const key = initialData ? `raid_draft_edit_${initialData.id}` : 'raid_draft_new';
    localStorage.setItem(key, JSON.stringify(draft));
    setHasDraft(true);
  }, [
    name, level, rank, totalSpeed, rarity, element, role, selectedSets, gearStats,
    hp, atk, def, critRate, critDamage, accuracy, resistance, strategyNotes,
    a1SingleTarget, a2SingleTarget, a3SingleTarget, awakeningStars, blessingName,
    hasWarmaster, hasGiantSlayer, hasEagleEye,
    providesDecreaseDef, providesWeaken, providesSpeedAura, providesIncreaseSpeed, providesIncreaseAtk, providesIncreaseDef,
    silverInvestment, valueCheckNote, relicName, relicLevel, relicPassive,
    isOpen, initialData, isSubmitting
  ]);

  const clearDraft = () => {
    const key = initialData ? `raid_draft_edit_${initialData.id}` : 'raid_draft_new';
    localStorage.removeItem(key);
    setHasDraft(false);
    if (!initialData) {
      setName('');
      setLevel(60);
      setRank(6);
      setTotalSpeed(100);
      setRarity('Rare');
      setElement('Magic');
      setRole('Attack');
      setSelectedSets([]);
      setGearStats('');
      setHp(0);
      setAtk(0);
      setDef(0);
      setCritRate(0);
      setCritDamage(0);
      setAccuracy(0);
      setResistance(0);
      setStrategyNotes('');
      setA1SingleTarget(false);
      setA2SingleTarget(false);
      setA3SingleTarget(false);
      setAwakeningStars(0);
      setBlessingName('');
      setHasWarmaster(false);
      setHasGiantSlayer(false);
      setHasEagleEye(false);
      setProvidesDecreaseDef(false);
      setProvidesWeaken(false);
      setProvidesSpeedAura(false);
      setProvidesIncreaseSpeed(false);
      setProvidesIncreaseAtk(false);
      setProvidesIncreaseDef(false);
      setSilverInvestment(0);
      setValueCheckNote('');
      setRelicName('');
      setRelicLevel(1);
      setRelicPassive('');
    }
  };

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setLevel(initialData.level);
      setRank(initialData.rank || 6);
      setTotalSpeed(initialData.totalSpeed);
      setRarity(initialData.rarity);
      setElement(initialData.element);
      setRole(initialData.role);
      setSelectedSets(initialData.gearSets);
      setGearStats(initialData.gearStats || '');
      setHp(initialData.hp || 0);
      setAtk(initialData.atk || 0);
      setDef(initialData.def || 0);
      setCritRate(initialData.critRate || 0);
      setCritDamage(initialData.critDamage || 0);
      setAccuracy(initialData.accuracy || 0);
      setResistance(initialData.resistance || 0);
      setStrategyNotes(initialData.strategyNotes || '');
      setA1SingleTarget(initialData.a1SingleTarget || false);
      setA2SingleTarget(initialData.a2SingleTarget || false);
      setA3SingleTarget(initialData.a3SingleTarget || false);
      setAwakeningStars(initialData.awakeningStars || 0);
      setBlessingName(initialData.blessingName || '');
      setHasWarmaster(initialData.hasWarmaster || false);
      setHasGiantSlayer(initialData.hasGiantSlayer || false);
      setHasEagleEye(initialData.hasEagleEye || false);
      setProvidesDecreaseDef(initialData.providesDecreaseDef || false);
      setProvidesWeaken(initialData.providesWeaken || false);
      setProvidesSpeedAura(initialData.providesSpeedAura || false);
      setProvidesIncreaseSpeed(initialData.providesIncreaseSpeed || false);
      setProvidesIncreaseAtk(initialData.providesIncreaseAtk || false);
      setProvidesIncreaseDef(initialData.providesIncreaseDef || false);
      setSilverInvestment(initialData.silverInvestment || 0);
      setValueCheckNote(initialData.valueCheckNote || '');
      setRelicName(initialData.relicName || '');
      setRelicLevel(initialData.relicLevel || 1);
      setRelicPassive(initialData.relicPassive || '');
    } else {
      // Reset for "Add" mode
      setName('');
      setLevel(60);
      setRank(6);
      setTotalSpeed(100);
      setRarity('Rare');
      setElement('Magic');
      setRole('Attack');
      setSelectedSets([]);
      setGearStats('');
      setHp(0);
      setAtk(0);
      setDef(0);
      setCritRate(0);
      setCritDamage(0);
      setAccuracy(0);
      setResistance(0);
      setStrategyNotes('');
      setA1SingleTarget(false);
      setA2SingleTarget(false);
      setA3SingleTarget(false);
      setAwakeningStars(0);
      setBlessingName('');
      setHasWarmaster(false);
      setHasGiantSlayer(false);
      setHasEagleEye(false);
      setProvidesDecreaseDef(false);
      setProvidesWeaken(false);
      setProvidesSpeedAura(false);
      setProvidesIncreaseSpeed(false);
      setProvidesIncreaseAtk(false);
      setProvidesIncreaseDef(false);
      setSilverInvestment(0);
      setValueCheckNote('');
      setRelicName('');
      setRelicLevel(1);
      setRelicPassive('');
    }
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      const id = initialData?.id || (typeof crypto !== 'undefined' && crypto.randomUUID 
        ? crypto.randomUUID() 
        : Math.random().toString(36).substring(2, 15));

      await onSave({
        id,
        name,
        rarity,
        element,
        role,
        gearSets: selectedSets,
        gearStats,
        hp: Number(hp) || 0,
        atk: Number(atk) || 0,
        def: Number(def) || 0,
        critRate: Number(critRate) || 0,
        critDamage: Number(critDamage) || 0,
        accuracy: Number(accuracy) || 0,
        resistance: Number(resistance) || 0,
        level: Number(level) || 60,
        rank: Number(rank) || 6,
        totalSpeed: Number(totalSpeed) || 100,
        strategyNotes,
        a1SingleTarget,
        a2SingleTarget,
        a3SingleTarget,
        awakeningStars,
        blessingName,
        hasWarmaster,
        hasGiantSlayer,
        hasEagleEye,
        providesDecreaseDef,
        providesWeaken,
        providesSpeedAura,
        providesIncreaseSpeed,
        providesIncreaseAtk,
        providesIncreaseDef,
        silverInvestment: Number(silverInvestment) || 0,
        valueCheckNote,
        relicName,
        relicLevel: Number(relicLevel) || 1,
        relicPassive
      });
      
      const key = initialData ? `raid_draft_edit_${initialData.id}` : 'raid_draft_new';
      localStorage.removeItem(key);
      onClose();
    } catch (error) {
      console.error("Modal Submit Error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSet = (set: string) => {
    setSelectedSets(prev => 
      prev.includes(set) ? prev.filter(s => s !== set) : [...prev, set]
    );
  };

  const handleSelectBaseChampion = (base: BaseChampion) => {
    setName(base.name);
    setRarity(base.rarity);
    setElement(base.element);
    setRole(base.role);
    setHp(base.baseHp);
    setAtk(base.baseAtk);
    setDef(base.baseDef);
    setTotalSpeed(base.baseSpeed);
    setIsDropdownOpen(false);
    setSearchFilter('');
  };

  const filteredBaseChampions = RAID_CHAMPIONS.filter(c => 
    c.name.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const isEdit = !!initialData;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-card border border-border w-full max-w-md rounded-2xl p-6 shadow-2xl my-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold">{isEdit ? 'Update Champion' : 'Summon Champion'}</h2>
                {hasDraft && !isEdit && (
                  <button 
                    onClick={clearDraft}
                    className="text-[10px] font-bold text-destructive uppercase tracking-widest hover:underline"
                  >
                    Clear Draft
                  </button>
                )}
              </div>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col max-h-[80vh]">
              <div className="flex-1 overflow-y-auto pr-2 no-scrollbar space-y-4 pb-4">
                {!isEdit && (
                <div className="relative">
                  <label className="block text-xs font-medium text-muted-foreground uppercase mb-1 flex items-center gap-1">
                    <Sparkles size={10} className="text-primary" />
                    Quick Select Base Champion
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search size={14} className="text-muted-foreground" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search RAID champions..."
                      value={searchFilter}
                      onFocus={() => setIsDropdownOpen(true)}
                      onChange={(e) => {
                        setSearchFilter(e.target.value);
                        setIsDropdownOpen(true);
                      }}
                      className="w-full bg-secondary border border-border rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  
                  <AnimatePresence>
                    {isDropdownOpen && searchFilter && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-xl max-h-48 overflow-y-auto no-scrollbar"
                      >
                        {filteredBaseChampions.length > 0 ? (
                          filteredBaseChampions.map((base) => (
                            <button
                              key={base.name}
                              type="button"
                              onClick={() => handleSelectBaseChampion(base)}
                              className="w-full text-left px-4 py-2 text-sm hover:bg-primary/10 transition-colors flex justify-between items-center border-b border-border/50 last:border-0"
                            >
                              <span className="font-medium">{base.name}</span>
                              <span className="text-[10px] uppercase font-bold text-muted-foreground opacity-70">
                                {base.rarity} • {base.element}
                              </span>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-xs text-muted-foreground italic">
                            No champion found. Continue typing to add custom.
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Name</label>
                <input
                  autoFocus
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="e.g. Kael, Arbiter..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Rank (Stars)</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5, 6].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRank(r)}
                        className={`flex-1 py-1 rounded-md text-[10px] font-bold border transition-all ${
                          rank >= r 
                            ? 'bg-primary border-primary text-primary-foreground' 
                            : 'bg-secondary border-border text-muted-foreground'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Level</label>
                  <input
                    type="number"
                    value={level}
                    onChange={e => setLevel(e.target.value)}
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-medium text-muted-foreground uppercase">Total Speed</label>
                  <StatDiff current={Number(totalSpeed)} previous={initialData?.totalSpeed || 0} />
                </div>
                <input
                  type="number"
                  value={totalSpeed}
                  onChange={e => setTotalSpeed(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Rarity</label>
                  <select
                    value={rarity}
                    onChange={e => setRarity(e.target.value as Rarity)}
                    className="w-full bg-secondary border border-border rounded-lg px-2 py-2 text-sm"
                  >
                    <option value="Rare">Rare</option>
                    <option value="Epic">Epic</option>
                    <option value="Legendary">Legendary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Element</label>
                  <select
                    value={element}
                    onChange={e => setElement(e.target.value as Element)}
                    className="w-full bg-secondary border border-border rounded-lg px-2 py-2 text-sm"
                  >
                    <option value="Magic">Magic</option>
                    <option value="Spirit">Spirit</option>
                    <option value="Force">Force</option>
                    <option value="Void">Void</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Role</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value as Role)}
                    className="w-full bg-secondary border border-border rounded-lg px-2 py-2 text-sm"
                  >
                    <option value="Attack">Attack</option>
                    <option value="Defense">Defense</option>
                    <option value="Support">Support</option>
                    <option value="HP">HP</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Gear Sets</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {GEAR_SETS.map(set => (
                    <button
                      key={set}
                      type="button"
                      onClick={() => toggleSet(set)}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors ${
                        selectedSets.includes(set)
                          ? 'bg-primary border-primary text-primary-foreground'
                          : 'bg-secondary border-border text-muted-foreground hover:border-muted-foreground'
                      }`}
                    >
                      {set}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground uppercase mb-2">Champion Stats</label>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase">HP</label>
                      <StatDiff current={Number(hp)} previous={initialData?.hp || 0} isKeyStat />
                    </div>
                    <input
                      type="number"
                      value={hp}
                      onChange={e => setHp(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase">ATK</label>
                      <StatDiff current={Number(atk)} previous={initialData?.atk || 0} />
                    </div>
                    <input
                      type="number"
                      value={atk}
                      onChange={e => setAtk(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase">DEF</label>
                      <StatDiff current={Number(def)} previous={initialData?.def || 0} />
                    </div>
                    <input
                      type="number"
                      value={def}
                      onChange={e => setDef(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase">Crit Rate %</label>
                      <StatDiff current={Number(critRate)} previous={initialData?.critRate || 0} />
                    </div>
                    <input
                      type="number"
                      value={critRate}
                      onChange={e => setCritRate(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase">Crit Damage %</label>
                      <StatDiff current={Number(critDamage)} previous={initialData?.critDamage || 0} />
                    </div>
                    <input
                      type="number"
                      value={critDamage}
                      onChange={e => setCritDamage(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase">Accuracy</label>
                      <StatDiff current={Number(accuracy)} previous={initialData?.accuracy || 0} isKeyStat />
                    </div>
                    <input
                      type="number"
                      value={accuracy}
                      onChange={e => setAccuracy(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div className="col-span-2">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase">Resistance</label>
                      <StatDiff current={Number(resistance)} previous={initialData?.resistance || 0} />
                    </div>
                    <input
                      type="number"
                      value={resistance}
                      onChange={e => setResistance(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>

                <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Notes / Other Stats</label>
                <textarea
                  value={gearStats}
                  onChange={e => setGearStats(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[60px] resize-none"
                  placeholder="Any other details..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground uppercase mb-1">Strategy Notes</label>
                <textarea
                  value={strategyNotes}
                  onChange={e => setStrategyNotes(e.target.value)}
                  className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[80px] resize-none"
                  placeholder="e.g. Use for Clan Boss, focus on Accuracy..."
                />
              </div>

              <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 space-y-3">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={16} className="text-primary" />
                  <label className="block text-xs font-bold text-primary uppercase tracking-wider">Re-Gear Investment Tracker</label>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Silver Spent (e.g. 777k)</label>
                    <input
                      type="number"
                      value={silverInvestment}
                      onChange={e => setSilverInvestment(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="Amount in silver..."
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-muted-foreground uppercase mb-1">Value Check Note</label>
                    <textarea
                      value={valueCheckNote}
                      onChange={e => setValueCheckNote(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[60px] resize-none"
                      placeholder="Did the stats improve as expected? Was it worth it?"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border space-y-3">
                <label className="block text-xs font-bold text-primary uppercase tracking-wider">Skill Target Types (Nether Spider Prep)</label>
                <div className="grid grid-cols-1 gap-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={a1SingleTarget}
                      onChange={e => setA1SingleTarget(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-sm text-foreground group-hover:text-primary transition-colors">A1: Single Target Only</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={a2SingleTarget}
                      onChange={e => setA2SingleTarget(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-sm text-foreground group-hover:text-primary transition-colors">A2: Single Target Only</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={a3SingleTarget}
                      onChange={e => setA3SingleTarget(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-sm text-foreground group-hover:text-primary transition-colors">A3: Single Target Only</span>
                  </label>
                </div>
              </div>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border space-y-4">
                <label className="block text-xs font-bold text-primary uppercase tracking-wider">Awakening</label>
                
                <div>
                  <label className="block text-[10px] font-medium text-muted-foreground uppercase mb-2">Awakening Stars</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5, 6].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setAwakeningStars(awakeningStars === star ? 0 : star)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all border ${
                          awakeningStars >= star 
                            ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                            : 'bg-secondary border-border text-muted-foreground hover:border-primary/50'
                        }`}
                      >
                        <Plus size={14} className={awakeningStars >= star ? 'rotate-45' : ''} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-muted-foreground uppercase mb-1">Blessing Name</label>
                  <input
                    type="text"
                    value={blessingName}
                    onChange={e => setBlessingName(e.target.value)}
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="e.g. Life Harvest, Brimstone..."
                  />
                </div>
              </div>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border space-y-3">
                <label className="block text-xs font-bold text-primary uppercase tracking-wider">Relic Registry</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-medium text-muted-foreground uppercase mb-1">Relic Name</label>
                    <input
                      type="text"
                      value={relicName}
                      onChange={e => setRelicName(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      placeholder="e.g. Gilded Dragonstone"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-muted-foreground uppercase mb-1">Relic Level</label>
                    <input
                      type="number"
                      value={relicLevel}
                      onChange={e => setRelicLevel(e.target.value)}
                      className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      min="1"
                      max="16"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-muted-foreground uppercase mb-1">Hidden Passive / Effect</label>
                  <textarea
                    value={relicPassive}
                    onChange={e => setRelicPassive(e.target.value)}
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 min-h-[60px] resize-none"
                    placeholder="What does the relic actually do?"
                  />
                </div>
              </div>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border space-y-3">
                <label className="block text-xs font-bold text-primary uppercase tracking-wider">Masteries</label>
                <div className="grid grid-cols-1 gap-2">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={hasWarmaster}
                      onChange={e => setHasWarmaster(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-sm text-foreground group-hover:text-primary transition-colors">Warmaster</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={hasGiantSlayer}
                      onChange={e => setHasGiantSlayer(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-sm text-foreground group-hover:text-primary transition-colors">Giant Slayer</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={hasEagleEye}
                      onChange={e => setHasEagleEye(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-sm text-foreground group-hover:text-primary transition-colors">Eagle Eye (+50 Acc)</span>
                  </label>
                </div>
              </div>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border space-y-3">
                <label className="block text-xs font-bold text-primary uppercase tracking-wider">Key Buffs & Debuffs</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={providesDecreaseDef}
                      onChange={e => setProvidesDecreaseDef(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-xs text-foreground group-hover:text-primary transition-colors">Dec DEF</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={providesWeaken}
                      onChange={e => setProvidesWeaken(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-xs text-foreground group-hover:text-primary transition-colors">Weaken</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={providesSpeedAura}
                      onChange={e => setProvidesSpeedAura(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-xs text-foreground group-hover:text-primary transition-colors">Speed Aura</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={providesIncreaseSpeed}
                      onChange={e => setProvidesIncreaseSpeed(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-xs text-foreground group-hover:text-primary transition-colors">Inc SPD</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={providesIncreaseAtk}
                      onChange={e => setProvidesIncreaseAtk(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-xs text-foreground group-hover:text-primary transition-colors">Inc ATK</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={providesIncreaseDef}
                      onChange={e => setProvidesIncreaseDef(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50 bg-secondary"
                    />
                    <span className="text-xs text-foreground group-hover:text-primary transition-colors">Inc DEF</span>
                  </label>
                </div>
              </div>

              </div>

              <div className="pt-4 border-t border-border mt-4 bg-card sticky bottom-0 z-20">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      {isEdit ? 'Updating...' : 'Summoning...'}
                    </>
                  ) : (
                    <>
                      {isEdit ? <Save size={18} /> : <Plus size={18} />}
                      {isEdit ? 'Save Progress' : 'Summon to Armory'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
