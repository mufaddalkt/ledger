import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, PlusCircle, TrendingUp, TrendingDown, PieChart, BarChart3, Settings, Shield, Sparkles, X } from 'lucide-react';
import { soundEffects } from '../../utils/audio';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onOpenNewSale: () => void;
  onOpenNewExpense: () => void;
  onOpenNewBudget: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenNewSale,
  onOpenNewExpense,
  onOpenNewBudget,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = [
    {
      id: 'new-sale',
      label: 'Record New Sale',
      desc: 'Add enterprise contract, license, or direct sale',
      icon: TrendingUp,
      accent: 'text-lime',
      shortcut: 'S',
      action: () => {
        onClose();
        onOpenNewSale();
      }
    },
    {
      id: 'new-expense',
      label: 'Log New Expense',
      desc: 'Track infrastructure, SaaS subscription, or contractor bill',
      icon: TrendingDown,
      accent: 'text-orange-accent',
      shortcut: 'E',
      action: () => {
        onClose();
        onOpenNewExpense();
      }
    },
    {
      id: 'new-budget',
      label: 'Adjust Budget Category',
      desc: 'Modify departmental allocations & monthly limits',
      icon: PlusCircle,
      accent: 'text-violet-accent',
      shortcut: 'B',
      action: () => {
        onClose();
        onOpenNewBudget();
      }
    },
    {
      id: 'nav-dashboard',
      label: 'Go to Command Center (Dashboard)',
      desc: 'Main cockpit with revenue & goal progress',
      icon: Sparkles,
      accent: 'text-lime',
      shortcut: '1',
      action: () => {
        onClose();
        onNavigate('dashboard');
      }
    },
    {
      id: 'nav-budget',
      label: 'Go to Budget Planner',
      desc: 'Spring-physics category sliders & burn analysis',
      icon: PieChart,
      accent: 'text-sky-400',
      shortcut: '2',
      action: () => {
        onClose();
        onNavigate('budget');
      }
    },
    {
      id: 'nav-analytics',
      label: 'Go to Financial Analytics & Reports',
      desc: 'Interactive profit margin & run-rate charts',
      icon: BarChart3,
      accent: 'text-emerald-400',
      shortcut: '3',
      action: () => {
        onClose();
        onNavigate('analytics');
      }
    },
    {
      id: 'nav-transactions',
      label: 'Go to Transactions Ledger',
      desc: 'Filterable data table of all sales & expenses',
      icon: Shield,
      accent: 'text-amber-400',
      shortcut: '4',
      action: () => {
        onClose();
        onNavigate('transactions');
      }
    },
    {
      id: 'nav-settings',
      label: 'Open Settings & Preferences',
      desc: 'Currency, monthly revenue targets, sound effects',
      icon: Settings,
      accent: 'text-neutral-300',
      shortcut: '5',
      action: () => {
        onClose();
        onNavigate('settings');
      }
    },
  ];

  const filteredActions = actions.filter(a => 
    a.label.toLowerCase().includes(query.toLowerCase()) || 
    a.desc.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        soundEffects.pop();
        setSelectedIndex(prev => (prev + 1) % (filteredActions.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        soundEffects.pop();
        setSelectedIndex(prev => (prev - 1 + filteredActions.length) % (filteredActions.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredActions[selectedIndex]) {
          filteredActions[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredActions, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -16 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative w-full max-w-xl glass-dropdown rounded-2xl shadow-glass-lg border border-surface-border overflow-hidden z-10"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-border">
              <Search className="w-5 h-5 text-lime" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                placeholder="Type a command, search pages, or jump to actions..."
                className="w-full bg-transparent border-none text-white text-base focus:outline-none placeholder-neutral-500 font-sans"
              />
              <button
                onClick={onClose}
                className="text-neutral-400 hover:text-white p-1 rounded-md hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Actions List */}
            <div className="p-2 max-h-[380px] overflow-y-auto space-y-1">
              {filteredActions.length === 0 ? (
                <div className="py-8 text-center text-neutral-500 text-sm">
                  No commands matching "{query}"
                </div>
              ) : (
                filteredActions.map((action, idx) => {
                  const Icon = action.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={action.id}
                      onClick={() => action.action()}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition-all ${
                        isSelected
                          ? 'bg-lime/10 border border-lime/30 text-white'
                          : 'hover:bg-white/5 text-neutral-300 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`p-2 rounded-lg bg-surface-elevated ${action.accent}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-semibold text-white">{action.label}</p>
                          <p className="text-xs text-neutral-400 truncate">{action.desc}</p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-mono px-2 py-0.5 rounded bg-surface-subtle border border-surface-border text-neutral-400">
                        {action.shortcut}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Quick Footer hint */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-surface-subtle/50 border-t border-surface-border text-[11px] text-neutral-400">
              <div className="flex items-center gap-2">
                <span>Use <kbd className="px-1.5 py-0.5 rounded bg-surface border border-surface-border text-neutral-300">↑</kbd> <kbd className="px-1.5 py-0.5 rounded bg-surface border border-surface-border text-neutral-300">↓</kbd> to navigate</span>
                <span>•</span>
                <span><kbd className="px-1.5 py-0.5 rounded bg-surface border border-surface-border text-neutral-300">Enter</kbd> to execute</span>
              </div>
              <span className="text-lime font-mono">Ledger CLI Mode</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
