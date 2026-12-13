import { Sparkles } from 'lucide-react';
import { Champion, Team } from '../types';
import { MY_CHAMPIONS } from '../constants/myChampions';
import { newId } from '../useLocalState';

interface MyRosterProps {
  champions: Champion[];
  teams: Team[];
  onAdd: (champions: Champion[], teams: Team[]) => void;
}

const sameChampion = (c: Champion, m: (typeof MY_CHAMPIONS)[number]) =>
  c.name.toLowerCase() === m.name.toLowerCase() && c.rank === m.rank && c.level === m.level;

export function MyRoster({ champions, teams, onAdd }: MyRosterProps) {
  const missing = MY_CHAMPIONS.filter(m => !champions.some(c => sameChampion(c, m)));
  if (missing.length === 0) return null;

  const addRoster = () => {
    const ok = window.confirm(
      `Add ${missing.length} champions from your Dec 7 decks, with their speed, accuracy and resistance?` +
      (missing.length < MY_CHAMPIONS.length ? `\n\n${MY_CHAMPIONS.length - missing.length} are already in your armory and will be skipped.` : '')
    );
    if (!ok) return;

    const added: Champion[] = missing.map(m => ({
      id: newId(),
      name: m.name,
      rarity: m.rarity,
      element: m.element,
      role: m.role,
      rank: m.rank,
      level: m.level,
      totalSpeed: m.speed,
      accuracy: m.accuracy,
      resistance: m.resistance,
      gearSets: [],
      providesDecreaseDef: m.jobs.includes('Dec DEF'),
      strategyNotes: m.jobs.length ? `Team jobs: ${m.jobs.join(', ')}` : undefined,
    }));

    // Build Deck 1 and Deck 2 presets from everyone now in the armory, unless they exist already.
    const all = [...champions, ...added];
    const newTeams: Team[] = ([1, 2] as const)
      .filter(deck => !teams.some(t => t.name === `Deck ${deck}`))
      .map(deck => ({
        id: newId(),
        name: `Deck ${deck}`,
        notes: 'From your Dec 7 email.',
        championIds: MY_CHAMPIONS.filter(m => m.deck === deck)
          .map(m => all.find(c => sameChampion(c, m))?.id)
          .filter((id): id is string => Boolean(id)),
      }));

    onAdd(added, newTeams);
  };

  return (
    <div className="bg-card border border-primary/40 rounded-xl p-6 shadow-lg">
      <h3 className="font-bold mb-2 flex items-center gap-2">
        <Sparkles size={18} className="text-primary" />
        Your Dec 7 decks
      </h3>
      <p className="text-xs text-muted-foreground mb-4">
        Add the {missing.length === MY_CHAMPIONS.length ? '20' : missing.length} champions from your two decks in one tap, plus Deck 1 and Deck 2 team presets.
      </p>
      <button
        onClick={addRoster}
        className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider hover:opacity-90"
      >
        Add my champions
      </button>
    </div>
  );
}
