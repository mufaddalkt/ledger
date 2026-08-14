import { Sale, Expense } from '../types';

export const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CAD: 'CA$',
  AUD: 'A$',
  CHF: 'CHF',
  SGD: 'S$',
  AED: 'AED',
};

export function getCurrencySymbol(currency: string = 'USD'): string {
  return CURRENCY_SYMBOLS[currency] || currency;
}

export function formatCurrency(amount: number, currency: string = 'USD', compact: boolean = false): string {
  if (isNaN(amount)) amount = 0;
  
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';

  if (compact && Math.abs(amount) >= 10000) {
    try {
      const formatter = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        notation: 'compact',
        maximumFractionDigits: 1
      });
      return formatter.format(amount);
    } catch {
      // fallback
    }
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    const symbol = getCurrencySymbol(currency);
    return `${symbol}${amount.toLocaleString()}`;
  }
}

export function formatPercentage(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  return dateString;
}

export function getRelativeTime(dateString: string): string {
  const today = new Date().toISOString().split('T')[0];
  if (dateString === today) return 'Today';
  
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (dateString === yesterday) return 'Yesterday';

  return formatDate(dateString);
}

export function exportToCSV(sales: Sale[], expenses: Expense[]) {
  const headers = ['Type', 'ID', 'Title', 'Amount', 'Category', 'Date', 'Party/Client/Vendor', 'Notes'];
  
  const salesRows = sales.map(s => [
    'Sale',
    s.id,
    `"${(s.title || '').replace(/"/g, '""')}"`,
    s.amount,
    `"${s.category}"`,
    s.date,
    `"${(s.client || '').replace(/"/g, '""')}"`,
    `"${(s.notes || '').replace(/"/g, '""')}"`
  ]);

  const expenseRows = expenses.map(e => [
    'Expense',
    e.id,
    `"${(e.title || '').replace(/"/g, '""')}"`,
    -e.amount,
    `"${e.category}"`,
    e.date,
    `"${(e.vendor || '').replace(/"/g, '""')}"`,
    `"${(e.paymentMethod || '').replace(/"/g, '""')}"`
  ]);

  const allRows = [headers.join(','), ...salesRows.map(r => r.join(',')), ...expenseRows.map(r => r.join(','))];
  const csvContent = 'data:text/csv;charset=utf-8,' + allRows.join('\n');
  const encodedUri = encodeURI(csvContent);
  
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `ledger_export_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
