export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  avatar: string;
}

export interface Sale {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  client?: string;
  notes?: string;
  createdAt?: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  vendor?: string;
  paymentMethod?: string;
  createdAt?: string;
}

export interface BudgetCategory {
  id: string;
  category: string;
  monthlyBudget: number;
  color: string;
  icon?: string;
}

export interface MonthlyGoal {
  monthlyTarget: number;
  month?: string;
  currency: string;
}

export type TimeRange = '7D' | '30D' | '90D' | 'YTD' | 'ALL';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'celebration';
  title: string;
  message: string;
  undoAction?: () => void;
  duration?: number;
}
