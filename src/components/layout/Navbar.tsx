import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  PieChart, 
  BarChart3, 
  Shield, 
  Settings, 
  Plus, 
  Volume2, 
  VolumeX, 
  Command, 
  LogOut, 
  UserCheck, 
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { soundEffects } from '../../utils/audio';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenQuickSale: () => void;
  onOpenQuickExpense: () => void;
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenQuickSale,
  onOpenCommandPalette,
}) => {
  const { user, logout } = useAuth();
  const { soundEnabled, setSoundEnabled, currency, setCurrency } = useFinance();
  const [time, setTime] = useState<string>('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: Sparkles },
    { id: 'budget', label: 'Budget Planner', icon: PieChart },
    { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { id: 'transactions', label: 'Ledger Feed', icon: Shield },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-surface-border glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Brand Logo & Live Pulse */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                soundEffects.pop();
                setActiveTab('dashboard');
              }}
              className="flex items-center gap-3 group text-left cursor-pointer focus:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-lime/30 flex items-center justify-center relative overflow-hidden group-hover:border-lime transition-all duration-300 shadow-lime-glow">
                <div className="absolute inset-0 bg-lime/10 group-hover:bg-lime/20 transition-colors" />
                <svg className="w-5 h-5 text-lime transform group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-lg text-white tracking-tight">LEDGER</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-lime/10 text-lime border border-lime/30">
                    LIVE
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime animate-pulse" />
                  <span className="text-[11px] font-mono text-neutral-400">{time || 'SYNCED'}</span>
                </div>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 bg-surface-subtle/70 p-1 rounded-xl border border-surface-border">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      soundEffects.pop();
                      setActiveTab(item.id);
                    }}
                    className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isActive ? 'text-black font-bold' : 'text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute inset-0 bg-lime rounded-lg shadow-lime-glow -z-0"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Action Stack */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Command Palette Trigger */}
            <button
              onClick={() => {
                soundEffects.pop();
                onOpenCommandPalette();
              }}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-elevated border border-surface-border text-neutral-400 hover:text-white hover:border-lime/30 text-xs font-mono transition-all"
            >
              <Command className="w-3.5 h-3.5 text-lime" />
              <span>Search / Cmd+K</span>
            </button>

            {/* Quick Currency Selector */}
            <div className="relative">
              <select
                value={currency}
                onChange={(e) => {
                  soundEffects.pop();
                  setCurrency(e.target.value);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs font-mono font-bold focus:outline-none focus:border-lime cursor-pointer appearance-none pr-6 hover:border-lime/30 transition-colors"
                title="Active Currency"
              >
                <option value="INR" className="bg-surface-elevated text-white">INR (₹)</option>
                <option value="USD" className="bg-surface-elevated text-white">USD ($)</option>
                <option value="EUR" className="bg-surface-elevated text-white">EUR (€)</option>
                <option value="GBP" className="bg-surface-elevated text-white">GBP (£)</option>
                <option value="AED" className="bg-surface-elevated text-white">AED</option>
                <option value="JPY" className="bg-surface-elevated text-white">JPY (¥)</option>
                <option value="CAD" className="bg-surface-elevated text-white">CAD (CA$)</option>
                <option value="AUD" className="bg-surface-elevated text-white">AUD (A$)</option>
                <option value="SGD" className="bg-surface-elevated text-white">SGD (S$)</option>
              </select>
              <ChevronDown className="w-3 h-3 text-neutral-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Audio Feedback Toggle */}
            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) soundEffects.pop();
              }}
              title={soundEnabled ? 'Haptic Sound: Enabled' : 'Haptic Sound: Muted'}
              className="p-2 rounded-xl bg-surface-elevated border border-surface-border text-neutral-400 hover:text-white hover:border-surface-border-hover transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-lime" /> : <VolumeX className="w-4 h-4 text-neutral-500" />}
            </button>

            {/* Quick Add CTA */}
            <button
              onClick={() => {
                soundEffects.click();
                onOpenQuickSale();
              }}
              className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-lime text-black font-display font-bold text-xs sm:text-sm tracking-tight hover:bg-lime-hover shadow-lime-glow transition-all transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden xs:inline">+ Record Sale</span>
              <span className="xs:hidden">Sale</span>
            </button>

            {/* Profile Avatar & Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  soundEffects.pop();
                  setShowProfileMenu(!showProfileMenu);
                }}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/5 transition-colors focus:outline-none cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-lime/40 bg-surface-elevated">
                  <img
                    src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt="User Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400 hidden sm:block" />
              </button>

              {/* Profile Dropdown */}
              <AnimatePresence>
                {showProfileMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowProfileMenu(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 8 }}
                      className="absolute right-0 mt-2 w-64 glass-dropdown rounded-2xl shadow-glass-lg border border-surface-border p-3 z-50 overflow-hidden"
                    >
                      <div className="p-2 border-b border-surface-border">
                        <p className="text-sm font-bold text-white truncate">{user?.name || 'Account User'}</p>
                        <p className="text-xs text-neutral-400 font-mono truncate">{user?.email || 'user@ledger.io'}</p>
                        <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-lime/10 text-[11px] font-mono text-lime border border-lime/20">
                          <UserCheck className="w-3 h-3" />
                          {user?.role || user?.company || 'Founder & Owner'}
                        </div>
                      </div>

                      <div className="py-1 space-y-0.5">
                        <button
                          onClick={() => {
                            soundEffects.pop();
                            setActiveTab('settings');
                            setShowProfileMenu(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-neutral-300 hover:text-white hover:bg-white/5 transition-colors text-left cursor-pointer"
                        >
                          <Settings className="w-4 h-4 text-neutral-400" />
                          Account & Currency Preferences
                        </button>
                        <button
                          onClick={() => {
                            logout();
                            setShowProfileMenu(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 transition-colors text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out Session
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer row */}
        <div className="lg:hidden flex items-center justify-around py-2.5 border-t border-surface-border overflow-x-auto gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  soundEffects.pop();
                  setActiveTab(item.id);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 transition-all ${
                  isActive ? 'bg-lime text-black font-bold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
