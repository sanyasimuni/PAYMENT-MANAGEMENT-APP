"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

// --- Types ---
type Transaction = {
  id: string;
  merchant: string;
  category: string;
  source: string;
  amount: number;
  status: string;
  time: string;
};

type Stats = {
  balance: number;
  income: number;
  expenses: number;
  pending: number;
  successRate: number;
  todayTxns: number;
};

// --- Utils ---
const formatCurrency = (val: number) => 
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.abs(val));

const CATEGORY_COLORS: Record<string, string> = {
  "Food & Drink": "#F59E0B", // Amber
  "Shopping": "#EC4899",     // Pink
  "Transport": "#3B82F6",    // Blue
  "Entertainment": "#8B5CF6", // Violet
  "Bills": "#EF4444",        // Red
  "Groceries": "#10B981",    // Emerald
  "Healthcare": "#06B6D4",   // Cyan
  "Income": "#22C55E",       // Green
};

// --- Components ---

function SummaryCard({ title, value, icon, trend, color }: { title: string; value: string; icon: string; trend?: string; color: string }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-slate-200/50">
      <div className={`absolute top-0 right-0 -mr-8 -mt-8 h-32 w-32 rounded-full opacity-[0.03] transition-transform group-hover:scale-110 ${color}`} />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <h3 className="mt-1 text-2xl font-black text-slate-900">{value}</h3>
          {trend && (
            <p className={`mt-2 flex items-center gap-1 text-xs font-bold ${trend.startsWith("+") ? "text-emerald-600" : "text-rose-600"}`}>
              <span className="inline-block translate-y-[1px]">{trend.startsWith("+") ? "↑" : "↓"}</span>
              {trend}
              <span className="font-medium text-slate-400">vs last month</span>
            </p>
          )}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl shadow-inner ${color.replace("bg-", "bg-opacity-10 text-")}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function RealtimeChart({ data }: { data: number[] }) {
  if (data.length < 2) return <div className="flex h-full items-center justify-center text-slate-400">Initializing trends...</div>;

  const max = Math.max(...data, 1000);
  const min = Math.min(...data, 0);
  const range = max - min;
  const width = 800;
  const height = 200;

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / (range || 1)) * height;
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="relative h-64 w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={`M 0,${height} ${points} L ${width},${height} Z`}
          fill="url(#chartGradient)"
        />
        <polyline
          fill="none"
          stroke="#3B82F6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
          className="transition-all duration-500 ease-in-out"
        />
        <circle
          cx={(data.length - 1) / (data.length - 1) * width}
          cy={height - ((data[data.length - 1] - min) / (range || 1)) * height}
          r="6"
          fill="#3B82F6"
          className="animate-pulse shadow-lg"
        />
      </svg>
    </div>
  );
}

