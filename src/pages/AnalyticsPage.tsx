import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Download, TrendingUp, TrendingDown, DollarSign, Percent, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, exportToCSV } from '../utils/format';
import { soundEffects } from '../utils/audio';

export const AnalyticsPage: React.FC = () => {
  const { sales, expenses, currency } = useFinance();
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  // Aggregate monthly performance for bar chart
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((monthName, idx) => {
      const monthPrefix = `${selectedYear}-${String(idx + 1).padStart(2, '0')}`;
      const monthSales = sales.filter(s => s.date.startsWith(monthPrefix)).reduce((acc, s) => acc + s.amount, 0);
      const monthExpenses = expenses.filter(e => e.date.startsWith(monthPrefix)).reduce((acc, e) => acc + e.amount, 0);
      const net = monthSales - monthExpenses;
      const margin = monthSales > 0 ? (net / monthSales) * 100 : 0;

      return {
        month: monthName,
        monthIndex: idx,
        sales: monthSales,
        expenses: monthExpenses,
        net,
        margin
      };
    });
  }, [sales, expenses, selectedYear]);

  // Overall totals
  const totalAnnualSales = monthlyData.reduce((acc, m) => acc + m.sales, 0);
  const totalAnnualExpenses = monthlyData.reduce((acc, m) => acc + m.expenses, 0);
  const totalAnnualNet = totalAnnualSales - totalAnnualExpenses;
  const avgMargin = totalAnnualSales > 0 ? (totalAnnualNet / totalAnnualSales) * 100 : 0;
  const avgOrderValue = sales.length > 0 ? totalAnnualSales / sales.length : 0;

  const maxVal = Math.max(...monthlyData.map(m => Math.max(m.sales, m.expenses)), 5000);

  const handleExport = () => {
    soundEffects.saleRecord();
    exportToCSV(sales, expenses);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner with CSV Export */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Executive Financial Intelligence
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
            Revenue Analytics & Reporting
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Detailed breakdown of margins, operating leverage, and period-over-period cashflow.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border hover:border-lime/40 text-white font-display font-bold text-xs sm:text-sm tracking-tight hover:bg-white/5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-lime" />
            <span>Export CSV Dataset</span>
          </button>
        </div>
      </div>

      {/* 4 Performance KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glass-panel border border-surface-border">
          <span className="text-xs font-mono text-neutral-400 block mb-1">Total Period Inflow</span>
          <span className="text-2xl sm:text-3xl font-display font-bold text-white font-mono">
            {formatCurrency(totalAnnualSales, currency)}
          </span>
          <span className="text-[11px] font-mono text-lime block mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> {sales.length} Deals Closed
          </span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-surface-border">
          <span className="text-xs font-mono text-neutral-400 block mb-1">Total Period Burn</span>
          <span className="text-2xl sm:text-3xl font-display font-bold text-orange-accent font-mono">
            {formatCurrency(totalAnnualExpenses, currency)}
          </span>
          <span className="text-[11px] font-mono text-neutral-400 block mt-2 flex items-center gap-1">
            <TrendingDown className="w-3 h-3 text-orange-accent" /> {expenses.length} Expense Bills
          </span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-surface-border">
          <span className="text-xs font-mono text-neutral-400 block mb-1">Net Operating Cash</span>
          <span className="text-2xl sm:text-3xl font-display font-bold text-lime font-mono">
            {formatCurrency(totalAnnualNet, currency)}
          </span>
          <span className="text-[11px] font-mono text-neutral-400 block mt-2 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-lime" /> Positive Cashflow
          </span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-surface-border">
          <span className="text-xs font-mono text-neutral-400 block mb-1">Avg Profit Margin</span>
          <span className="text-2xl sm:text-3xl font-display font-bold text-white font-mono">
            {avgMargin.toFixed(1)}%
          </span>
          <span className="text-[11px] font-mono text-neutral-400 block mt-2">
            AOV: {formatCurrency(avgOrderValue, currency)}
          </span>
        </div>
      </div>

      {/* Comparative Monthly Bar Visualizer */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Month-by-Month Inflow vs Outflow
            </h3>
            <p className="text-xs text-neutral-500 font-mono">
              Side-by-side volume comparison ({selectedYear})
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-lime" />
              <span className="text-neutral-300">Sales Inflow</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-orange-accent" />
              <span className="text-neutral-300">Expense Out</span>
            </div>
          </div>
        </div>

        {/* Dynamic Bar Columns */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 sm:gap-3 items-end h-64 sm:h-72 pt-4">
          {monthlyData.map((m) => {
            const salesHeight = maxVal > 0 ? (m.sales / maxVal) * 100 : 0;
            const expenseHeight = maxVal > 0 ? (m.expenses / maxVal) * 100 : 0;

            return (
              <div key={m.month} className="flex flex-col items-center h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1 h-48 sm:h-52 relative">
                  {/* Sales Bar */}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${salesHeight}%` }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="w-1/2 rounded-t-md bg-lime hover:bg-lime-hover shadow-lime-glow transition-all"
                    title={`${m.month} Sales: ${formatCurrency(m.sales, currency)}`}
                  />
                  {/* Expense Bar */}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${expenseHeight}%` }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="w-1/2 rounded-t-md bg-orange-accent hover:bg-orange-400 transition-all"
                    title={`${m.month} Costs: ${formatCurrency(m.expenses, currency)}`}
                  />
                </div>

                <span className="text-[11px] font-mono text-neutral-400 mt-2 group-hover:text-white transition-colors">
                  {m.month}
                </span>
                <span className="text-[9px] font-mono text-neutral-500 font-bold">
                  {m.sales > 0 ? formatCurrency(m.sales, currency, true) : '-'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Summary Table */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border overflow-hidden">
        <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-400 font-bold mb-4">
          Fiscal Performance Breakdown
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-surface-border text-neutral-400">
                <th className="pb-3 font-semibold">Month</th>
                <th className="pb-3 font-semibold">Sales Revenue</th>
                <th className="pb-3 font-semibold">Operational Costs</th>
                <th className="pb-3 font-semibold">Net Earnings</th>
                <th className="pb-3 font-semibold">Operating Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border/60 text-neutral-200">
              {monthlyData.filter(m => m.sales > 0 || m.expenses > 0).map((m) => (
                <tr key={m.month} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 font-bold text-white">{m.month} {selectedYear}</td>
                  <td className="py-3 text-lime font-bold">{formatCurrency(m.sales, currency)}</td>
                  <td className="py-3 text-orange-accent">{formatCurrency(m.expenses, currency)}</td>
                  <td className="py-3 font-bold text-white">{formatCurrency(m.net, currency)}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded ${m.margin >= 40 ? 'bg-lime/15 text-lime' : 'bg-surface-elevated text-neutral-300'}`}>
                      {m.margin.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
