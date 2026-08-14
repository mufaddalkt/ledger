import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Target, Sparkles, Trophy, ArrowRight } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency } from '../../utils/format';

interface LiquidGoalRingProps {
  onOpenSettings?: () => void;
}

export const LiquidGoalRing: React.FC<LiquidGoalRingProps> = ({ onOpenSettings }) => {
  const { currentMonthRevenue, goal, goalProgressPercent, triggerGoalConfetti, currency } = useFinance();
  const prevProgressRef = useRef(goalProgressPercent);

  useEffect(() => {
    if (goalProgressPercent >= 100 && prevProgressRef.current < 100) {
      triggerGoalConfetti();
    }
    prevProgressRef.current = goalProgressPercent;
  }, [goalProgressPercent, triggerGoalConfetti]);

  const target = goal.monthlyTarget || 35000;
  const remaining = Math.max(target - currentMonthRevenue, 0);
  const isGoalReached = currentMonthRevenue >= target;

  // SVG circular dimensions
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(goalProgressPercent, 100) / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="relative glass-panel rounded-3xl p-6 sm:p-8 overflow-hidden border border-surface-border flex flex-col justify-between"
    >
      {/* Glow background when goal reached */}
      {isGoalReached && (
        <div className="absolute inset-0 bg-lime/10 animate-pulse-subtle pointer-events-none" />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-violet-accent/15 border border-violet-accent/30 flex items-center justify-center text-violet-accent">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">Monthly Target Goal</h3>
            <p className="text-xs text-neutral-500">{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        <button
          onClick={triggerGoalConfetti}
          className="p-1.5 rounded-lg bg-surface-elevated hover:bg-lime/20 text-lime transition-colors"
          title="Trigger Milestone Fanfare"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>

      {/* Circular Progress & Visual Stats */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 my-auto py-2">
        {/* SVG Circular Progress Ring */}
        <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 180 180">
            {/* Background Ring */}
            <circle
              cx="90"
              cy="90"
              r={radius}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="12"
              fill="transparent"
            />
            {/* Animated Progress Ring */}
            <motion.circle
              cx="90"
              cy="90"
              r={radius}
              stroke="#C8FF00"
              strokeWidth="12"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              strokeLinecap="round"
              fill="transparent"
              style={{ filter: 'drop-shadow(0 0 10px rgba(200, 255, 0, 0.5))' }}
            />
          </svg>

          {/* Center Info */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-display font-black text-white font-mono">
              {goalProgressPercent}%
            </span>
            <span className="text-[11px] font-mono text-neutral-400 uppercase tracking-wider">
              {isGoalReached ? 'Completed! 🏆' : 'of Target'}
            </span>
          </div>
        </div>

        {/* Breakdown details */}
        <div className="flex-1 w-full space-y-3">
          <div className="p-3 rounded-2xl bg-surface-elevated/70 border border-surface-border">
            <div className="flex justify-between text-xs text-neutral-400 mb-1">
              <span>Current MTD Revenue</span>
              <span className="text-white font-mono font-semibold">{formatCurrency(currentMonthRevenue, currency)}</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Goal Cap</span>
              <span className="text-lime font-mono font-semibold">{formatCurrency(target, currency)}</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-surface-elevated/40 border border-surface-border/60">
            <p className="text-xs text-neutral-300">
              {isGoalReached ? (
                <span className="text-lime font-semibold flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" /> Target Achieved! Surpassed by {formatCurrency(currentMonthRevenue - target, currency)}
                </span>
              ) : (
                <>
                  <strong className="text-white font-mono">{formatCurrency(remaining, currency)}</strong> remaining to hit monthly goal
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Footer milestone chips */}
      <div className="pt-4 border-t border-surface-border/60 flex items-center justify-between text-xs font-mono text-neutral-400">
        <div className="flex items-center gap-1.5">
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${goalProgressPercent >= 25 ? 'bg-lime/20 text-lime' : 'bg-surface text-neutral-600'}`}>25%</span>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${goalProgressPercent >= 50 ? 'bg-lime/20 text-lime' : 'bg-surface text-neutral-600'}`}>50%</span>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${goalProgressPercent >= 75 ? 'bg-lime/20 text-lime' : 'bg-surface text-neutral-600'}`}>75%</span>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${goalProgressPercent >= 100 ? 'bg-lime text-black' : 'bg-surface text-neutral-600'}`}>100%</span>
        </div>

        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="hover:text-lime text-neutral-400 flex items-center gap-1 text-[11px] cursor-pointer"
          >
            <span>Edit Target</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </motion.div>
  );
};
