import React from 'react';
import { Shield, Sword, Heart, Zap, Star, Edit2, X, Scroll } from 'lucide-react';
import { Champion } from '../types';
import { motion } from 'motion/react';

interface ChampionCardProps {
  champion: Champion;
  onDelete: (id: string) => void;
  onEdit: (champion: Champion) => void;
}

const RoleIcon = ({ role }: { role: string }) => {
  switch (role) {
    case 'Attack': return <Sword size={16} />;
    case 'Defense': return <Shield size={16} />;
    case 'Support': return <Zap size={16} />;
    case 'HP': return <Heart size={16} />;
    default: return null;
  }
};

export const ChampionCard: React.FC<ChampionCardProps> = ({ champion, onDelete, onEdit }) => {
  const rarityClass = `rarity-${champion.rarity.toLowerCase()}`;
  const elementClass = `element-${champion.element.toLowerCase()}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-card border border-border rounded-xl p-4 shadow-lg hover:border-primary/50 transition-colors group relative"
    >
      <div className="absolute top-2 right-2 flex items-center gap-1">
        <button
          onClick={() => onEdit(champion)}
          className="text-muted-foreground/50 hover:text-primary transition-colors p-1.5 bg-secondary/50 rounded-md border border-white/5 hover:border-primary/30"
          title="Edit Champion"
        >
          <Edit2 size={12} />
        </button>
        <button
          onClick={() => onDelete(champion.id)}
          className="text-muted-foreground/50 hover:text-destructive transition-colors p-1.5 bg-secondary/50 rounded-md border border-white/5 hover:border-destructive/30"
          title="Remove Champion"
        >
          <X size={12} />
        </button>
      </div>

      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className={`font-bold text-lg leading-tight ${rarityClass}`}>
            {champion.name}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className={`text-xs font-semibold uppercase tracking-wider ${elementClass}`}>
              {champion.element}
            </span>
            <span className="text-muted-foreground text-xs flex items-center gap-1">
              <RoleIcon role={champion.role} />
              {champion.role}
            </span>
          </div>
        </div>
        <div className="flex items-center bg-secondary px-2 py-1 rounded text-xs font-mono">
          {champion.rank}<Star size={10} className="ml-0.5 fill-yellow-500 text-yellow-500" />
          <span className="mx-1 text-muted-foreground">/</span>
          Lvl {champion.level}
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex justify-between items-center bg-secondary/50 p-2 rounded-lg border border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Speed</div>
            <div className="text-sm font-black text-primary flex items-center gap-1">
              <Zap size={12} />
              {champion.totalSpeed || 100}
            </div>
          </div>
          <div className="flex justify-between items-center bg-secondary/50 p-2 rounded-lg border border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">HP</div>
            <div className="text-sm font-black text-foreground">
              {champion.hp?.toLocaleString() || '-'}
            </div>
          </div>
          <div className="flex justify-between items-center bg-secondary/50 p-2 rounded-lg border border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">ATK</div>
            <div className="text-sm font-black text-foreground">
              {champion.atk?.toLocaleString() || '-'}
            </div>
          </div>
          <div className="flex justify-between items-center bg-secondary/50 p-2 rounded-lg border border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">DEF</div>
            <div className="text-sm font-black text-foreground">
              {champion.def?.toLocaleString() || '-'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-secondary/30 p-2 rounded-lg border border-white/5">
            <div className="text-[9px] text-muted-foreground font-bold uppercase mb-1">Crit Rate / Dmg</div>
            <div className="text-xs font-bold text-foreground">
              {champion.critRate || 0}% / {champion.critDamage || 0}%
            </div>
          </div>
          <div className="bg-secondary/30 p-2 rounded-lg border border-white/5">
            <div className="text-[9px] text-muted-foreground font-bold uppercase mb-1">Acc / Res</div>
            <div className="text-xs font-bold text-foreground">
              {champion.accuracy || 0} / {champion.resistance || 0}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs text-muted-foreground font-medium uppercase tracking-tighter">Gear Sets</div>
          <div className="flex flex-wrap gap-1">
            {champion.gearSets.length > 0 ? (
              champion.gearSets.map((set, idx) => (
                <span key={idx} className="bg-secondary text-secondary-foreground px-2 py-0.5 rounded-md text-[10px] font-bold border border-white/5">
                  {set}
                </span>
              ))
            ) : (
              <span className="text-muted-foreground text-[10px] italic">No sets assigned</span>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-white/5">
          <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5 flex items-center gap-2">
            Skills (Nether Spider)
          </div>
          <div className="flex gap-2">
            {[
              { label: 'A1', safe: champion.a1SingleTarget },
              { label: 'A2', safe: champion.a2SingleTarget },
              { label: 'A3', safe: champion.a3SingleTarget }
            ].map((skill, idx) => (
              <div key={idx} className="flex items-center gap-1 bg-secondary/30 px-2 py-1 rounded-md border border-white/5">
                <span className="text-[10px] font-bold text-muted-foreground">{skill.label}</span>
                {skill.safe ? (
                  <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center text-[10px] font-black border border-emerald-500/30" title="Safe: Single Target">S</span>
                ) : (
                  <span className="w-4 h-4 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center text-[10px] font-black border border-rose-500/30" title="Avoid: AoE">A</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {(champion.awakeningStars || champion.blessingName) && (
          <div className="pt-2 border-t border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5 flex items-center gap-2">
              Awakening
            </div>
            <div className="flex flex-col gap-1.5">
              {champion.awakeningStars ? (
                <div className="flex gap-0.5">
                  {[...Array(6)].map((_, i) => (
                    <Star
                      key={i}
                      size={10}
                      className={i < (champion.awakeningStars || 0) ? "fill-primary text-primary" : "text-muted-foreground/30"}
                    />
                  ))}
                </div>
              ) : null}
              {champion.blessingName && (
                <div className="text-[11px] font-medium text-primary/90 leading-tight">
                  {champion.blessingName}
                </div>
              )}
            </div>
          </div>
        )}

        {(champion.hasWarmaster || champion.hasGiantSlayer || champion.hasEagleEye) && (
          <div className="pt-2 border-t border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5">Masteries</div>
            <div className="flex flex-wrap gap-1">
              {champion.hasWarmaster && <span className="bg-orange-500/20 text-orange-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-orange-500/30">Warmaster</span>}
              {champion.hasGiantSlayer && <span className="bg-orange-500/20 text-orange-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-orange-500/30">Giant Slayer</span>}
              {champion.hasEagleEye && <span className="bg-blue-500/20 text-blue-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-blue-500/30">Eagle Eye</span>}
            </div>
          </div>
        )}

        {(champion.providesDecreaseDef || champion.providesWeaken || champion.providesSpeedAura || champion.providesIncreaseSpeed || champion.providesIncreaseAtk || champion.providesIncreaseDef) && (
          <div className="pt-2 border-t border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5">Key Utility</div>
            <div className="flex flex-wrap gap-1">
              {champion.providesDecreaseDef && <span className="bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-red-500/30">Dec DEF</span>}
              {champion.providesWeaken && <span className="bg-purple-500/20 text-purple-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-purple-500/30">Weaken</span>}
              {champion.providesSpeedAura && <span className="bg-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-emerald-500/30">Speed Aura</span>}
              {champion.providesIncreaseSpeed && <span className="bg-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-emerald-500/30">Inc SPD</span>}
              {champion.providesIncreaseAtk && <span className="bg-blue-500/20 text-blue-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-blue-500/30">Inc ATK</span>}
              {champion.providesIncreaseDef && <span className="bg-slate-500/20 text-slate-500 px-1.5 py-0.5 rounded text-[9px] font-bold border border-slate-500/30">Inc DEF</span>}
            </div>
          </div>
        )}

        {champion.gearStats && (
          <div className="pt-2 border-t border-white/5">
            <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Artifact Details</div>
            <p className="text-xs text-muted-foreground line-clamp-3 italic leading-relaxed">
              {champion.gearStats}
            </p>
          </div>
        )}

        {champion.strategyNotes && (
          <div className="pt-3 mt-1 border-t border-white/5">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Scroll size={12} className="text-primary" />
              <div className="text-[10px] text-primary font-bold uppercase tracking-widest">Strategy Notes</div>
            </div>
            <p className="text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap break-words">
              {champion.strategyNotes}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
