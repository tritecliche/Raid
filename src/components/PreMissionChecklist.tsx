import React, { useState } from 'react';
import { CheckCircle2, Circle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PreMissionChecklist: React.FC = () => {
  const [items, setItems] = useState([
    { id: 1, text: 'Are you alert?', checked: false },
    { id: 2, text: 'Phone 2 Ready?', checked: false },
    { id: 3, text: 'Manual Guide Open?', checked: false },
  ]);

  const toggleItem = (id: number) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const allChecked = items.every(item => item.checked);

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-lg relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16" />
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <h3 className="font-bold flex items-center gap-2 text-primary">
          <ShieldCheck size={20} />
          Pre-Mission Checklist
        </h3>
        <AnimatePresence>
          {allChecked && (
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="text-[10px] font-black bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded uppercase tracking-widest"
            >
              Ready for Battle
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="space-y-3 relative z-10">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => toggleItem(item.id)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
              item.checked 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' 
                : 'bg-secondary/30 border-white/5 text-muted-foreground hover:border-primary/30'
            }`}
          >
            {item.checked ? (
              <CheckCircle2 size={20} className="shrink-0" />
            ) : (
              <Circle size={20} className="shrink-0" />
            )}
            <span className={`text-sm font-bold ${item.checked ? 'line-through opacity-70' : ''}`}>
              {item.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
