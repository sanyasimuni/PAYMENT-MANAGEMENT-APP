"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

// --- Types ---
type Transaction = {
  id: string;
  merchant: string;
  category: string;
  amount: number;
  time: string;
};

type Budget = {
  category: string;
  limit: number;
  spent: number;
  icon: string;
  color: string;
};

// --- Config & Utils ---
const CATEGORY_META: Record<string, { icon: string, color: string, defaultLimit: number }> = {
  "Food & Drink": { icon: "🍔", color: "from-amber-400 to-orange-500", defaultLimit: 5000 },
  "Shopping": { icon: "🛍️", color: "from-pink-400 to-rose-500", defaultLimit: 10000 },
  "Transport": { icon: "🚗", color: "from-blue-400 to-indigo-500", defaultLimit: 3000 },
  "Entertainment": { icon: "🎬", color: "from-violet-400 to-purple-500", defaultLimit: 2000 },
  "Bills": { icon: "🧾", color: "from-red-400 to-rose-600", defaultLimit: 8000 },
  "Groceries": { icon: "🛒", color: "from-emerald-400 to-teal-500", defaultLimit: 4000 },
  "Healthcare": { icon: "🏥", color: "from-cyan-400 to-blue-500", defaultLimit: 1500 },
};

const formatCurrency = (val: number) => 
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

// --- Components ---

