import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, DollarSign, Target, Volume2, RotateCcw, Download, User, Building2, Shield, Sparkles } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { soundEffects } from '../utils/audio';

const CURRENCIES = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (INR)' },
  { code: 'USD', symbol: '$', label: 'US Dollar (USD)' },
  { code: 'EUR', symbol: '€', label: 'Euro (EUR)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (GBP)' },
  { code: 'AED', symbol: 'AED', label: 'UAE Dirham (AED)' },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen (JPY)' },
  { code: 'CAD', symbol: 'CA$', label: 'Canadian Dollar (CAD)' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar (AUD)' },
  { code: 'SGD', symbol: 'S$', label: 'Singapore Dollar (SGD)' },
  { code: 'CHF', symbol: 'CHF', label: 'Swiss Franc (CHF)' },
];

export const SettingsPage: React.FC = () => {
  const { goal, updateGoal, currency, setCurrency, soundEnabled, setSoundEnabled, clearAllData, sales, expenses, budgets } = useFinance();
  const { user, updateProfile } = useAuth();

  const [targetGoalInput, setTargetGoalInput] = useState(String(goal.monthlyTarget || 35000));
  const [name, setName] = useState(user?.name || 'Alexander Vance');
  const [role, setRole] = useState(user?.role || 'Founder & CEO');
  const [company, setCompany] = useState(user?.company || 'Vance Dynamics');

  const handleGoalSave = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(targetGoalInput);
    if (!isNaN(val) && val > 0) {
      updateGoal(val);
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, role, company });
  };

  const handleDownloadBackup = () => {
    soundEffects.saleRecord();
    const backupData = {
      user,
      goal,
      currency,
      sales,
      expenses,
      budgets,
      exportTimestamp: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ledger_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-xl bg-lime/10 border border-lime/20 flex items-center justify-center text-lime">
            <Settings className="w-4 h-4" />
          </div>
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
            System Preferences
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
          Settings & Command Controls
        </h2>
        <p className="text-xs text-neutral-400 mt-1">
          Configure financial reporting parameters, active currencies, audio synthesis, and data backups.
        </p>
      </div>

      {/* 1. Monthly Revenue Target Goal */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-violet-accent/15 text-violet-accent border border-violet-accent/20">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Monthly Target Revenue Milestone</h3>
            <p className="text-xs text-neutral-400">Used for the cockpit liquid-gauge and goal celebration threshold.</p>
          </div>
        </div>

        <form onSubmit={handleGoalSave} className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <DollarSign className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              step="500"
              min="1000"
              value={targetGoalInput}
              onChange={(e) => setTargetGoalInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white font-mono font-bold text-base focus:outline-none focus:border-lime"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-lime text-black font-display font-bold text-xs sm:text-sm tracking-tight hover:bg-lime-hover shadow-lime-glow transition-all cursor-pointer shrink-0"
          >
            Save Target Goal
          </button>
        </form>
      </div>

      {/* 2. Base Display Currency */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-lime/10 text-lime border border-lime/20">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Global Display Currency</h3>
            <p className="text-xs text-neutral-400">All metrics and tables will format values in this standard currency.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {CURRENCIES.map((c) => {
            const isSelected = currency === c.code;
            return (
              <button
                key={c.code}
                onClick={() => {
                  soundEffects.pop();
                  setCurrency(c.code);
                }}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-lime/10 border-lime/50 text-white shadow-lime-glow'
                    : 'bg-surface-elevated border-surface-border text-neutral-400 hover:text-white hover:border-surface-border-hover'
                }`}
              >
                <div className="flex items-center justify-between font-mono font-bold text-base mb-1">
                  <span>{c.code}</span>
                  <span className="text-lime">{c.symbol}</span>
                </div>
                <p className="text-[10px] text-neutral-400 truncate">{c.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Audio & Micro-Haptics */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/20">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Tactile Audio Feedback & Fanfare</h3>
            <p className="text-xs text-neutral-400">Synthesizes pleasant micro-click haptics and goal milestone chimes via Web Audio API.</p>
          </div>
        </div>

        <button
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (next) soundEffects.pop();
          }}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
            soundEnabled ? 'bg-lime text-black shadow-lime-glow' : 'bg-surface-elevated text-neutral-400 border border-surface-border'
          }`}
        >
          {soundEnabled ? 'ENABLED' : 'MUTED'}
        </button>
      </div>

      {/* 4. Profile & Company Details */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-orange-accent/15 text-orange-accent border border-orange-accent/20">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Founder & Company Profile</h3>
            <p className="text-xs text-neutral-400">Personalize your command center identity.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-3 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs focus:outline-none focus:border-lime"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-neutral-400 mb-1">Role Title</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs focus:outline-none focus:border-lime"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1">Company / Venture Name</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs focus:outline-none focus:border-lime"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-surface-elevated hover:bg-lime/20 text-lime font-mono text-xs font-bold border border-lime/30 transition-colors cursor-pointer"
          >
            Update Profile Data
          </button>
        </form>
      </div>

      {/* 5. Data Backup & Reset */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/20">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Database Backup & Clear</h3>
            <p className="text-xs text-neutral-400">Download a full JSON snapshot of your ledger or purge all records to start fresh at 0.</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleDownloadBackup}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border hover:border-lime/30 text-white font-mono text-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-lime" />
            <span>Download JSON Snapshot</span>
          </button>
          <button
            onClick={() => {
              if (window.confirm('Clear all recorded sales, expenses, and reset your ledger to 0?')) {
                clearAllData();
              }
            }}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20 font-mono text-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear All Records & Reset to 0</span>
          </button>
        </div>
      </div>
    </div>
  );
};
