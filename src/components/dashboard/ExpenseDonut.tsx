import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, AlertCircle } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/format';
import { soundEffects } from '../../utils/audio';

interface ExpenseDonutProps {
  onOpenNewExpense: () => void;
}

export const ExpenseDonut: React.FC<ExpenseDonutProps> = ({ onOpenNewExpense }) => {
  const { currentMonthExpenses, budgets, categoryExpensesMap, currency } = useFinance();
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Compute donut segments
  const total = Math.max(currentMonthExpenses, 1);
  const categoriesWithSpend = budgets.map(b => {
    const spent = categoryExpensesMap[b.category] || 0;
    const percent = Math.round((spent / total) * 100);
    const isOver = spent > b.monthlyBudget;
    return {
      ...b,
      spent,
      percent,
      isOver,
      utilization: Math.round((spent / Math.max(b.monthlyBudget, 1)) * 100)
    };
  });

  // Calculate SVG arc paths
  let cumulativeAngle = 0;
  const radius = 64;
  const innerRadius = 42;
  const center = 90;

  const segments = categoriesWithSpend.map((cat) => {
    const angle = (cat.spent / total) * 360;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle += angle;

    // Convert angles to SVG arc coordinates
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);

    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);

    const ix1 = center + innerRadius * Math.cos(endRad);
    const iy1 = center + innerRadius * Math.sin(endRad);
    const ix2 = center + innerRadius * Math.cos(startRad);
    const iy2 = center + innerRadius * Math.sin(startRad);

    const largeArc = angle > 180 ? 1 : 0;

    const pathData = cat.spent > 0
      ? `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2} Z`
      : '';

    return {
      ...cat,
      pathData,
      startAngle,
      endAngle,
    };
  });

  const activeCategory = categoriesWithSpend.find(c => c.category === hoveredCategory) || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-orange-accent/15 border border-orange-accent/30 flex items-center justify-center text-orange-accent">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Expense Distribution
            </h3>
            <p className="text-xs text-neutral-500 font-mono">
              Total MTD: {formatCurrency(currentMonthExpenses, currency)}
            </p>
          </div>
        </div>

        <button
          onClick={onOpenNewExpense}
          className="text-xs font-mono text-orange-accent hover:underline cursor-pointer"
        >
          + Log Expense
        </button>
      </div>

      {/* Donut & Interactive Legend */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-auto py-2">
        {/* SVG Donut Graphic */}
        <div className="md:col-span-5 relative w-48 h-48 mx-auto flex items-center justify-center">
          <svg viewBox="0 0 180 180" className="w-full h-full transform -rotate-90">
            {currentMonthExpenses === 0 ? (
              <circle
                cx={center}
                cy={center}
                r={(radius + innerRadius) / 2}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth={radius - innerRadius}
                fill="transparent"
              />
            ) : (
              segments.map((seg) => {
                if (!seg.pathData) return null;
                const isHovered = hoveredCategory === seg.category;
                return (
                  <motion.path
                    key={seg.id}
                    d={seg.pathData}
                    fill={seg.color}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ 
                      opacity: hoveredCategory && !isHovered ? 0.35 : 1,
                      scale: isHovered ? 1.04 : 1
                    }}
                    transition={{ duration: 0.2 }}
                    onMouseEnter={() => {
                      soundEffects.pop();
                      setHoveredCategory(seg.category);
                    }}
                    onMouseLeave={() => setHoveredCategory(null)}
                    className="cursor-pointer transition-transform origin-center"
                    style={{
                      filter: isHovered ? `drop-shadow(0 0 8px ${seg.color})` : 'none'
                    }}
                  />
                );
              })
            )}
          </svg>

          {/* Center Dynamic Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-4">
            {activeCategory ? (
              <>
                <span className="text-xs font-mono font-bold text-neutral-300 truncate max-w-[100px]">
                  {activeCategory.category}
                </span>
                <span className="text-base font-display font-black text-white font-mono">
                  {formatCurrency(activeCategory.spent, currency, true)}
                </span>
                <span className="text-[10px] font-mono text-lime">
                  {activeCategory.percent}% of total
                </span>
              </>
            ) : (
              <>
                <span className="text-[10px] font-mono uppercase text-neutral-400">Total Spend</span>
                <span className="text-lg font-display font-black text-white font-mono">
                  {formatCurrency(currentMonthExpenses, currency, true)}
                </span>
                <span className="text-[10px] font-mono text-neutral-400">MTD Costs</span>
              </>
            )}
          </div>
        </div>

        {/* Categories Breakdown List */}
        <div className="md:col-span-7 space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
          {categoriesWithSpend.map((cat) => {
            const isHovered = hoveredCategory === cat.category;
            return (
              <div
                key={cat.id}
                onMouseEnter={() => setHoveredCategory(cat.category)}
                onMouseLeave={() => setHoveredCategory(null)}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isHovered
                    ? 'bg-surface-elevated border-surface-border-hover shadow-md'
                    : 'bg-surface-elevated/40 border-surface-border/60 hover:bg-surface-elevated'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="font-semibold text-neutral-200">{cat.category}</span>
                    {cat.isOver && (
                      <span className="flex items-center gap-0.5 text-[10px] font-mono text-rose-400 bg-rose-500/15 px-1.5 py-0.5 rounded">
                        <AlertCircle className="w-3 h-3" /> Over
                      </span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-white">
                    {formatCurrency(cat.spent, currency)}
                  </span>
                </div>

                {/* Progress bar vs Budget */}
                <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      cat.isOver ? 'bg-rose-500' : ''
                    }`}
                    style={{
                      width: `${Math.min(cat.utilization, 100)}%`,
                      backgroundColor: cat.isOver ? '#F43F5E' : cat.color
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-surface-border/60 flex items-center justify-between text-xs font-mono text-neutral-400">
        <span>Hover slices to inspect allocations</span>
        <span className="text-lime">{categoriesWithSpend.filter(c => c.spent > 0).length} Active Categories</span>
      </div>
    </motion.div>
  );
};
