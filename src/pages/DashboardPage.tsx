import React from 'react';
import { HeroRevenue } from '../components/dashboard/HeroRevenue';
import { LiquidGoalRing } from '../components/dashboard/LiquidGoalRing';
import { ExpenseDonut } from '../components/dashboard/ExpenseDonut';
import { SalesTrendChart } from '../components/dashboard/SalesTrendChart';
import { RecentTransactions } from '../components/dashboard/RecentTransactions';
import { SmartInsights } from '../components/dashboard/SmartInsights';
import { Sale, Expense } from '../types';

interface DashboardPageProps {
  onOpenQuickSale: () => void;
  onOpenQuickExpense: () => void;
  onOpenLedger: () => void;
  onOpenSettings: () => void;
  onEditTransaction: (item: (Sale | Expense) & { type: 'sale' | 'expense' }) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenQuickSale,
  onOpenQuickExpense,
  onOpenLedger,
  onOpenSettings,
  onEditTransaction,
}) => {
  return (
    <div className="space-y-8 pb-16">
      {/* Top Voice-of-data summary alerts */}
      <SmartInsights />

      {/* Hero Bento Grid: Today's Revenue (Hero) + Monthly Goal Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <HeroRevenue onOpenQuickSale={onOpenQuickSale} />
        </div>
        <div className="lg:col-span-5">
          <LiquidGoalRing onOpenSettings={onOpenSettings} />
        </div>
      </div>

      {/* Main Interactive Visualizations: Area Trend Chart + Expense Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <SalesTrendChart />
        </div>
        <div className="lg:col-span-5">
          <ExpenseDonut onOpenNewExpense={onOpenQuickExpense} />
        </div>
      </div>

      {/* Recent Activity Stream */}
      <RecentTransactions
        onOpenLedger={onOpenLedger}
        onEditTransaction={onEditTransaction}
      />
    </div>
  );
};
