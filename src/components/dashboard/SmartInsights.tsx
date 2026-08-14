import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Zap, ShieldCheck, TrendingUp, AlertTriangle, Compass, Target } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/format';

export const SmartInsights: React.FC = () => {
  const { currentMonthRevenue, currentMonthExpenses, profitMargin, goalProgressPercent, sales, currency, goal } = useFinance();

  // Find top sales category
  const salesCategoryMap: Record<string, number> = {};
  sales.forEach(s => {
    salesCategoryMap[s.category] = (salesCategoryMap[s.category] || 0) + s.amount;
  });

  let topCategory = '';
  let maxCatAmount = 0;
  Object.entries(salesCategoryMap).forEach(([cat, val]) => {
    if (val > maxCatAmount) {
      maxCatAmount = val;
      topCategory = cat;
    }
  });

  const hasSales = sales.length > 0;

  const insights = hasSales
    ? [
        {
          id: 'velocity',
          icon: Zap,
          accent: 'text-lime',
          badge: 'Run-Rate Signal',
          title: goalProgressPercent >= 70 ? 'Target Acceleration 🔥' : 'Pacing On Track',
          description: `You are at ${goalProgressPercent}% of your monthly target with ${formatCurrency(currentMonthRevenue, currency)} generated MTD.`,
        },
        {
          id: 'margins',
          icon: profitMargin >= 40 ? ShieldCheck : AlertTriangle,
          accent: profitMargin >= 40 ? 'text-emerald-400' : 'text-amber-400',
          badge: 'Profit Health',
          title: `${profitMargin.toFixed(0)}% Operating Margin`,
          description: `Net earnings stand at ${formatCurrency(currentMonthRevenue - currentMonthExpenses, currency)} after operational costs.`,
        },
        {
          id: 'drivers',
          icon: TrendingUp,
          accent: 'text-violet-accent',
          badge: 'Key Inflow Driver',
          title: `${topCategory} Dominance`,
          description: `Accounts for ${formatCurrency(maxCatAmount, currency)} of total bookings across all segments.`,
        },
      ]
    : [
        {
          id: 'fresh-start',
          icon: Compass,
          accent: 'text-lime',
          badge: 'Fresh Ledger',
          title: 'Command Center Ready 🚀',
          description: 'Your workspace is initialized at $0.00. Click "+ Record Sale" to log your first transaction.',
        },
        {
          id: 'target-goal',
          icon: Target,
          accent: 'text-violet-accent',
          badge: 'Milestone Target',
          title: `${formatCurrency(goal.monthlyTarget || 10000, currency)} Monthly Goal`,
          description: 'Set your monthly revenue goal in Settings to start tracking liquid progress gauges.',
        },
        {
          id: 'budget-health',
          icon: ShieldCheck,
          accent: 'text-emerald-400',
          badge: 'Budget Framework',
          title: 'Dynamic Sliders Active',
          description: 'Explore the Budget Planner to tailor department caps and cost guardrails.',
        },
      ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {insights.map((item, idx) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 * idx, ease: [0.16, 1, 0.3, 1] }}
            className="p-5 rounded-2xl glass-panel border border-surface-border relative overflow-hidden group hover:border-surface-border-hover transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-surface-elevated text-neutral-400 border border-surface-border">
                {item.badge}
              </span>
              <Icon className={`w-4 h-4 ${item.accent}`} />
            </div>
            <h4 className="text-sm font-display font-bold text-white mb-1">{item.title}</h4>
            <p className="text-xs text-neutral-400 leading-relaxed font-sans">{item.description}</p>
          </motion.div>
        );
      })}
    </div>
  );
};
