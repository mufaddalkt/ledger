import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, TrendingUp, TrendingDown, DollarSign, Calendar, Tag, User, Building2, CreditCard } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { soundEffects } from '../../utils/audio';

interface QuickTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: 'sale' | 'expense';
}

export const QuickTransactionModal: React.FC<QuickTransactionModalProps> = ({
  isOpen,
  onClose,
  defaultType = 'sale'
}) => {
  const { addSale, addExpense, budgets, currency } = useFinance();
  const [type, setType] = useState<'sale' | 'expense'>(defaultType);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(type === 'sale' ? 'Enterprise' : 'Cloud & Hosting');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [clientOrVendor, setClientOrVendor] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const saleCategories = ['Enterprise', 'SaaS Subscriptions', 'Consulting', 'API Usage', 'Add-ons', 'Custom Solutions'];
  const expenseCategories = budgets.map(b => b.category);

  // Sync category default when tab changes
  const handleTypeChange = (newType: 'sale' | 'expense') => {
    soundEffects.pop();
    setType(newType);
    if (newType === 'sale') {
      setCategory('Enterprise');
    } else {
      setCategory(expenseCategories[0] || 'Cloud & Hosting');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) return;

    setIsSubmitting(true);

    if (type === 'sale') {
      await addSale({
        title: title.trim(),
        amount: numAmount,
        category,
        date,
        client: clientOrVendor.trim() || 'Direct Client',
        notes: notes.trim()
      });
    } else {
      await addExpense({
        title: title.trim(),
        amount: numAmount,
        category,
        date,
        vendor: clientOrVendor.trim() || 'Direct Vendor',
        paymentMethod: 'Corporate Account'
      });
    }

    setIsSubmitting(false);
    // Reset and close
    setTitle('');
    setAmount('');
    setClientOrVendor('');
    setNotes('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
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
            className="relative w-full max-w-lg glass-dropdown rounded-2xl shadow-glass-lg border border-surface-border overflow-hidden z-10 my-auto"
          >
            {/* Header with Type Selector */}
            <div className="p-6 border-b border-surface-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-display font-bold text-white">Record Transaction</h3>
                <button
                  onClick={onClose}
                  className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Segmented Tab Switch */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-subtle border border-surface-border">
                <button
                  type="button"
                  onClick={() => handleTypeChange('sale')}
                  className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                    type === 'sale'
                      ? 'bg-lime text-black shadow-lime-glow'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Sale (Income)
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('expense')}
                  className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                    type === 'expense'
                      ? 'bg-orange-accent text-white shadow-lg'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <TrendingDown className="w-4 h-4" />
                  Expense (Cost)
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Title Input */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  {type === 'sale' ? 'Transaction / Deal Name' : 'Expense Description'} *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={type === 'sale' ? 'e.g. Enterprise License - Acme Corp' : 'e.g. AWS Production Infrastructure'}
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white placeholder-neutral-500 focus:outline-none focus:border-lime transition-colors"
                />
              </div>

              {/* Amount & Date in 2 columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                    Amount ({currency}) *
                  </label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white font-mono font-bold text-lg placeholder-neutral-500 focus:outline-none focus:border-lime transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                    Date *
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white font-mono focus:outline-none focus:border-lime transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Category Dropdown */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Category *
                </label>
                <div className="relative">
                  <Tag className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white appearance-none focus:outline-none focus:border-lime transition-colors cursor-pointer"
                  >
                    {(type === 'sale' ? saleCategories : expenseCategories).map((cat) => (
                      <option key={cat} value={cat} className="bg-surface-elevated text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Client or Vendor Name */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  {type === 'sale' ? 'Client / Customer Name' : 'Vendor / Service Provider'}
                </label>
                <div className="relative">
                  {type === 'sale' ? (
                    <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  ) : (
                    <Building2 className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  )}
                  <input
                    type="text"
                    value={clientOrVendor}
                    onChange={(e) => setClientOrVendor(e.target.value)}
                    placeholder={type === 'sale' ? 'e.g. Apex Biotech Ltd.' : 'e.g. Amazon Web Services'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white placeholder-neutral-500 focus:outline-none focus:border-lime transition-colors"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3.5 rounded-xl font-display font-bold text-sm tracking-wide transition-all transform active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 ${
                    type === 'sale'
                      ? 'bg-lime text-black hover:bg-lime-hover shadow-lime-glow'
                      : 'bg-orange-accent text-white hover:bg-orange-600 shadow-lg'
                  }`}
                >
                  {type === 'sale' ? (
                    <>
                      <TrendingUp className="w-4 h-4" />
                      Record Sale Entry
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      Log Expense Entry
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
