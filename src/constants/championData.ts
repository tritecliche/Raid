import { Rarity, Element, Role } from '../types';

export interface BaseChampion {
  name: string;
  rarity: Rarity;
  element: Element;
  role: Role;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpeed: number;
}

export const RAID_CHAMPIONS: BaseChampion[] = [
  { name: 'Tuhanarak', rarity: 'Legendary', element: 'Void', role: 'Support', baseHp: 21135, baseAtk: 903, baseDef: 1321, baseSpeed: 106 },
  { name: 'Warpriest', rarity: 'Rare', element: 'Magic', role: 'Support', baseHp: 14700, baseAtk: 1002, baseDef: 958, baseSpeed: 93 },
  { name: 'Kael', rarity: 'Rare', element: 'Magic', role: 'Attack', baseHp: 13710, baseAtk: 1200, baseDef: 848, baseSpeed: 103 },
  { name: 'Elhain', rarity: 'Rare', element: 'Magic', role: 'Attack', baseHp: 13215, baseAtk: 1244, baseDef: 804, baseSpeed: 107 },
  { name: 'Athel', rarity: 'Rare', element: 'Magic', role: 'Attack', baseHp: 14040, baseAtk: 1189, baseDef: 859, baseSpeed: 102 },
  { name: 'Galek', rarity: 'Rare', element: 'Magic', role: 'Attack', baseHp: 14535, baseAtk: 1156, baseDef: 881, baseSpeed: 101 },
  { name: 'Arbiter', rarity: 'Legendary', element: 'Void', role: 'Support', baseHp: 18990, baseAtk: 1002, baseDef: 1211, baseSpeed: 110 },
  { name: 'Scyl of the Drakes', rarity: 'Legendary', element: 'Magic', role: 'Support', baseHp: 19815, baseAtk: 947, baseDef: 1288, baseSpeed: 104 },
  { name: 'Apothecary', rarity: 'Rare', element: 'Magic', role: 'Support', baseHp: 15360, baseAtk: 892, baseDef: 1013, baseSpeed: 106 },
  { name: 'Coldheart', rarity: 'Rare', element: 'Void', role: 'Attack', baseHp: 12720, baseAtk: 1255, baseDef: 771, baseSpeed: 105 },
  { name: 'Ninja', rarity: 'Legendary', element: 'Magic', role: 'Attack', baseHp: 16020, baseAtk: 1509, baseDef: 958, baseSpeed: 101 },
  { name: 'Ronda', rarity: 'Legendary', element: 'Magic', role: 'Attack', baseHp: 15525, baseAtk: 1553, baseDef: 914, baseSpeed: 104 },
  { name: 'Artak', rarity: 'Legendary', element: 'Magic', role: 'HP', baseHp: 24285, baseAtk: 848, baseDef: 1123, baseSpeed: 98 },
  { name: 'Sun Wukong', rarity: 'Legendary', element: 'Spirit', role: 'Attack', baseHp: 15855, baseAtk: 1586, baseDef: 903, baseSpeed: 105 },
  { name: 'Mithrala Lifebane', rarity: 'Legendary', element: 'Void', role: 'Support', baseHp: 20475, baseAtk: 958, baseDef: 1354, baseSpeed: 104 },
  { name: 'UDK (Ultimate Deathknight)', rarity: 'Legendary', element: 'Force', role: 'Defense', baseHp: 18495, baseAtk: 903, baseDef: 1454, baseSpeed: 90 },
  { name: 'Madame Serris', rarity: 'Epic', element: 'Void', role: 'Support', baseHp: 16185, baseAtk: 1024, baseDef: 1101, baseSpeed: 102 },
  { name: 'Miscreated Monster', rarity: 'Epic', element: 'Magic', role: 'HP', baseHp: 23130, baseAtk: 914, baseDef: 1002, baseSpeed: 95 },
  { name: 'Stag Knight', rarity: 'Epic', element: 'Spirit', role: 'Support', baseHp: 17505, baseAtk: 1013, baseDef: 1123, baseSpeed: 107 },
  { name: 'Deacon Armstrong', rarity: 'Epic', element: 'Spirit', role: 'Support', baseHp: 16515, baseAtk: 1035, baseDef: 1068, baseSpeed: 100 },
];
