"use client";

import { useState, useEffect } from "react";

// --- Types ---
type DBTransaction = {
  id: string;
  createdAt: string | Date;
  amount: number;
  type: string;
  user: { name: string; plan: string };
};

// --- Mockup SVGs & Icons ---
function RiseIcon() {
  return (
    <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function FallIcon() {
  return (
    <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}

function RocketIcon() {
  return (
    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1v2H9V7zm0 4h1v2H9v-2zm0 4h1v2H9v-2zm-3-4h1v2H6v-2zm0 4h1v2H6v-2zm0-8h1v2H6V7zm6 0h1v2h-1V7zm0 4h1v2h-1v-2zm0 4h1v2h-1v-2zm3-4h1v2h-1v-2zm0 4h1v2h-1v-2zm0-8h1v2h-1V7z" />
    </svg>
  );
}

function ChartCurve() {
  return (
    <svg className="w-full h-full" viewBox="0 0 1000 250" preserveAspectRatio="none">
      <defs>
        <linearGradient id="curveGradient" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 250 L0 180 C 150 180, 250 200, 400 170 C 550 140, 650 100, 800 110 C 900 118, 950 80, 1000 60 L1000 250 Z"
        fill="url(#curveGradient)"
      />
      <path
        d="M0 180 C 150 180, 250 200, 400 170 C 550 140, 650 100, 800 110 C 900 118, 950 80, 1000 60"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="3"
        className="drop-shadow-sm"
      />
      <circle cx="580" cy="116" r="5" fill="#1d4ed8" className="drop-shadow-md" />
      <g transform="translate(500, 136)">
        <rect x="0" y="0" width="160" height="28" rx="14" fill="#1e293b" />
        <text x="80" y="19" fill="white" fontSize="12" fontWeight="bold" textAnchor="middle">May 14: $42,102.00</text>
      </g>
    </svg>
  );
}

// --- Utils ---
const timeAgo = (dateStr: string | Date | undefined) => {
  if (!dateStr) return "Unknown";
  const date = new Date(dateStr);
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} mins ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return `${days} days ago`;
};

const DUMMY_AVATARS = [
  "https://i.pravatar.cc/150?u=1",
  "https://i.pravatar.cc/150?u=2",
  "https://i.pravatar.cc/150?u=3",
];

// --- Component ---
export default function SubscriptionsDashboardClient({
  planData,
  recentTransactions,
}: {
  planData: { free: number; popular: number; corp: number };
  recentTransactions: DBTransaction[];
}) {
  const [arr, setArr] = useState(12.8);
  const [churn, setChurn] = useState(1.84);
  const [feeds, setFeeds] = useState(recentTransactions.map(t => ({
    id: t.id,
    name: t.user.name,
    plan: t.user.plan !== "FREE" ? `Business Pro • Renewal` : `Upgrade • Institutional`,
    amount: t.type === "RECEIVE" ? t.amount : 249.00,
    time: t.createdAt,
    avatar: `https://i.pravatar.cc/150?u=${Math.random()}`
  })));

  useEffect(() => {
    // Real-time stat fluctuation
    const interval = setInterval(() => {
      setArr(prev => +(prev + (Math.random() * 0.02 - 0.005)).toFixed(2));
      setChurn(prev => +(prev + (Math.random() * 0.02 - 0.01)).toFixed(2));
      
      // Occasionally drop in a new feed item
      if (Math.random() > 0.7) {
        const names = ["Alex Sterling", "Sarah Jenkins", "Marcus Thorne", "Lydia Vance"];
        setFeeds(prev => [
          {
            id: Date.now().toString(),
            name: names[Math.floor(Math.random() * names.length)],
            plan: Math.random() > 0.5 ? "Business Pro • Renewal" : "Upgrade • Institutional",
            amount: Math.random() > 0.3 ? 249.00 : 1200.00,
            time: new Date(),
            avatar: `https://i.pravatar.cc/150?u=${Math.random()}`
          },
          ...prev
        ].slice(0, 8)); // keep top 8
      }
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const totalSubs = planData.free + planData.popular + planData.corp + 101; 

  return (
    <div className="min-h-dvh bg-slate-50 px-4 sm:px-8 py-6 mb-20 font-sans">
      <style>{`
        @keyframes slide-in-top {
          0% { opacity: 0; transform: translateY(-10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .anim-slide-in { animation: slide-in-top 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Subscription Insights</h1>
        <p className="mt-1 text-sm font-medium text-slate-500">Real-time performance metrics for Azure Ledger ecosystem.</p>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Total ARR */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-slate-50 rounded-bl-[100px] -mr-8 -mt-8" />
          <h2 className="text-[11px] font-black uppercase text-slate-500 tracking-widest relative z-10">Total ARR</h2>
          <div className="mt-3 text-[42px] font-black text-blue-600 tracking-tight leading-none relative z-10">
            ${arr.toFixed(2)}M
          </div>
          <div className="mt-8 flex items-center justify-between relative z-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">
              <RiseIcon /> +14.2%
            </span>
            <div className="flex items-end gap-1.5 h-8">
              {[30, 40, 25, 60, 45, 80].map((h, i) => (
                <div key={i} className={`w-1.5 rounded-t-sm ${i === 5 ? 'bg-blue-600' : 'bg-blue-200'}`} style={{height: `${h}%`}} />
              ))}
            </div>
          </div>
        </div>

        {/* Churn Rate */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 flex flex-col justify-between">
          <h2 className="text-[11px] font-black uppercase text-slate-500 tracking-widest">Churn Rate</h2>
          <div className="mt-3 text-[42px] font-black text-slate-900 tracking-tight leading-none">
            {churn.toFixed(2)}%
          </div>
          <div className="mt-8 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">
              <FallIcon /> -0.2%
            </span>
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Last 30 Days</span>
          </div>
        </div>

        {/* Active Subscribers */}
        <div className="bg-slate-900 rounded-[2rem] shadow-xl p-8 flex flex-col justify-between text-white">
          <h2 className="text-[11px] font-black uppercase text-slate-400 tracking-widest">Active Subscribers</h2>
          <div className="mt-3 text-[42px] font-black tracking-tight leading-none">
            {totalSubs.toLocaleString()}
          </div>
          <div className="mt-8 flex items-center justify-between">
            <div className="flex items-center -space-x-2">
              {DUMMY_AVATARS.map((src, i) => (
                <img key={i} src={src} className="h-8 w-8 rounded-full border-2 border-slate-900 object-cover" alt="User" />
              ))}
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-900 bg-blue-600 text-[9px] font-bold">
                +8k
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-300">Institutional Focus</span>
          </div>
        </div>
      </div>

      {/* Net Revenue Inflow Chart */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 mb-6">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Net Revenue Inflow</h2>
            <p className="text-sm font-medium text-slate-500 mt-1">Monthly comparison of gross vs. net renewals</p>
          </div>
          <div className="flex items-center rounded-full bg-slate-50 p-1 border border-slate-100">
            <button className="rounded-full bg-white shadow-sm px-5 py-1.5 text-[11px] font-bold text-blue-600 transition">30 Days</button>
            <button className="rounded-full text-slate-500 px-5 py-1.5 text-[11px] font-bold hover:text-slate-700 transition">90 Days</button>
          </div>
        </div>
        <div className="h-48 w-full mt-6 -mx-2 opacity-90">
          <ChartCurve />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tier Performance */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5 px-1">
            <h2 className="text-lg font-bold text-slate-900">Tier Performance</h2>
            <button className="text-sm font-bold text-blue-600 hover:text-blue-700 transition inline-flex items-center gap-1">
              Manage Plans <span>&rarr;</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* FREE Plan */}
            <div className="bg-slate-100/60 rounded-[2rem] p-6 flex flex-col justify-between h-[200px]">
              <div className="flex justify-between items-start">
                <PersonIcon />
                <span className="text-[10px] uppercase font-black tracking-widest text-slate-500">Free</span>
              </div>
              <div>
                <div className="text-3xl font-black text-slate-900">{(planData.free / 1000).toFixed(1)}k</div>
                <div className="text-xs font-medium text-slate-500 mt-1">Total Users</div>
              </div>
              <div className="text-xs font-bold text-slate-900">$0 / Mo</div>
            </div>

            {/* POPULAR Plan */}
            <div className="bg-blue-600 rounded-[2rem] p-6 flex flex-col justify-between h-[200px] text-white shadow-lg shadow-blue-500/20 relative overflow-hidden">
               <div className="absolute right-0 bottom-0 opacity-10">
                 <svg width="100" height="100" viewBox="0 0 100 100" fill="white">
                   <circle cx="80" cy="80" r="40" />
                 </svg>
               </div>
              <div className="flex justify-between items-start relative z-10">
                <RocketIcon />
                <span className="text-[9px] uppercase font-black tracking-widest text-blue-700 bg-white/90 px-2.5 py-1 rounded-full">Popular</span>
              </div>
              <div className="relative z-10">
                <div className="text-3xl font-black">{planData.popular >= 1000 ? (planData.popular / 1000).toFixed(1) + 'k' : planData.popular}</div>
                <div className="text-xs font-medium text-blue-100 mt-1">Total Users</div>
              </div>
              <div className="text-xs font-bold relative z-10 border-t border-blue-500/50 pt-3 mt-2">$24,900 / Mo</div>
            </div>

            {/* CORP Plan */}
            <div className="bg-slate-100/60 rounded-[2rem] p-6 flex flex-col justify-between h-[200px]">
              <div className="flex justify-between items-start">
                <BuildingIcon />
                <span className="text-[10px] uppercase font-black tracking-widest text-slate-500">Corp</span>
              </div>
              <div>
                <div className="text-3xl font-black text-slate-900">{(planData.corp / 1000).toFixed(1)}k</div>
                <div className="text-xs font-medium text-slate-500 mt-1">Total Users</div>
              </div>
              <div className="text-xs font-bold text-slate-900">$84,500 / Mo</div>
            </div>

          </div>
        </div>

        {/* Live Feed Sidebar */}
        <div className="lg:col-span-1">
          <div className="flex items-center justify-between mb-5 px-1">
            <h2 className="text-lg font-bold text-slate-900">Live Feed</h2>
            <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-emerald-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-px" />
              Real-Time
            </div>
          </div>
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="divide-y divide-slate-100/60">
              {feeds.map((feed) => (
                <div key={feed.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition anim-slide-in">
                  <div className="flex items-center gap-3">
                    <img src={feed.avatar} alt={feed.name} className="w-10 h-10 rounded-full object-cover border border-slate-100" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">{feed.name}</h4>
                      <div className="text-[10px] font-bold mt-1 text-slate-500">
                        {feed.plan.split(' • ').map((part, i) => (
                          <span key={i}>
                            {i > 0 && <span className="mx-1 text-slate-300">•</span>}
                            <span className={part === 'Renewal' || part === 'Institutional' || part === 'Upgrade' ? 'text-emerald-600' : ''}>{part}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[13px] font-bold text-blue-600">
                       +${feed.amount === 0 ? "0.00" : feed.amount.toFixed(2)}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 mt-1">{timeAgo(feed.time)}</div>
                  </div>
                </div>
              ))}
              {feeds.length === 0 && (
                <div className="p-8 text-center text-sm font-medium text-slate-500">
                  Listening for subscription streams...
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