function DonutChart({ categories }: { categories: Record<string, number> }) {
  const total = Object.values(categories).reduce((a, b) => a + b, 0);
  if (total === 0) return <div className="flex h-full items-center justify-center text-slate-400">Waiting for data...</div>;

  const sorted = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5); // top 5

  let currentAngle = -90;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center justify-center gap-8 sm:flex-row">
      <div className="relative h-48 w-48">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90 transform">
          {sorted.map(([cat, val], i) => {
            const percentage = (val / total) * 100;
            const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
            const color = CATEGORY_COLORS[cat] || "#94A3B8";
            
            // This is a simplified donut for demonstration, in a real app we'd use paths
            // Here each segment starts from cumulative offset
            const offset = (Object.entries(categories).slice(0, i).reduce((acc, curr) => acc + (curr[1] / total) * 100, 0) / 100 * circumference);

            return (
              <circle
                key={cat}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth="20"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={-offset}
                className="transition-all duration-1000 ease-out"
              />
            );
          })}
          <circle cx="100" cy="100" r={radius - 20} fill="white" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Spent</p>
          <p className="text-xl font-black text-slate-900">{formatCurrency(total)}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {sorted.map(([cat, val]) => (
          <div key={cat} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat] || "#94A3B8" }} />
              <span className="text-sm font-semibold text-slate-700">{cat}</span>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-slate-900">{formatCurrency(val)}</p>
              <p className="text-[10px] font-medium text-slate-400">{((val / total) * 100).toFixed(1)}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExportButton({ label, type, disabled }: { label: string; type: "CSV" | "PDF"; disabled?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleExport() {
    if (disabled) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    setLoading(false);
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  }

  return (
    <button
      onClick={handleExport}
      disabled={disabled || loading}
      className={`group relative flex h-11 items-center gap-2 overflow-hidden rounded-xl px-5 text-sm font-bold transition-all
        ${disabled ? "cursor-not-allowed bg-slate-100 text-slate-400" : "bg-white text-slate-900 shadow-sm border border-slate-200 hover:border-blue-500 hover:text-blue-600 active:scale-95"}
      `}
    >
      {!disabled && !loading && !done && <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-blue-50 to-transparent group-hover:animate-shimmer" />}
      
      {loading ? (
        <><span className="h-4 w-4 rounded-full border-2 border-slate-300 border-t-blue-600 animate-spin" /> Preparing...</>
      ) : done ? (
        <><span className="text-emerald-500">✓</span> Downloading...</>
      ) : (
        <>
          <span className="text-lg">{type === "CSV" ? "📊" : "📄"}</span>
          {label}
          {disabled && <span className="ml-1 text-[10px] uppercase tracking-tighter text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md font-black">PRO</span>}
        </>
      )}
    </button>
  );
}

// --- Main Page ---

export default function ReportsClient({ plan }: { plan: string }) {
  const isPremium = plan === "PREMIUM";

  const [stats, setStats] = useState<Stats | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [trends, setTrends] = useState<number[]>([]);
  const [categories, setCategories] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const sse = new EventSource("/api/realtime/feed");

    sse.onopen = () => setConnected(true);
    sse.onerror = () => setConnected(false);

    sse.addEventListener("stats", (e) => {
      const data = JSON.parse(e.data);
      setStats(data);
      setTrends(prev => [...prev.slice(-19), data.income]);
    });

    sse.addEventListener("transaction", (e) => {
      const data = JSON.parse(e.data);
      setTxns(prev => [data, ...prev.slice(0, 19)]);
      if (data.amount < 0) {
        setCategories(prev => ({
          ...prev,
          [data.category]: (prev[data.category] || 0) + Math.abs(data.amount)
        }));
      }
    });

    return () => sse.close();
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-700">
      {/* Header & Export Toolbar */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-slate-900">Real-Time Reports</h1>
            <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest shadow-sm ${connected ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
              {connected ? "Live Feed" : "Disconnected"}
            </div>
          </div>
          <p className="text-sm font-medium text-slate-500">Live analytics and spending breakdowns powered by real-time events.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExportButton label="Export CSV" type="CSV" disabled={!isPremium} />
          <ExportButton label="Export PDF" type="PDF" disabled={!isPremium} />
        </div>
      </div>

      {!isPremium && (
        <div className="rounded-3xl bg-gradient-to-br from-amber-500 to-orange-600 p-[1px] shadow-xl shadow-amber-500/20">
          <div className="flex flex-col items-center justify-between gap-4 rounded-[23px] bg-white/95 px-6 py-4 backdrop-blur-xl sm:flex-row">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-3xl shadow-inner">👑</div>
              <div>
                <p className="font-black text-slate-900 text-lg">Activate Ultimate Reporting Power</p>
                <p className="max-w-md text-sm font-medium text-slate-500">Business Pro members get real-time detailed reports with full CSV/PDF export capabilities.</p>
              </div>
            </div>
            <Link href="/checkout" className="inline-flex h-11 items-center rounded-xl bg-amber-500 px-8 text-sm font-black text-white shadow-lg shadow-amber-500/30 transition hover:bg-amber-400 hover:scale-[1.05] active:scale-95 no-underline">
              Upgrade Now
            </Link>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-6 sm:grid-cols-3">
        <SummaryCard 
          title="Streaming Revenue" 
          value={stats ? formatCurrency(stats.income) : "₹0"} 
          icon="🏦" 
          trend="+12.5%" 
          color="bg-blue-600" 
        />
        <SummaryCard 
          title="Streaming Expenses" 
          value={stats ? formatCurrency(stats.expenses) : "₹0"} 
          icon="💸" 
          trend="-4.2%" 
          color="bg-rose-600" 
        />
        <SummaryCard 
          title="Net Savings" 
          value={stats ? formatCurrency(stats.income - stats.expenses) : "₹0"} 
          icon="✨" 
          trend="+28.4%" 
          color="bg-emerald-600" 
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Trend Chart */}
        <div className="flex flex-col rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-slate-900">Revenue Stream Trends</h3>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Past 20 data points</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 font-black text-blue-600 text-[10px] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
              Live Monitoring
            </div>
          </div>
          <div className="flex-1">
            <RealtimeChart data={trends} />
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="flex flex-col rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8">
            <h3 className="text-xl font-black text-slate-900">Spending Weightage</h3>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Consolidated Distribution</p>
          </div>
          <div className="flex-1">
            <DonutChart categories={categories} />
          </div>
        </div>
      </div>

      {/* Recent Activity Log */}
      <div className="rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm overflow-hidden">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-900">Event Stream Logs</h3>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Real-time trace of recent activity</p>
          </div>
          <div className="text-[10px] font-black uppercase text-slate-300">Last 20 events</div>
        </div>
        <div className="space-y-4">
          {txns.length === 0 ? (
            <div className="py-20 text-center">
              <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center animate-bounce">
                📡
              </div>
              <p className="text-sm font-bold text-slate-400">Listening to server events...</p>
            </div>
          ) : (
            txns.map((t) => (
              <div key={t.id} className="group flex items-center justify-between rounded-2xl bg-white p-4 transition-all hover:bg-slate-50 hover:shadow-inner">
                <div className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl shadow-sm transition-transform group-hover:scale-110 ${t.amount > 0 ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-600"}`}>
                    {t.amount > 0 ? "⚡" : "📉"}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">{t.merchant}</p>
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-bold uppercase tracking-tighter text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">{t.category}</span>
                       <span className="text-[10px] font-medium text-slate-400">{t.source}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-base font-black tracking-tight ${t.amount > 0 ? "text-emerald-600" : "text-slate-900"}`}>
                    {t.amount > 0 ? "+" : ""}{formatCurrency(t.amount)}
                  </p>
                  <p className="text-[10px] font-black uppercase tracking-tighter text-slate-300">
                    {new Date(t.time).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
