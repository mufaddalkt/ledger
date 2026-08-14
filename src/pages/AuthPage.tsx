import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Mail, Lock, User, Building, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { soundEffects } from '../utils/audio';

export const AuthPage: React.FC = () => {
  const { login, signup, isLoading } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(false); // Default to Create Account for new visitors

  // Clean empty inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isLoginMode) {
      if (!email.trim() || !password) {
        setErrorMsg('Please enter both email and password');
        return;
      }
      const res = await login(email, password);
      if (!res.success) {
        setErrorMsg(res.message || 'Invalid login credentials. Please try again.');
      }
    } else {
      if (!name.trim() || !email.trim() || !password) {
        setErrorMsg('Please fill in your name, email, and password');
        return;
      }
      const res = await signup(name, email, password, company);
      if (!res.success) {
        setErrorMsg(res.message || 'Could not create account. Email may already be registered.');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative z-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border shadow-glass-lg relative overflow-hidden"
      >
        {/* Ambient Top Glow */}
        <div className="absolute -top-20 -left-20 w-48 h-48 bg-lime/15 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-surface-elevated border border-lime/40 mx-auto flex items-center justify-center mb-3 shadow-lime-glow">
            <svg className="w-6 h-6 text-lime" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black text-white tracking-tight">
            LEDGER
          </h1>
          <p className="text-xs font-mono text-neutral-400 mt-1">
            Business Finance & Sales Command Center
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-subtle border border-surface-border mb-6">
          <button
            type="button"
            onClick={() => {
              soundEffects.pop();
              setIsLoginMode(false);
              setErrorMsg('');
            }}
            className={`py-2 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
              !isLoginMode ? 'bg-lime text-black shadow-lime-glow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.pop();
              setIsLoginMode(true);
              setErrorMsg('');
            }}
            className={`py-2 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
              isLoginMode ? 'bg-lime text-black shadow-lime-glow' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-mono"
          >
            {errorMsg}
          </motion.div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginMode && (
            <>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs focus:outline-none focus:border-lime"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1">
                  Company / Venture Name
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company or Business Name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs focus:outline-none focus:border-lime"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs focus:outline-none focus:border-lime"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-neutral-400 mb-1">
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-white text-xs focus:outline-none focus:border-lime"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-lime text-black font-display font-bold text-sm tracking-wide hover:bg-lime-hover shadow-lime-glow transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>{isLoginMode ? 'Sign In to Ledger' : 'Create New Account & Start Fresh'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Security watermark */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] font-mono text-neutral-500">
          <ShieldCheck className="w-3.5 h-3.5 text-lime" />
          <span>Encrypted Session & Isolated Workspace Storage</span>
        </div>
      </motion.div>
    </div>
  );
};
