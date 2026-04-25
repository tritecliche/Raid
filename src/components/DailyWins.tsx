import React, { useState } from 'react';
import { Star, Plus, Trash2, Trophy } from 'lucide-react';
import { DailyWin } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface DailyWinsProps {
  wins: DailyWin[];
  onAdd: (text: string) => void;
  onDelete: (id: string) => void;
}

export const DailyWins: React.FC<DailyWinsProps> = ({ wins, onAdd, onDelete }) => {
  const [newWin, setNewWin] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWin.trim()) return;
    onAdd(newWin.trim());
    setNewWin('');
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-lg overflow-hidden relative">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full -mr-16 -mt-16" />
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <h3 className="font-bold flex items-center gap-2 text-amber-500">
          <Trophy size={20} />
          Daily Wins
        </h3>
        <span className="text-[10px] font-black bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded uppercase tracking-widest">
          Ticker
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 relative z-10">
        <div className="relative">
          <input
            type="text"
            value={newWin}
            onChange={(e) => setNewWin(e.target.value)}
            placeholder="Log a small win..."
            className="w-full bg-secondary border border-border rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
          />
          <button
            type="submit"
            disabled={!newWin.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-amber-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Plus size={18} />
          </button>
        </div>
      </form>

      <div className="space-y-3 relative z-10 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {wins.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((win) => (
            <motion.div
              key={win.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group flex items-center justify-between bg-secondary/30 border border-white/5 p-3 rounded-xl hover:border-amber-500/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Star size={24} className="text-amber-500 fill-amber-500 animate-pulse" />
                  <div className="absolute inset-0 bg-amber-500 blur-lg opacity-20" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground leading-tight">{win.text}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
                    {new Date(win.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onDelete(win.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-destructive transition-all rounded-lg hover:bg-destructive/10"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {wins.length === 0 && (
          <div className="text-center py-10 border-2 border-dashed border-border rounded-xl">
            <Star size={32} className="text-muted-foreground/20 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground font-medium">No wins logged today. Go get 'em!</p>
          </div>
        )}
      </div>
    </div>
  );
};
