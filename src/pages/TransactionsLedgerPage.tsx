import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ArrowUpDown, Trash2, Edit3, TrendingUp, TrendingDown, Plus, Download } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { Sale, Expense } from '../types';
import { formatCurrency, formatDate, exportToCSV } from '../utils/format';
import { soundEffects } from '../utils/audio';

interface TransactionsLedgerPageProps {
  onOpenQuickSale: () => void;
  onOpenQuickExpense: () => void;
  onEditTransaction: (item: (Sale | Expense) & { type: 'sale' | 'expense' }) => void;
}

export const TransactionsLedgerPage: React.FC<TransactionsLedgerPageProps> = ({
  onOpenQuickSale,
  onOpenQuickExpense,
  onEditTransaction,
}) => {
  const { sales, expenses, deleteSale, deleteExpense, currency } = useFinance();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'sales' | 'expenses'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'date' | 'amount' | 'title'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Combine and format transactions
  const allTransactions = useMemo(() => {
    const s = sales.map(item => ({ ...item, type: 'sale' as const }));
    const e = expenses.map(item => ({ ...item, type: 'expense' as const }));
    return [...s, ...e];
  }, [sales, expenses]);

  // Extract unique categories
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    allTransactions.forEach(t => set.add(t.category));
    return Array.from(set);
  }, [allTransactions]);

  // Filter & Sort
  const processedTransactions = useMemo(() => {
    return allTransactions
      .filter(item => {
        if (typeFilter === 'sales' && item.type !== 'sale') return false;
        if (typeFilter === 'expenses' && item.type !== 'expense') return false;
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (!search.trim()) return true;

        const query = search.toLowerCase();
        const party = 'client' in item ? item.client || '' : 'vendor' in item ? item.vendor || '' : '';
        return (
          item.title.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          party.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'date') {
          cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortField === 'amount') {
          cmp = a.amount - b.amount;
        } else if (sortField === 'title') {
          cmp = a.title.localeCompare(b.title);
        }
        return sortOrder === 'desc' ? -cmp : cmp;
      });
  }, [allTransactions, typeFilter, categoryFilter, search, sortField, sortOrder]);

  const totalPages = Math.ceil(processedTransactions.length / itemsPerPage) || 1;
  const paginatedTransactions = processedTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSort = (field: 'date' | 'amount' | 'title') => {
    soundEffects.pop();
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-lime/10 border border-lime/20 flex items-center justify-center text-lime">
              <ArrowUpDown className="w-4 h-4" />
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Ledger Archive ({processedTransactions.length} items)
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
            Transaction Activity Ledger
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Search, filter, edit, or purge financial records across all revenue and cost centers.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => exportToCSV(sales, expenses)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-elevated border border-surface-border text-neutral-300 hover:text-white text-xs font-mono transition-colors"
          >
            <Download className="w-4 h-4 text-lime" />
            Export CSV
          </button>
          <button
            onClick={() => {
              soundEffects.click();
              onOpenQuickSale();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-lime text-black font-display font-bold text-xs sm:text-sm tracking-tight hover:bg-lime-hover shadow-lime-glow transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            + Record Sale
          </button>
          <button
            onClick={() => {
              soundEffects.click();
              onOpenQuickExpense();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-accent text-white font-display font-bold text-xs sm:text-sm tracking-tight hover:bg-orange-600 shadow-lg transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            + Log Expense
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel rounded-2xl p-4 border border-surface-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by deal name, client, vendor, ID, or notes..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-elevated border border-surface-border text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-lime transition-colors font-sans"
            />
          </div>

          {/* Category Dropdown Filter */}
          <div className="w-44 shrink-0">
            <select
              value={categoryFilter}
              onChange={(e) => {
                soundEffects.pop();
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 rounded-xl bg-surface-elevated border border-surface-border text-xs text-white focus:outline-none focus:border-lime transition-colors"
            >
              <option value="all">All Categories</option>
              {allCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Type Filter Buttons */}
        <div className="flex items-center gap-1 bg-surface-subtle p-1 rounded-xl border border-surface-border text-xs self-start md:self-auto">
          <button
            onClick={() => {
              soundEffects.pop();
              setTypeFilter('all');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
              typeFilter === 'all' ? 'bg-lime text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Types
          </button>
          <button
            onClick={() => {
              soundEffects.pop();
              setTypeFilter('sales');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
              typeFilter === 'sales' ? 'bg-lime text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Sales Inflow
          </button>
          <button
            onClick={() => {
              soundEffects.pop();
              setTypeFilter('expenses');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
              typeFilter === 'expenses' ? 'bg-orange-accent text-white' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Cost Expenses
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="glass-panel rounded-3xl border border-surface-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-surface-border text-neutral-400 bg-surface-subtle/50">
                <th className="py-4 px-6 font-semibold">Type</th>
                <th
                  onClick={() => toggleSort('title')}
                  className="py-4 px-4 font-semibold cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>Description & Counterparty</span>
                    <ArrowUpDown className="w-3 h-3 text-neutral-500" />
                  </div>
                </th>
                <th className="py-4 px-4 font-semibold">Category</th>
                <th
                  onClick={() => toggleSort('date')}
                  className="py-4 px-4 font-semibold cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>Date</span>
                    <ArrowUpDown className="w-3 h-3 text-neutral-500" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('amount')}
                  className="py-4 px-4 font-semibold cursor-pointer hover:text-white text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Amount</span>
                    <ArrowUpDown className="w-3 h-3 text-neutral-500" />
                  </div>
                </th>
                <th className="py-4 px-6 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border/60 text-neutral-200">
              <AnimatePresence>
                {paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-neutral-500">
                      No matching records found in this criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((item) => {
                    const isSale = item.type === 'sale';
                    const party = 'client' in item ? item.client : 'vendor' in item ? item.vendor : '';

                    return (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="hover:bg-white/5 transition-colors group"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                isSale ? 'bg-lime/15 text-lime' : 'bg-orange-accent/15 text-orange-accent'
                              }`}
                            >
                              {isSale ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                            </div>
                            <span className={`text-[11px] font-bold ${isSale ? 'text-lime' : 'text-orange-accent'}`}>
                              {isSale ? 'INFLOW' : 'EXPENSE'}
                            </span>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div>
                            <p className="font-sans font-semibold text-white text-sm">{item.title}</p>
                            <p className="text-neutral-400 text-xs font-mono">{party || 'Direct Counterparty'}</p>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                              isSale ? 'bg-lime/10 text-lime border border-lime/20' : 'bg-surface-elevated text-neutral-300 border border-surface-border'
                            }`}
                          >
                            {item.category}
                          </span>
                        </td>

                        <td className="py-4 px-4 text-neutral-400">
                          {formatDate(item.date)}
                        </td>

                        <td className="py-4 px-4 text-right">
                          <span
                            className={`text-sm font-bold font-mono ${
                              isSale ? 'text-lime' : 'text-neutral-200'
                            }`}
                          >
                            {isSale ? '+' : '-'}{formatCurrency(item.amount, currency)}
                          </span>
                        </td>

                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => {
                                soundEffects.pop();
                                onEditTransaction(item);
                              }}
                              className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white"
                              title="Edit transaction"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (isSale) deleteSale(item.id);
                                else deleteExpense(item.id);
                              }}
                              className="p-1.5 rounded-lg hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400"
                              title="Delete transaction"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-surface-subtle/40 border-t border-surface-border flex items-center justify-between text-xs font-mono text-neutral-400">
          <span>
            Page {currentPage} of {totalPages} ({processedTransactions.length} entries)
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage <= 1}
              onClick={() => {
                soundEffects.pop();
                setCurrentPage(p => Math.max(p - 1, 1));
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-surface-border disabled:opacity-30 hover:text-white transition-colors"
            >
              Previous
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => {
                soundEffects.pop();
                setCurrentPage(p => Math.min(p + 1, totalPages));
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-elevated border border-surface-border disabled:opacity-30 hover:text-white transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
