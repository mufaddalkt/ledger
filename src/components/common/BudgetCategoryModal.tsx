import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, PieChart, Plus } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { BudgetCategory } from '../../types';
import { soundEffects } from '../../utils/audio';

interface BudgetCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory?: BudgetCategory | null;
}

const PRESET_COLORS = [
  '#C8FF00', // Lime
  '#38BDF8', // Sky
  '#8B5CF6', // Violet
  '#FF5A1F', // Molten Orange
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#6366F1', // Indigo
];

export const BudgetCategoryModal: React.FC<BudgetCategoryModalProps> = ({
  isOpen,
  onClose,
  editingCategory
}) => {
  const { addBudget, updateBudget, currency } = useFinance();
  const [categoryName, setCategoryName] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);

  useEffect(() => {
    if (editingCategory) {
      setCategoryName(editingCategory.category);
      setMonthlyBudget(String(editingCategory.monthlyBudget));
      setSelectedColor(editingCategory.color || PRESET_COLORS[0]);
    } else {
      setCategoryName('');
      setMonthlyBudget('');
      setSelectedColor(PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)]);
    }
  }, [editingCategory, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const budgetNum = parseFloat(monthlyBudget);
    if (!categoryName.trim() || isNaN(budgetNum) || budgetNum < 0) return;

    if (editingCategory) {
      updateBudget(editingCategory.id, {
        category: categoryName.trim(),
        monthlyBudget: budgetNum,
        color: selectedColor
      });
    } else {
      addBudget({
        category: categoryName.trim(),
        monthlyBudget: budgetNum,
        color: selectedColor,
        icon: 'PieChart'
      });
    }

    soundEffects.click();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            className="relative w-full max-w-md glass-dropdown rounded-2xl shadow-glass-lg border border-surface-border p-6 overflow-hidden z-10"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-lime/10 text-lime border border-lime/20">
                  <PieChart className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-display font-bold text-white">
                  {editingCategory ? 'Edit Budget Allocation' : 'New Budget Category'}
                </h3>
              </div>
              <button onClick={onClose} className="text-neutral-400 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Server Hosting & GPU Compute"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white placeholder-neutral-500 focus:outline-none focus:border-lime transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Monthly Cap / Budget ({currency}) *
                </label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  required
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(e.target.value)}
                  placeholder="2500"
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white font-mono font-bold text-lg placeholder-neutral-500 focus:outline-none focus:border-lime transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-2">
                  Category Accent Tag Color
                </label>
                <div className="flex items-center gap-2.5 flex-wrap">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        soundEffects.pop();
                        setSelectedColor(color);
                      }}
                      className={`w-7 h-7 rounded-full border-2 transition-all ${
                        selectedColor === color ? 'scale-125 border-white shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-lime text-black font-display font-bold text-sm tracking-wide hover:bg-lime-hover shadow-lime-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
