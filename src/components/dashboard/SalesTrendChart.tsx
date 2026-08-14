import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { TimeRange } from '../../types';
import { formatCurrency, formatDate } from '../../utils/format';
import { soundEffects } from '../../utils/audio';

export const SalesTrendChart: React.FC = () => {
  const { sales, expenses, timeRange, setTimeRange, currency } = useFinance();
  const [hoveredPoint, setHoveredPoint] = useState<{
    date: string;
    sales: number;
    expenses: number;
    x: number;
    y: number;
  } | null>(null);

  // Group transactions by date for the selected time range
  const chartData = useMemo(() => {
    let daysCount = 30;
    if (timeRange === '7D') daysCount = 7;
    if (timeRange === '30D') daysCount = 30;
    if (timeRange === '90D') daysCount = 90;
    if (timeRange === 'YTD') daysCount = 180;
    if (timeRange === 'ALL') daysCount = 365;

    const data: { date: string; sales: number; expenses: number }[] = [];
    const now = Date.now();

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(now - i * 86400000).toISOString().split('T')[0];
      const daySales = sales.filter(s => s.date === d).reduce((acc, s) => acc + s.amount, 0);
      const dayExpenses = expenses.filter(e => e.date === d).reduce((acc, e) => acc + e.amount, 0);
      data.push({ date: d, sales: daySales, expenses: dayExpenses });
    }

    return data;
  }, [sales, expenses, timeRange]);

  // Compute SVG SVG coordinate paths
  const width = 800;
  const height = 240;
  const padding = { top: 20, right: 20, bottom: 30, left: 20 };

  const maxVal = useMemo(() => {
    const highest = Math.max(...chartData.map(d => Math.max(d.sales, d.expenses)), 1000);
    return Math.ceil(highest * 1.15); // Add headroom
  }, [chartData]);

  const points = useMemo(() => {
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;

    return chartData.map((d, i) => {
      const x = padding.left + (i / (chartData.length - 1 || 1)) * innerWidth;
      const y = padding.top + innerHeight - (d.sales / maxVal) * innerHeight;
      const yExp = padding.top + innerHeight - (d.expenses / maxVal) * innerHeight;
      return { ...d, x, y, yExp };
    });
  }, [chartData, maxVal, width, height]);

  // Generate smooth Bézier SVG curve path
  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return path;
  }, [points]);

  // Generate area fill path
  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const bottomY = height - padding.bottom;
    return `${linePath} L ${points[points.length - 1].x} ${bottomY} L ${points[0].x} ${bottomY} Z`;
  }, [linePath, points, height]);

  const ranges: TimeRange[] = ['7D', '30D', '90D', 'YTD'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel rounded-3xl p-6 sm:p-8 border border-surface-border relative overflow-hidden"
    >
      {/* Top Header & Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-lime/10 border border-lime/20 flex items-center justify-center text-lime">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Revenue & Expense Trajectory
            </h3>
            <p className="text-xs text-neutral-500 font-mono">
              Daily recorded inflows and burn rate curves
            </p>
          </div>
        </div>

        {/* Time Filter Pills */}
        <div className="flex items-center gap-1 bg-surface-subtle p-1 rounded-xl border border-surface-border">
          {ranges.map((r) => (
            <button
              key={r}
              onClick={() => {
                soundEffects.pop();
                setTimeRange(r);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                timeRange === r
                  ? 'bg-lime text-black shadow-lime-glow'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative w-full h-64 sm:h-72">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C8FF00" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#C8FF00" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#C8FF00" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="lineGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C8FF00" />
              <stop offset="100%" stopColor="#D4FF33" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={padding.left} y1={padding.top} x2={width - padding.right} y2={padding.top} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
          <line x1={padding.left} y1={height / 2} x2={width - padding.right} y2={height / 2} stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
          <line x1={padding.left} y1={height - padding.bottom} x2={width - padding.right} y2={height - padding.bottom} stroke="rgba(255,255,255,0.08)" />

          {/* Area under curve */}
          <motion.path
            d={areaPath}
            fill="url(#salesGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          />

          {/* Self-drawing Bézier curve */}
          <motion.path
            d={linePath}
            fill="none"
            stroke="url(#lineGlow)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ filter: 'drop-shadow(0 0 10px rgba(200, 255, 0, 0.4))' }}
          />

          {/* Interactive invisible hover triggers */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredPoint?.date === p.date ? 6 : 3}
                fill={hoveredPoint?.date === p.date ? '#C8FF00' : 'rgba(200, 255, 0, 0.6)'}
                stroke="#07080C"
                strokeWidth="2"
                className="transition-all pointer-events-none"
              />
              <rect
                x={p.x - (width / points.length) / 2}
                y={0}
                width={width / points.length}
                height={height}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => {
                  soundEffects.pop();
                  setHoveredPoint(p);
                }}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            </g>
          ))}

          {/* Crosshair indicator */}
          {hoveredPoint && (
            <line
              x1={hoveredPoint.x}
              y1={padding.top}
              x2={hoveredPoint.x}
              y2={height - padding.bottom}
              stroke="#C8FF00"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              className="pointer-events-none opacity-60"
            />
          )}
        </svg>

        {/* Hover Crosshair Tooltip */}
        {hoveredPoint && (
          <div
            className="absolute z-30 pointer-events-none -translate-x-1/2 -translate-y-full"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 100 - 10}%`,
            }}
          >
            <div className="glass-dropdown px-3.5 py-2.5 rounded-xl shadow-glass-lg border border-lime/30 min-w-[140px]">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-400 mb-1">
                <Calendar className="w-3 h-3 text-lime" />
                <span>{formatDate(hoveredPoint.date)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-neutral-300">Sales Inflow:</span>
                <span className="font-mono font-bold text-lime">
                  {formatCurrency(hoveredPoint.sales, currency)}
                </span>
              </div>
              {hoveredPoint.expenses > 0 && (
                <div className="flex items-center justify-between gap-3 text-xs mt-0.5">
                  <span className="text-neutral-400">Expense Out:</span>
                  <span className="font-mono font-bold text-orange-accent">
                    -{formatCurrency(hoveredPoint.expenses, currency)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Metrics summary */}
      <div className="pt-4 border-t border-surface-border/60 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
        <div>
          <span className="text-neutral-400 block text-[11px]">Period Inflow</span>
          <span className="text-white font-bold text-sm">
            {formatCurrency(chartData.reduce((acc, d) => acc + d.sales, 0), currency)}
          </span>
        </div>
        <div>
          <span className="text-neutral-400 block text-[11px]">Period Outflow</span>
          <span className="text-orange-accent font-bold text-sm">
            {formatCurrency(chartData.reduce((acc, d) => acc + d.expenses, 0), currency)}
          </span>
        </div>
        <div>
          <span className="text-neutral-400 block text-[11px]">Period Net Gain</span>
          <span className="text-lime font-bold text-sm">
            {formatCurrency(chartData.reduce((acc, d) => acc + d.sales - d.expenses, 0), currency)}
          </span>
        </div>
        <div>
          <span className="text-neutral-400 block text-[11px]">Data Resolution</span>
          <span className="text-neutral-300 font-bold text-sm">Daily True Timestamps</span>
        </div>
      </div>
    </motion.div>
  );
};