function BudgetCard({ budget, onEdit }: { budget: Budget, onEdit: (b: Budget) => void }) {
  const percent = Math.min((budget.spent / budget.limit) * 100, 100);
  const isOver = budget.spent > budget.limit;
  const isWarning = percent > 85;

  return (
    <div className={`group relative overflow-hidden rounded-[2rem] border bg-white p-6 transition-all duration-300 hover:shadow-xl ${isOver ? "border-rose-200 shadow-rose-100/50" : "border-slate-200 shadow-slate-100/50"}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl shadow-sm transition-transform group-hover:scale-110 ${budget.color}`}>
            {budget.icon}
          </div>
          <div>
            <h3 className="font-black text-slate-900">{budget.category}</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Monthly Budget</p>
          </div>
        </div>
        <button onClick={() => onEdit(budget)} className="h-8 w-8 rounded-full bg-slate-50 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600">
          ⚙️
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-end justify-between">
          <p className={`text-xl font-black ${isOver ? "text-rose-600" : "text-slate-900"}`}>
            {formatCurrency(budget.spent)}
          </p>
          <p className="text-xs font-bold text-slate-400">
            of {formatCurrency(budget.limit)}
          </p>
        </div>

        <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ease-out ${isOver ? "bg-rose-500 animate-pulse" : isWarning ? "bg-amber-500" : "bg-blue-500"}`} 
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="flex justify-between items-center pt-1">
          <p className={`text-[10px] font-black uppercase ${isOver ? "text-rose-500" : isWarning ? "text-amber-500" : "text-slate-400"}`}>
            {isOver ? "Limit Exceeded" : isWarning ? "Approaching Limit" : `${Math.round(percent)}% Used`}
          </p>
          {isOver && <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />}
        </div>
      </div>
    </div>
  );
}

// --- Main Page ---

export default function BudgetsClient({ plan }: { plan: string }) {
  const [budgets, setBudgets] = useState<Record<string, number>>({});
  const [limits, setLimits] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);

  useEffect(() => {
    // Load limits from localStorage
    const saved = localStorage.getItem("unitrapay_budgets");
    if (saved) {
      setLimits(JSON.parse(saved));
    } else {
      const defaults: Record<string, number> = {};
      Object.entries(CATEGORY_META).forEach(([cat, meta]) => defaults[cat] = meta.defaultLimit);
      setLimits(defaults);
    }

    const sse = new EventSource("/api/realtime/feed");
    sse.onopen = () => setConnected(true);
    sse.onerror = () => setConnected(false);

    sse.addEventListener("transaction", (e) => {
      const data = JSON.parse(e.data);
      if (data.amount < 0) {
        setBudgets(prev => ({
          ...prev,
          [data.category]: (prev[data.category] || 0) + Math.abs(data.amount)
        }));
      }
    });

    return () => sse.close();
  }, []);

  const budgetList: Budget[] = useMemo(() => {
    return Object.entries(CATEGORY_META).map(([cat, meta]) => ({
      category: cat,
      limit: limits[cat] || meta.defaultLimit,
      spent: budgets[cat] || 0,
      icon: meta.icon,
      color: meta.color,
    }));
  }, [budgets, limits]);

  const totalSpent = Object.values(budgets).reduce((a, b) => a + b, 0);
  const totalLimit = Object.values(limits).reduce((a, b) => a + b, 0);
  const totalPercent = Math.min((totalSpent / totalLimit) * 100, 100);

  function saveLimit(amount: number) {
    if (!editing) return;
    const newLimits = { ...limits, [editing.category]: amount };
    setLimits(newLimits);
    localStorage.setItem("unitrapay_budgets", JSON.stringify(newLimits));
    setEditing(null);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-700">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-slate-900">Smart Budgets</h1>
            <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest shadow-sm ${connected ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-rose-500"}`} />
              {connected ? "Live Tracker" : "Offline"}
            </div>
          </div>
          <p className="text-sm font-medium text-slate-500">Real-time monitoring of your spending against personalized goals.</p>
        </div>
      </div>

      {/* Global Progress */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-8 text-white shadow-2xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center">
          <div className="flex-1">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-400 mb-2">Total Budget Health</p>
            <h2 className="text-4xl font-black mb-4">
              {formatCurrency(totalSpent)} <span className="text-lg font-medium text-slate-400">/ {formatCurrency(totalLimit)}</span>
            </h2>
            <div className="relative h-4 w-full rounded-full bg-white/10 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r from-blue-500 to-indigo-500`}
                style={{ width: `${totalPercent}%` }}
              />
            </div>
            <div className="mt-4 flex gap-6">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Available</p>
                <p className="text-lg font-black text-emerald-400">{formatCurrency(Math.max(totalLimit - totalSpent, 0))}</p>
              </div>
              <div className="border-l border-white/10 pl-6">
                <p className="text-xs font-bold text-slate-500 uppercase">Burn Rate</p>
                <p className="text-lg font-black text-white">{Math.round(totalPercent)}%</p>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center justify-center">
            <div className="relative h-32 w-32">
               <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                 <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
                 <circle 
                   cx="50" cy="50" r="40" fill="none" stroke="#3B82F6" strokeWidth="10" 
                   strokeDasharray={`${(totalPercent / 100) * 251.2} 251.2`}
                   className="transition-all duration-1000"
                 />
               </svg>
               <div className="absolute inset-0 flex items-center justify-center font-black text-xl">
                 {Math.round(totalPercent)}%
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {budgetList.map((b) => (
          <BudgetCard key={b.category} budget={b} onEdit={setEditing} />
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm scale-in-center">
          <div className="w-full max-w-sm rounded-[2.5rem] bg-white p-8 shadow-2xl">
            <div className="mb-6 flex items-center gap-4">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-3xl ${editing.color}`}>
                {editing.icon}
              </div>
              <div>
                 <h3 className="text-xl font-black text-slate-900">{editing.category}</h3>
                 <p className="text-xs font-bold text-slate-400 uppercase">Adjust Monthly Limit</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-500 mb-1 block">New Limit (₹)</label>
                <input 
                  type="number" 
                  defaultValue={editing.limit}
                  id="budgetInput"
                  className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 text-lg font-black text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                  autoFocus
                />
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setEditing(null)}
                  className="flex-1 h-12 rounded-2xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    const val = (document.getElementById("budgetInput") as HTMLInputElement).value;
                    saveLimit(Number(val));
                  }}
                  className="flex-1 h-12 rounded-2xl bg-blue-600 font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all"
                >
                  Save Limit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
