import { GearSet, RoleBenchmark } from './types';

export const GEAR_SETS: GearSet[] = [
  { id: 'speed', name: 'Speed', pieces: 2, bonus: { stat: 'speed', value: 12, isPercent: true } },
  { id: 'accuracy', name: 'Accuracy', pieces: 2, bonus: { stat: 'accuracy', value: 40, isPercent: false } },
  { id: 'perception', name: 'Perception', pieces: 2, bonus: { stat: 'speed', value: 5, isPercent: true } }, // Approximate
  { id: 'crit_rate', name: 'Crit Rate', pieces: 2, bonus: { stat: 'critRate', value: 12, isPercent: false } },
  { id: 'life', name: 'Life', pieces: 2, bonus: { stat: 'hp', value: 15, isPercent: true } },
  { id: 'offense', name: 'Offense', pieces: 2, bonus: { stat: 'atk', value: 15, isPercent: true } },
  { id: 'defense', name: 'Defense', pieces: 2, bonus: { stat: 'def', value: 15, isPercent: true } },
  { id: 'crit_damage', name: 'Crit Damage', pieces: 2, bonus: { stat: 'critDamage', value: 20, isPercent: false } },
  { id: 'resistance', name: 'Resistance', pieces: 2, bonus: { stat: 'resistance', value: 40, isPercent: false } },
];

export const ROLE_BENCHMARKS: RoleBenchmark[] = [
  {
    role: 'Nuker',
    description: 'Deals massive damage. Needs high crit and attack/defense/hp depending on scaling.',
    priorityStats: ['critRate', 'critDamage', 'atk', 'speed'],
    recommendedValues: {
      critRate: '100%',
      critDamage: '200%+',
      speed: '170-200+',
    }
  },
  {
    role: 'Debuffer',
    description: 'Lands critical debuffs like Decrease Def. Needs high accuracy and speed.',
    priorityStats: ['accuracy', 'speed', 'hp', 'def'],
    recommendedValues: {
      accuracy: '200-300+',
      speed: '220-250+',
      hp: '40k+',
    }
  },
  {
    role: 'Speed Booster',
    description: 'Goes first to boost team turn meter. Highest priority is Speed.',
    priorityStats: ['speed', 'hp', 'def', 'resistance'],
    recommendedValues: {
      speed: '280-350+',
      hp: '35k+',
    }
  },
  {
    role: 'Support/Healer',
    description: 'Keeps team alive. Needs survivability and enough speed to cycle turns.',
    priorityStats: ['hp', 'def', 'speed', 'resistance'],
    recommendedValues: {
      hp: '50k+',
      def: '2.5k+',
      speed: '200+',
    }
  }
];
