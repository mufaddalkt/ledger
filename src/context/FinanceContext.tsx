import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Sale, Expense, BudgetCategory, MonthlyGoal, ToastMessage, TimeRange } from '../types';
import { useAuth } from './AuthContext';
import { soundEffects } from '../utils/audio';

interface FinanceContextType {
  sales: Sale[];
  expenses: Expense[];
  budgets: BudgetCategory[];
  goal: MonthlyGoal;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  currency: string;
  setCurrency: (c: string) => void;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  
  // CRUD Actions
  addSale: (sale: Omit<Sale, 'id'>) => Promise<void>;
  updateSale: (id: string, updates: Partial<Sale>) => Promise<void>;
  deleteSale: (id: string) => Promise<void>;

  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;

  addBudget: (budget: Omit<BudgetCategory, 'id'>) => Promise<void>;
  updateBudget: (id: string, updates: Partial<BudgetCategory>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;

  updateGoal: (target: number) => Promise<void>;
  clearAllData: () => Promise<void>;

  // Computed Metrics
  todaySalesTotal: number;
  yesterdaySalesTotal: number;
  salesDeltaPercent: number;
  currentMonthRevenue: number;
  currentMonthExpenses: number;
  netProfit: number;
  profitMargin: number;
  goalProgressPercent: number;
  categoryExpensesMap: Record<string, number>;
  filteredSales: Sale[];
  filteredExpenses: Expense[];
  triggerGoalConfetti: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

// Clean default budget categories
const DEFAULT_BUDGETS: BudgetCategory[] = [
  { id: 'b-1', category: 'Cloud & Hosting', monthlyBudget: 1500, color: '#38BDF8', icon: 'Server' },
  { id: 'b-2', category: 'Software & Tools', monthlyBudget: 800, color: '#8B5CF6', icon: 'Wrench' },
  { id: 'b-3', category: 'Marketing & Ads', monthlyBudget: 2000, color: '#FF5A1F', icon: 'Megaphone' },
  { id: 'b-4', category: 'Payroll & Contractors', monthlyBudget: 5000, color: '#10B981', icon: 'Users' },
  { id: 'b-5', category: 'Finance & Banking', monthlyBudget: 500, color: '#F59E0B', icon: 'CreditCard' },
  { id: 'b-6', category: 'Office & Travel', monthlyBudget: 600, color: '#EC4899', icon: 'Briefcase' },
];

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userStorageKey = user ? `_${user.id}` : '';

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem(`ledger_sales${userStorageKey}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem(`ledger_expenses${userStorageKey}`);
    return saved ? JSON.parse(saved) : [];
  });

  const [budgets, setBudgets] = useState<BudgetCategory[]>(() => {
    const saved = localStorage.getItem(`ledger_budgets${userStorageKey}`);
    return saved ? JSON.parse(saved) : DEFAULT_BUDGETS;
  });

  const [goal, setGoal] = useState<MonthlyGoal>(() => {
    const saved = localStorage.getItem(`ledger_goal${userStorageKey}`);
    return saved ? JSON.parse(saved) : { monthlyTarget: 10000, currency: 'USD' };
  });

  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [currency, setCurrencyState] = useState<string>(() => {
    return localStorage.getItem('ledger_currency') || 'USD';
  });

  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => {
    const saved = localStorage.getItem('ledger_sound_enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const setSoundEnabled = (enabled: boolean) => {
    setSoundEnabledState(enabled);
    soundEffects.setSoundEnabled(enabled);
    localStorage.setItem('ledger_sound_enabled', JSON.stringify(enabled));
  };

  const setCurrency = (c: string) => {
    setCurrencyState(c);
    localStorage.setItem('ledger_currency', c);
  };

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5);
    const newToast: ToastMessage = { ...toast, id };
    setToasts(prev => [...prev.slice(-4), newToast]);

    setTimeout(() => {
      removeToast(id);
    }, toast.duration || 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const triggerGoalConfetti = useCallback(() => {
    soundEffects.celebration();
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#C8FF00', '#FF5A1F', '#8B5CF6', '#10B981', '#FFFFFF']
      });
    } catch {
      // ignore
    }
  }, []);

  const getHeaders = useCallback(() => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (user?.id) {
      headers['Authorization'] = `Bearer ${user.id}`;
      headers['x-user-id'] = user.id;
    }
    return headers;
  }, [user]);

  // Load user data from server on user change
  useEffect(() => {
    if (!user) {
      setSales([]);
      setExpenses([]);
      setBudgets(DEFAULT_BUDGETS);
      setGoal({ monthlyTarget: 10000, currency: 'USD' });
      return;
    }

    fetch('/api/state', { headers: getHeaders() })
      .then(res => {
        if (!res.ok) throw new Error('API offline');
        return res.json();
      })
      .then(data => {
        if (data && Array.isArray(data.sales)) {
          setSales(data.sales);
          setExpenses(data.expenses || []);
          setBudgets(data.budgets || DEFAULT_BUDGETS);
          if (data.goal) setGoal(data.goal);
        }
      })
      .catch(() => {
        // Safely use local state on static/Vercel host
      });
  }, [user, getHeaders]);

  // Persist locally per user
  useEffect(() => {
    if (user) {
      localStorage.setItem(`ledger_sales_${user.id}`, JSON.stringify(sales));
    }
  }, [sales, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`ledger_expenses_${user.id}`, JSON.stringify(expenses));
    }
  }, [expenses, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`ledger_budgets_${user.id}`, JSON.stringify(budgets));
    }
  }, [budgets, user]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(`ledger_goal_${user.id}`, JSON.stringify(goal));
    }
  }, [goal, user]);

  // CRUD Implementations
  const addSale = async (newSaleData: Omit<Sale, 'id'>) => {
    const tempId = 's-' + Date.now();
    const newSale: Sale = { ...newSaleData, id: tempId, createdAt: new Date().toISOString() };
    
    setSales(prev => [newSale, ...prev]);
    soundEffects.saleRecord();

    addToast({
      type: 'success',
      title: 'Sale Recorded',
      message: `Added $${newSale.amount.toLocaleString()} from ${newSale.client || newSale.title}`,
      undoAction: () => deleteSale(tempId)
    });

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newSaleData)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.sale?.id) {
          setSales(prev => prev.map(s => s.id === tempId ? data.sale : s));
        }
      }
    } catch {
      // local copy retained
    }
  };

  const updateSale = async (id: string, updates: Partial<Sale>) => {
    setSales(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    soundEffects.click();
    addToast({
      type: 'info',
      title: 'Sale Updated',
      message: 'Transaction details updated successfully'
    });

    try {
      await fetch(`/api/sales/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(updates)
      });
    } catch {
      // ignore
    }
  };

  const deleteSale = async (id: string) => {
    const target = sales.find(s => s.id === id);
    if (!target) return;

    setSales(prev => prev.filter(s => s.id !== id));
    soundEffects.delete();

    addToast({
      type: 'info',
      title: 'Sale Removed',
      message: `Deleted sale "${target.title}"`,
      undoAction: () => {
        setSales(prev => [target, ...prev]);
      }
    });

    try {
      await fetch(`/api/sales/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
    } catch {
      // ignore
    }
  };

  const addExpense = async (newExpenseData: Omit<Expense, 'id'>) => {
    const tempId = 'e-' + Date.now();
    const newExpense: Expense = { ...newExpenseData, id: tempId, createdAt: new Date().toISOString() };

    setExpenses(prev => [newExpense, ...prev]);
    soundEffects.expenseDebit();

    addToast({
      type: 'success',
      title: 'Expense Logged',
      message: `Logged $${newExpense.amount.toLocaleString()} for ${newExpense.category}`,
      undoAction: () => deleteExpense(tempId)
    });

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(newExpenseData)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.expense?.id) {
          setExpenses(prev => prev.map(e => e.id === tempId ? data.expense : e));
        }
      }
    } catch {
      // ignore
    }
  };

  const updateExpense = async (id: string, updates: Partial<Expense>) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    soundEffects.click();
    addToast({
      type: 'info',
      title: 'Expense Updated',
      message: 'Expense record updated'
    });

    try {
      await fetch(`/api/expenses/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(updates)
      });
    } catch {
      // ignore
    }
  };

  const deleteExpense = async (id: string) => {
    const target = expenses.find(e => e.id === id);
    if (!target) return;

    setExpenses(prev => prev.filter(e => e.id !== id));
    soundEffects.delete();

    addToast({
      type: 'info',
      title: 'Expense Removed',
      message: `Deleted expense "${target.title}"`,
      undoAction: () => {
        setExpenses(prev => [target, ...prev]);
      }
    });

    try {
      await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
    } catch {
      // ignore
    }
  };

  const addBudget = async (budgetData: Omit<BudgetCategory, 'id'>) => {
    const tempId = 'b-' + Date.now();
    const newBudget = { ...budgetData, id: tempId };
    setBudgets(prev => [...prev, newBudget]);
    soundEffects.click();

    try {
      await fetch('/api/budgets', {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(budgetData)
      });
    } catch {
      // ignore
    }
  };

  const updateBudget = async (id: string, updates: Partial<BudgetCategory>) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    soundEffects.pop();

    try {
      await fetch(`/api/budgets/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(updates)
      });
    } catch {
      // ignore
    }
  };

  const deleteBudget = async (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
    soundEffects.delete();

    try {
      await fetch(`/api/budgets/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
    } catch {
      // ignore
    }
  };

  const updateGoal = async (target: number) => {
    const updated = { ...goal, monthlyTarget: target };
    setGoal(updated);
    soundEffects.click();
    addToast({
      type: 'success',
      title: 'Goal Adjusted',
      message: `Monthly target updated to $${target.toLocaleString()}`
    });

    try {
      await fetch('/api/goal', {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ monthlyTarget: target })
      });
    } catch {
      // ignore
    }
  };

  const clearAllData = async () => {
    soundEffects.delete();
    setSales([]);
    setExpenses([]);
    setBudgets(DEFAULT_BUDGETS);
    setGoal({ monthlyTarget: 10000, currency: 'USD' });

    try {
      await fetch('/api/clear-data', {
        method: 'POST',
        headers: getHeaders()
      });
    } catch {
      // ignore
    }

    addToast({
      type: 'info',
      title: 'Account Reset to 0',
      message: 'All transactions cleared. Starting fresh at 0.'
    });
  };

  // Date Filtering Calculations
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const yesterdayStr = useMemo(() => new Date(Date.now() - 86400000).toISOString().split('T')[0], []);

  const todaySalesTotal = useMemo(() => {
    return sales
      .filter(s => s.date === todayStr)
      .reduce((sum, s) => sum + s.amount, 0);
  }, [sales, todayStr]);

  const yesterdaySalesTotal = useMemo(() => {
    return sales
      .filter(s => s.date === yesterdayStr)
      .reduce((sum, s) => sum + s.amount, 0);
  }, [sales, yesterdayStr]);

  const salesDeltaPercent = useMemo(() => {
    if (yesterdaySalesTotal === 0) return todaySalesTotal > 0 ? 100 : 0;
    return ((todaySalesTotal - yesterdaySalesTotal) / yesterdaySalesTotal) * 100;
  }, [todaySalesTotal, yesterdaySalesTotal]);

  const currentMonthRevenue = useMemo(() => {
    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return sales
      .filter(s => s.date.startsWith(currentYearMonth))
      .reduce((sum, s) => sum + s.amount, 0);
  }, [sales]);

  const currentMonthExpenses = useMemo(() => {
    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return expenses
      .filter(e => e.date.startsWith(currentYearMonth))
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const netProfit = useMemo(() => {
    return currentMonthRevenue - currentMonthExpenses;
  }, [currentMonthRevenue, currentMonthExpenses]);

  const profitMargin = useMemo(() => {
    if (currentMonthRevenue === 0) return 0;
    return (netProfit / currentMonthRevenue) * 100;
  }, [netProfit, currentMonthRevenue]);

  const goalProgressPercent = useMemo(() => {
    if (!goal.monthlyTarget || goal.monthlyTarget === 0) return 0;
    return Math.min(Math.round((currentMonthRevenue / goal.monthlyTarget) * 100), 100);
  }, [currentMonthRevenue, goal.monthlyTarget]);

  // Category Expenses Aggregation
  const categoryExpensesMap = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return map;
  }, [expenses]);

  // Time Range Filtered
  const filteredSales = useMemo(() => {
    const now = Date.now();
    let days = 30;
    if (timeRange === '7D') days = 7;
    if (timeRange === '30D') days = 30;
    if (timeRange === '90D') days = 90;
    if (timeRange === 'YTD') days = 365;
    if (timeRange === 'ALL') return sales;

    const cutoff = new Date(now - days * 86400000).toISOString().split('T')[0];
    return sales.filter(s => s.date >= cutoff);
  }, [sales, timeRange]);

  const filteredExpenses = useMemo(() => {
    const now = Date.now();
    let days = 30;
    if (timeRange === '7D') days = 7;
    if (timeRange === '30D') days = 30;
    if (timeRange === '90D') days = 90;
    if (timeRange === 'YTD') days = 365;
    if (timeRange === 'ALL') return expenses;

    const cutoff = new Date(now - days * 86400000).toISOString().split('T')[0];
    return expenses.filter(e => e.date >= cutoff);
  }, [expenses, timeRange]);

  return (
    <FinanceContext.Provider
      value={{
        sales,
        expenses,
        budgets,
        goal,
        timeRange,
        setTimeRange,
        currency,
        setCurrency,
        toasts,
        addToast,
        removeToast,
        addSale,
        updateSale,
        deleteSale,
        addExpense,
        updateExpense,
        deleteExpense,
        addBudget,
        updateBudget,
        deleteBudget,
        updateGoal,
        clearAllData,
        todaySalesTotal,
        yesterdaySalesTotal,
        salesDeltaPercent,
        currentMonthRevenue,
        currentMonthExpenses,
        netProfit,
        profitMargin,
        goalProgressPercent,
        categoryExpensesMap,
        filteredSales,
        filteredExpenses,
        triggerGoalConfetti,
        soundEnabled,
        setSoundEnabled,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within a FinanceProvider');
  return context;
};
