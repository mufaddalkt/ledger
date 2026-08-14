import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Plus, AlertCircle, Sparkles, CheckCircle2, Edit2, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { BudgetCategoryModal } from '../components/common/BudgetCategoryModal';
import { BudgetCategory } from '../types';
import { formatCurrency } from '../utils/format';
import { soundEffects } from '../utils/audio';

export const BudgetPlannerPage: React.FC = () => {
  const { budgets, updateBudget, deleteBudget, categoryExpensesMap, currency } = useFinance();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BudgetCategory | null>(null);

  // Total allocated vs total spent
  const totalAllocated = budgets.reduce((sum, b) => sum + b.monthlyBudget, 0);
  const totalSpent = Object.values(categoryExpensesMap).reduce((sum, v) => sum + v, 0);
  const overallUtilization = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;

  const handleSliderChange = (b: BudgetCategory, newVal: number) => {
    updateBudget(b.id, { monthlyBudget: newVal });
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner: Budget Health & Global Allocation */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-violet-accent/15 border border-violet-accent/30 flex items-center justify-center text-violet-accent">
              <PieChart className="w-4 h-4" />
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Operational Budget Architecture
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
            Dynamic Budget Allocation
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Drag category sliders to dynamically reallocate monthly spending caps with live recalculation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEffects.click();
              setEditingCategory(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lime text-black font-display font-bold text-xs sm:text-sm tracking-tight hover:bg-lime-hover shadow-lime-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Add Budget Category</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl glass-panel border border-surface-border">
          <span className="text-xs font-mono text-neutral-400 block mb-1">Total Monthly Budget Cap</span>
          <span className="text-2xl sm:text-3xl font-display font-bold text-white font-mono">
            {formatCurrency(totalAllocated, currency)}
          </span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-surface-border">
          <span className="text-xs font-mono text-neutral-400 block mb-1">Total Actual MTD Spend</span>
          <span className="text-2xl sm:text-3xl font-display font-bold text-orange-accent font-mono">
            {formatCurrency(totalSpent, currency)}
          </span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-surface-border">
          <span className="text-xs font-mono text-neutral-400 block mb-1">Overall Budget Utilization</span>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-display font-bold font-mono ${overallUtilization > 90 ? 'text-rose-400' : 'text-lime'}`}>
              {overallUtilization}%
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              ({formatCurrency(Math.max(totalAllocated - totalSpent, 0), currency)} left)
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Category Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.map((b) => {
          const spent = categoryExpensesMap[b.category] || 0;
          const isOver = spent > b.monthlyBudget;
          const percentUsed = b.monthlyBudget > 0 ? Math.round((spent / b.monthlyBudget) * 100) : 0;
          const maxSlider = Math.max(b.monthlyBudget * 2, 10000);

          return (
            <motion.div
              key={b.id}
              layout
              className="p-6 rounded-3xl glass-panel border border-surface-border hover:border-surface-border-hover transition-all flex flex-col justify-between gap-5 group"
            >
              {/* Category Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-black font-bold shadow-md"
                    style={{ backgroundColor: b.color }}
                  >
                    <PieChart className="w-5 h-5 text-black" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white tracking-tight">{b.category}</h3>
                    <p className="text-xs text-neutral-400 font-mono">
                      Spent: <strong className="text-white">{formatCurrency(spent, currency)}</strong> of {formatCurrency(b.monthlyBudget, currency)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      soundEffects.pop();
                      setEditingCategory(b);
                      setIsModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
                    title="Edit category"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteBudget(b.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400"
                    title="Delete category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Slider & Utilization bar */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-neutral-400">Monthly Target Limit</span>
                  <span className="text-lime font-bold text-sm font-mono">
                    {formatCurrency(b.monthlyBudget, currency)}
                  </span>
                </div>

                {/* Range Slider for dynamic instant recalculation */}
                <input
                  type="range"
                  min="200"
                  max={maxSlider}
                  step="50"
                  value={b.monthlyBudget}
                  onChange={(e) => handleSliderChange(b, parseFloat(e.target.value))}
                  className="w-full cursor-grab active:cursor-grabbing"
                  style={{
                    accentColor: b.color || '#C8FF00'
                  }}
                />

                {/* Progress bar */}
                <div className="w-full bg-surface h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOver ? 'bg-rose-500' : ''
                    }`}
                    style={{
                      width: `${Math.min(percentUsed, 100)}%`,
                      backgroundColor: isOver ? '#F43F5E' : b.color
                    }}
                  />
                </div>
              </div>

              {/* Status Alert Footer */}
              <div className="pt-3 border-t border-surface-border/60 flex items-center justify-between text-xs font-mono">
                {isOver ? (
                  <span className="text-rose-400 flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4" />
                    Over-budget by {formatCurrency(spent - b.monthlyBudget, currency)}
                  </span>
                ) : (
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-lime" />
                    {formatCurrency(b.monthlyBudget - spent, currency)} headroom remaining
                  </span>
                )}
                <span className={`font-bold ${isOver ? 'text-rose-400' : 'text-white'}`}>
                  {percentUsed}% Used
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Modal */}
      <BudgetCategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingCategory={editingCategory}
      />
    </div>
  );
};
