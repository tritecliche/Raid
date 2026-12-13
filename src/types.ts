export type Rarity = 'Rare' | 'Epic' | 'Legendary';
export type Element = 'Magic' | 'Spirit' | 'Force' | 'Void';
export type Role = 'Attack' | 'Defense' | 'Support' | 'HP';

export interface GearSet {
  id: string;
  name: string;
  pieces: 2 | 4;
  bonus: {
    stat: keyof ChampionStats;
    value: number;
    isPercent: boolean;
  };
}

export interface ChampionStats {
  hp: number;
  atk: number;
  def: number;
  speed: number;
  critRate: number;
  critDamage: number;
  accuracy: number;
  resistance: number;
}

export interface RoleBenchmark {
  role: string;
  description: string;
  priorityStats: (keyof ChampionStats)[];
  recommendedValues: {
    [key in keyof ChampionStats]?: string;
  };
}

export interface Champion {
  id: string;
  name: string;
  rarity: Rarity;
  element: Element;
  role: Role;
  gearSets: string[];
  gearStats?: string;
  // Detailed Stats
  hp?: number;
  atk?: number;
  def?: number;
  critRate?: number;
  critDamage?: number;
  accuracy?: number;
  resistance?: number;
  level: number;
  rank: number;
  totalSpeed: number;
  strategyNotes?: string;
  a1SingleTarget?: boolean;
  a2SingleTarget?: boolean;
  a3SingleTarget?: boolean;
  awakeningStars?: number;
  blessingName?: string;
  // Masteries
  hasWarmaster?: boolean;
  hasGiantSlayer?: boolean;
  hasEagleEye?: boolean;
  // Key Buffs/Debuffs
  providesDecreaseDef?: boolean;
  providesWeaken?: boolean;
  providesSpeedAura?: boolean;
  providesIncreaseSpeed?: boolean;
  providesIncreaseAtk?: boolean;
  providesIncreaseDef?: boolean;
  silverInvestment?: number;
  valueCheckNote?: string;
  relicName?: string;
  relicLevel?: number;
  relicPassive?: string;
}

export interface Team {
  id: string;
  name: string;
  championIds: string[];
  notes?: string;
  userId?: string;
  optimalStage?: string;
  avgRunTime?: number; // in seconds
}

export interface Upgrade {
  id: string;
  championId: string;
  championName: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
  order: number;
}

export interface DailyWin {
  id: string;
  text: string;
  timestamp: string;
  userId?: string;
}

export interface UserProfile {
  email: string;
  role: 'admin' | 'user';
  recoveryMode?: boolean;
}
