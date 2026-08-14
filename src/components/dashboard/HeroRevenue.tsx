import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Flame, ArrowUpRight, Plus, Sparkles } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/format';

interface HeroRevenueProps {
  onOpenQuickSale: () => void;
}

export const HeroRevenue: React.FC<HeroRevenueProps> = ({ onOpenQuickSale }) => {
  const { todaySalesTotal, salesDeltaPercent, yesterdaySalesTotal, currency, sales } = useFinance();
  const [displayValue, setDisplayValue] = useState(0);

  // Animated Kinetic Count-up with easeOutExpo
  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = displayValue;
    const endValue = todaySalesTotal;
    const duration = 1200; // ms

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // easeOutExpo formula
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = startValue + (endValue - startValue) * easeProgress;
      setDisplayValue(current);

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [todaySalesTotal]);

  const isPositiveDelta = salesDeltaPercent >= 0;

  // Mini sparkline data points
  const recentDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().split('T')[0];
    const dayTotal = sales.filter(s => s.date === d).reduce((acc, s) => acc + s.amount, 0);
    return dayTotal;
  });

  const maxVal = Math.max(...recentDays, 1000);
  const sparklinePoints = recentDays.map((val, idx) => {
    const x = (idx / (recentDays.length - 1)) * 140;
    const y = 42 - (val / maxVal) * 36;
    return `${x},${y}`;
  }).join(' ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative glass-panel rounded-3xl p-6 sm:p-8 overflow-hidden border border-surface-border group"
    >
      {/* Background radial highlight */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime/10 rounded-full blur-3xl pointer-events-none group-hover:bg-lime/15 transition-all duration-700" />

      <div className="relative z-10 flex flex-col justify-between h-full gap-6">
        {/* Header line */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-lime/10 border border-lime/20 flex items-center justify-center text-lime">
              <Flame className="w-4 h-4" />
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Today's Gross Sales
            </span>
          </div>

          <button
            onClick={onOpenQuickSale}
            className="flex items-center gap-1 text-xs font-mono font-bold text-lime hover:text-lime-hover hover:underline cursor-pointer group/btn"
          >
            <span>+ Quick Add</span>
            <ArrowUpRight className="w-3.5 h-3.5 transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* Big Hero Number & Kinetic Glow */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2">
              <motion.h1
                key={todaySalesTotal}
                initial={{ scale: 0.98, opacity: 0.8 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-4xl sm:text-6xl lg:text-7xl font-display font-black tracking-tight text-white font-mono"
              >
                {formatCurrency(displayValue, currency)}
              </motion.h1>
            </div>
            
            {/* Delta vs Yesterday */}
            <div className="flex items-center gap-2 mt-3">
              <div
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
                  isPositiveDelta
                    ? 'bg-lime/15 text-lime border border-lime/30'
                    : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                }`}
              >
                {isPositiveDelta ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                <span>{isPositiveDelta ? `+${salesDeltaPercent.toFixed(1)}%` : `${salesDeltaPercent.toFixed(1)}%`}</span>
              </div>
              <span className="text-xs text-neutral-400">
                vs. yesterday ({formatCurrency(yesterdaySalesTotal, currency, true)})
              </span>
            </div>
          </div>

          {/* 7-Day Micro Sparkline */}
          <div className="hidden sm:flex flex-col items-end">
            <div className="text-[11px] font-mono text-neutral-400 mb-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-lime" />
              <span>7-Day Velocity</span>
            </div>
            <svg width="140" height="48" className="overflow-visible">
              <defs>
                <linearGradient id="sparkGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C8FF00" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#C8FF00" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <polygon
                points={`0,48 ${sparklinePoints} 140,48`}
                fill="url(#sparkGradient)"
              />
              <polyline
                fill="none"
                stroke="#C8FF00"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparklinePoints}
              />
            </svg>
          </div>
        </div>

        {/* Footer Meta Chips */}
        <div className="pt-4 border-t border-surface-border/60 flex items-center justify-between text-xs text-neutral-400 font-mono">
          <span>Target Velocity: Pacing Ahead 🔥</span>
          <span className="text-neutral-500">Auto-updating live</span>
        </div>
      </div>
    </motion.div>
  );
};
