import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, DollarSign, Calendar } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { Sale, Expense } from '../../types';
import { soundEffects } from '../../utils/audio';

interface EditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: (Sale | Expense) & { type: 'sale' | 'expense' } | null;
}

export const EditTransactionModal: React.FC<EditTransactionModalProps> = ({
  isOpen,
  onClose,
  transaction
}) => {
  const { updateSale, updateExpense, budgets, currency } = useFinance();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [party, setParty] = useState('');

  useEffect(() => {
    if (transaction) {
      setTitle(transaction.title);
      setAmount(String(transaction.amount));
      setCategory(transaction.category);
      setDate(transaction.date);
      setParty('client' in transaction ? transaction.client || '' : 'vendor' in transaction ? transaction.vendor || '' : '');
    }
  }, [transaction, isOpen]);

  if (!transaction) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) return;

    if (transaction.type === 'sale') {
      updateSale(transaction.id, {
        title: title.trim(),
        amount: numAmount,
        category,
        date,
        client: party.trim()
      });
    } else {
      updateExpense(transaction.id, {
        title: title.trim(),
        amount: numAmount,
        category,
        date,
        vendor: party.trim()
      });
    }

    soundEffects.click();
    onClose();
  };

  const isSale = transaction.type === 'sale';
  const categories = isSale
    ? ['Enterprise', 'SaaS Subscriptions', 'Consulting', 'API Usage', 'Add-ons', 'Custom Solutions']
    : budgets.map(b => b.category);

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
              <h3 className="text-lg font-display font-bold text-white">
                Edit {isSale ? 'Sale Entry' : 'Expense Record'}
              </h3>
              <button onClick={onClose} className="text-neutral-400 hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white focus:outline-none focus:border-lime"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                    Amount ({currency})
                  </label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-elevated border border-surface-border text-white font-mono font-bold focus:outline-none focus:border-lime"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                    Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-elevated border border-surface-border text-white font-mono focus:outline-none focus:border-lime"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white focus:outline-none focus:border-lime"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  {isSale ? 'Client / Counterparty' : 'Vendor'}
                </label>
                <input
                  type="text"
                  value={party}
                  onChange={(e) => setParty(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white focus:outline-none focus:border-lime"
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-lime text-black font-display font-bold text-sm tracking-wide hover:bg-lime-hover shadow-lime-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
