import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { NoiseBackground } from './components/common/NoiseBackground';
import { ToastContainer } from './components/common/ToastContainer';
import { CommandPalette } from './components/common/CommandPalette';
import { QuickTransactionModal } from './components/common/QuickTransactionModal';
import { EditTransactionModal } from './components/common/EditTransactionModal';
import { DashboardPage } from './pages/DashboardPage';
import { BudgetPlannerPage } from './pages/BudgetPlannerPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { TransactionsLedgerPage } from './pages/TransactionsLedgerPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuthPage } from './pages/AuthPage';
import { Sale, Expense } from './types';

export const App: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Modals state
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isQuickTransactionOpen, setIsQuickTransactionOpen] = useState(false);
  const [quickTransactionType, setQuickTransactionType] = useState<'sale' | 'expense'>('sale');
  const [editingItem, setEditingItem] = useState<((Sale | Expense) & { type: 'sale' | 'expense' }) | null>(null);

  // Global Keyboard Shortcuts (Cmd+K, Ctrl+K, S for sale, E for expense)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="relative min-h-screen bg-background selection:bg-lime selection:text-black">
        <NoiseBackground />
        <AuthPage />
      </div>
    );
  }

  const handleOpenQuickSale = () => {
    setQuickTransactionType('sale');
    setIsQuickTransactionOpen(true);
  };

  const handleOpenQuickExpense = () => {
    setQuickTransactionType('expense');
    setIsQuickTransactionOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-background selection:bg-lime selection:text-black font-sans text-neutral-100 flex flex-col">
      {/* Dynamic Cursor Parallax and Ambient Noise Background */}
      <NoiseBackground />

      {/* Persistent Glass Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQuickSale={handleOpenQuickSale}
        onOpenQuickExpense={handleOpenQuickExpense}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Page Body with Motion Transitions */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'dashboard' && (
              <DashboardPage
                onOpenQuickSale={handleOpenQuickSale}
                onOpenQuickExpense={handleOpenQuickExpense}
                onOpenLedger={() => setActiveTab('transactions')}
                onOpenSettings={() => setActiveTab('settings')}
                onEditTransaction={(item) => setEditingItem(item)}
              />
            )}
            {activeTab === 'budget' && <BudgetPlannerPage />}
            {activeTab === 'analytics' && <AnalyticsPage />}
            {activeTab === 'transactions' && (
              <TransactionsLedgerPage
                onOpenQuickSale={handleOpenQuickSale}
                onOpenQuickExpense={handleOpenQuickExpense}
                onEditTransaction={(item) => setEditingItem(item)}
              />
            )}
            {activeTab === 'settings' && <SettingsPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modals & Overlays */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(page) => setActiveTab(page)}
        onOpenNewSale={handleOpenQuickSale}
        onOpenNewExpense={handleOpenQuickExpense}
        onOpenNewBudget={() => setActiveTab('budget')}
      />

      <QuickTransactionModal
        isOpen={isQuickTransactionOpen}
        onClose={() => setIsQuickTransactionOpen(false)}
        defaultType={quickTransactionType}
      />

      <EditTransactionModal
        isOpen={!!editingItem}
        onClose={() => setEditingItem(null)}
        transaction={editingItem}
      />

      {/* Global Animated Toasts */}
      <ToastContainer />
    </div>
  );
};
