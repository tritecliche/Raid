import { Element, Rarity, Role } from '../types';

// Jessica's two 10-champion decks, from her Dec 7, 2026 email ("raid gf stuff"),
// copied from her optimiser. Rarity and type come from ayumilove's champion
// list (checked Dec 13, 2026); the rest is from the email.
export interface MyChampion {
  deck: 1 | 2;
  name: string;
  rarity: Rarity;
  element: Element;
  role: Role;
  rank: number;
  level: number;
  speed: number;
  accuracy: number;
  resistance: number;
  jobs: string[];
}

export const MY_CHAMPIONS: MyChampion[] = [
  { deck: 1, name: 'Cardiel', rarity: 'Legendary', element: 'Void', role: 'Support', rank: 6, level: 60, speed: 240, accuracy: 140, resistance: 144, jobs: ['Heal', 'Cleanse', 'Block Debuffs', 'Revive'] },
  { deck: 1, name: 'Achak', rarity: 'Epic', element: 'Force', role: 'Support', rank: 6, level: 60, speed: 201, accuracy: 180, resistance: 87, jobs: ['Heal', 'Block Debuffs', 'Speed/TM', 'HP Burn', 'Speed ctrl'] },
  { deck: 1, name: 'Ezio', rarity: 'Legendary', element: 'Spirit', role: 'Attack', rank: 6, level: 60, speed: 193, accuracy: 317, resistance: 196, jobs: ['DMG', 'Strip', 'Dec DEF'] },
  { deck: 1, name: 'Luria', rarity: 'Epic', element: 'Spirit', role: 'Attack', rank: 4, level: 32, speed: 132, accuracy: 158, resistance: 57, jobs: ['DMG', 'Heal Red.', 'Speed ctrl', 'Block Buffs', 'Strip', 'Dec DEF'] },
  { deck: 1, name: 'Arix', rarity: 'Legendary', element: 'Magic', role: 'HP', rank: 6, level: 60, speed: 125, accuracy: 226, resistance: 61, jobs: ['Protect', 'Strip'] },
  { deck: 1, name: 'Siegehulk', rarity: 'Epic', element: 'Magic', role: 'Attack', rank: 5, level: 50, speed: 113, accuracy: 35, resistance: 69, jobs: ['DMG', 'Speed ctrl', 'Dec DEF'] },
  { deck: 1, name: 'Peydma', rarity: 'Epic', element: 'Void', role: 'Defense', rank: 6, level: 60, speed: 149, accuracy: 231, resistance: 124, jobs: ['Strip'] },
  { deck: 1, name: 'Thylessia', rarity: 'Epic', element: 'Force', role: 'Attack', rank: 4, level: 38, speed: 136, accuracy: 58, resistance: 49, jobs: ['DMG', 'Dec DEF'] },
  { deck: 1, name: 'Rearguard Sergeant', rarity: 'Epic', element: 'Force', role: 'Defense', rank: 5, level: 50, speed: 143, accuracy: 140, resistance: 154, jobs: ['Heal', 'Protect', 'Dec DEF'] },
  { deck: 1, name: 'Apothecary', rarity: 'Rare', element: 'Magic', role: 'Support', rank: 6, level: 60, speed: 122, accuracy: 23, resistance: 116, jobs: ['Heal', 'Speed/TM'] },
  { deck: 2, name: 'Vallaryn', rarity: 'Legendary', element: 'Magic', role: 'Attack', rank: 6, level: 60, speed: 207, accuracy: 183, resistance: 85, jobs: ['DMG', 'Heal', 'Heal Red.', 'Dec DEF'] },
  { deck: 2, name: 'Gurptuk', rarity: 'Legendary', element: 'Force', role: 'Support', rank: 5, level: 50, speed: 180, accuracy: 93, resistance: 59, jobs: ['Heal', 'Cleanse', 'Protect', 'Block Buffs'] },
  { deck: 2, name: 'Xenomorph', rarity: 'Legendary', element: 'Magic', role: 'Attack', rank: 6, level: 60, speed: 173, accuracy: 235, resistance: 74, jobs: ['DMG'] },
  { deck: 2, name: 'Achak', rarity: 'Epic', element: 'Force', role: 'Support', rank: 4, level: 19, speed: 144, accuracy: 165, resistance: 66, jobs: ['Block Debuffs', 'HP Burn', 'Speed ctrl'] },
  { deck: 2, name: 'Hilda', rarity: 'Epic', element: 'Force', role: 'Attack', rank: 5, level: 50, speed: 116, accuracy: 95, resistance: 85, jobs: ['DMG', 'Heal Red.', 'Strip'] },
  { deck: 2, name: 'Scyl', rarity: 'Legendary', element: 'Magic', role: 'Defense', rank: 5, level: 24, speed: 145, accuracy: 69, resistance: 148, jobs: ['Heal', 'Revive', 'Protect', 'Speed/TM', 'Speed ctrl'] },
  { deck: 2, name: 'Rugnor', rarity: 'Epic', element: 'Void', role: 'Attack', rank: 4, level: 40, speed: 110, accuracy: 49, resistance: 96, jobs: ['DMG', 'Dec DEF'] },
  { deck: 2, name: 'Skeletor', rarity: 'Legendary', element: 'Spirit', role: 'Support', rank: 5, level: 50, speed: 149, accuracy: 115, resistance: 44, jobs: ['Speed ctrl', 'Strip'] },
  { deck: 2, name: 'Dorothy', rarity: 'Legendary', element: 'Spirit', role: 'Support', rank: 6, level: 42, speed: 175, accuracy: 231, resistance: 92, jobs: ['Strip', 'Dec DEF'] },
  { deck: 2, name: 'Morag', rarity: 'Epic', element: 'Spirit', role: 'Defense', rank: 5, level: 50, speed: 123, accuracy: 134, resistance: 71, jobs: [] },
];
