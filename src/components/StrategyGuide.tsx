import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';

interface StrategyGuideProps {
  isOpen: boolean;
  onClose: () => void;
  bossName: string;
}

const STRATEGIES: Record<string, { title: string; steps: string[] }> = {
  'Nether Spider': {
    title: 'Nether Spider (Agreth) Strategy',
    steps: [
      'Turn Auto OFF at 50% of Wave 2 to ensure all skills are off cooldown.',
      'Target the Big Boss directly. Avoid hitting the spiderlings unless using specific counter-strategies.',
      'A1 attacks ONLY for everyone except Ezio (or your main damage dealer/cleanser).',
      "Keep Tuhanarak's (or your cleanser's) cleanse ready for the poisons and debuffs immediately after the boss moves."
    ]
  },
  'Magma Dragon': {
    title: 'Magma Dragon (Kuldath) Strategy',
    steps: [
      'Provoke is Essential: Keep the boss Provoked at all times to prevent its devastating AoE and life-exchange skills.',
      'High HP/DEF for Provoker: Your Provoker must be tanky enough to withstand high single-target damage.',
      'Bring a Support Cleanser: Essential to remove Heal Reduction or Stuns from your Provoker.',
      'Keep Decrease ATK Active: Minimize incoming damage to ensure your team survives the boss\'s single-target blows.'
    ]
  }
};

export const StrategyGuide: React.FC<StrategyGuideProps> = ({ isOpen, onClose, bossName }) => {
  const strategy = Object.entries(STRATEGIES).find(([key]) => 
    bossName.toLowerCase().includes(key.toLowerCase())
  )?.[1];

  // Handle browser back button and Escape key
  useEffect(() => {
    if (!isOpen) return;

    // Push a new state to history so back button works
    window.history.pushState({ modal: 'strategy' }, '');

    const handlePopState = () => {
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
      // If we're closing manually (not via back button), remove the fake history entry
      if (window.history.state?.modal === 'strategy') {
        window.history.back();
      }
    };
  }, [isOpen, onClose]);

  if (!strategy) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/90 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-card border border-primary/30 w-full max-w-lg rounded-3xl p-8 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full -mr-16 -mt-16" />
            
            <div className="flex justify-between items-start mb-6 relative z-10 shrink-0">
              <div className="flex items-center gap-3">
                <button 
                  onClick={onClose}
                  className="md:hidden p-2 -ml-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft size={24} />
                </button>
                <div className="p-3 bg-primary/20 rounded-2xl text-primary">
                  <BookOpen size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black uppercase tracking-tighter italic text-primary">Boss Strategy</h2>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{strategy.title}</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="hidden md:block p-2 hover:bg-secondary rounded-full transition-colors text-muted-foreground hover:text-foreground"
                aria-label="Close Strategy Guide"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6 relative z-10 overflow-y-auto pr-2 custom-scrollbar flex-1">
              <div className="bg-secondary/30 border border-white/5 p-4 rounded-2xl flex items-start gap-4">
                <AlertTriangle className="text-yellow-500 shrink-0 mt-1" size={20} />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Following these steps precisely is critical for success. One wrong AoE can trigger a counter-attack wipe!
                </p>
              </div>

              <div className="space-y-4">
                {strategy.steps.map((step, idx) => (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={idx}
                    className="flex gap-4 group"
                  >
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-black text-sm group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        {idx + 1}
                      </div>
                      {idx < strategy.steps.length - 1 && (
                        <div className="w-0.5 h-full bg-primary/10 my-1" />
                      )}
                    </div>
                    <div className="pb-4">
                      <h4 className="text-xs font-black text-primary uppercase tracking-widest mb-1">Step {idx + 1}</h4>
                      <p className="text-sm text-foreground leading-relaxed font-medium">
                        {step}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="pt-6 shrink-0 relative z-10">
              <button
                onClick={onClose}
                className="w-full bg-primary text-primary-foreground font-black uppercase tracking-widest py-4 rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={20} />
                Understood, Commander
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
