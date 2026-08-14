import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Search, Trash2, Edit3, ArrowUpRight } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { Sale, Expense } from '../../types';
import { formatCurrency, getRelativeTime } from '../../utils/format';
import { soundEffects } from '../../utils/audio';

interface RecentTransactionsProps {
  onOpenLedger: () => void;
  onEditTransaction: (item: (Sale | Expense) & { type: 'sale' | 'expense' }) => void;
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({
  onOpenLedger,
  onEditTransaction
}) => {
  const { sales, expenses, deleteSale, deleteExpense, currency } = useFinance();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'sales' | 'expenses'>('all');

  // Merge and sort transactions
  const combinedTransactions = React.useMemo(() => {
    const formattedSales = sales.map(s => ({ ...s, type: 'sale' as const }));
    const formattedExpenses = expenses.map(e => ({ ...e, type: 'expense' as const }));
    
    return [...formattedSales, ...formattedExpenses].sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [sales, expenses]);

  const filtered = combinedTransactions.filter(item => {
    if (filterType === 'sales' && item.type !== 'sale') return false;
    if (filterType === 'expenses' && item.type !== 'expense') return false;
    if (!search.trim()) return true;
    
    const query = search.toLowerCase();
    const party = 'client' in item ? item.client || '' : 'vendor' in item ? item.vendor || '' : '';
    return (
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      party.toLowerCase().includes(query)
    );
  }).slice(0, 7); // Show top 7 in dashboard

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-400 font-bold">
            Real-Time Activity Stream
          </h3>
          <p className="text-xs text-neutral-500 font-mono">
            Latest sales inflows & logged operational costs
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter activity..."
              className="pl-8 pr-3 py-1.5 rounded-xl bg-surface-elevated border border-surface-border text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-lime transition-colors w-36 sm:w-44"
            />
          </div>

          <div className="flex items-center bg-surface-subtle p-0.5 rounded-xl border border-surface-border text-xs">
            <button
              onClick={() => {
                soundEffects.pop();
                setFilterType('all');
              }}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-colors ${
                filterType === 'all' ? 'bg-lime text-black font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => {
                soundEffects.pop();
                setFilterType('sales');
              }}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-colors ${
                filterType === 'sales' ? 'bg-lime text-black font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Sales
            </button>
            <button
              onClick={() => {
                soundEffects.pop();
                setFilterType('expenses');
              }}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-colors ${
                filterType === 'expenses' ? 'bg-orange-accent text-white font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Costs
            </button>
          </div>
        </div>
      </div>

      {/* Transaction Rows with Staggered Motion */}
      <div className="space-y-2.5">
        <AnimatePresence>
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-neutral-400 text-xs font-mono space-y-2">
              <p>No transactions recorded yet.</p>
              <p className="text-neutral-500 text-[11px]">Click <strong className="text-lime">+ Record Sale</strong> or <strong className="text-orange-accent">+ Log Expense</strong> to add your first transaction.</p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSale = item.type === 'sale';
              const party = 'client' in item ? item.client : 'vendor' in item ? item.vendor : '';

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="group flex items-center justify-between p-3.5 rounded-2xl bg-surface-elevated/50 hover:bg-surface-elevated border border-surface-border/70 hover:border-surface-border-hover transition-all"
                >
                  {/* Left: Icon & Details */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isSale
                          ? 'bg-lime/10 text-lime border border-lime/20'
                          : 'bg-orange-accent/10 text-orange-accent border border-orange-accent/20'
                      }`}
                    >
                      {isSale ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>

                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white truncate">
                          {item.title}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            isSale ? 'bg-lime/10 text-lime' : 'bg-orange-accent/10 text-orange-accent'
                          }`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 font-mono truncate">
                        {party ? `${party} • ` : ''}{getRelativeTime(item.date)}
                      </p>
                    </div>
                  </div>

                  {/* Right: Amount & Quick Actions */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-sm sm:text-base font-display font-bold font-mono ${
                        isSale ? 'text-lime' : 'text-neutral-200'
                      }`}
                    >
                      {isSale ? '+' : '-'}{formatCurrency(item.amount, currency)}
                    </span>

                    {/* Action buttons visible on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                      <button
                        onClick={() => {
                          soundEffects.pop();
                          onEditTransaction(item);
                        }}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
                        title="Edit transaction"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (isSale) deleteSale(item.id);
                          else deleteExpense(item.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400"
                        title="Delete transaction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Footer link to full ledger */}
      <div className="pt-4 mt-2 border-t border-surface-border/60 flex items-center justify-between text-xs font-mono">
        <span className="text-neutral-500">Showing recent 7 records</span>
        <button
          onClick={onOpenLedger}
          className="text-lime hover:underline flex items-center gap-1 font-bold cursor-pointer"
        >
          <span>View Full Ledger Archive</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};
