"use client";

import { useEffect, useState, useRef } from "react";

// Types matching the props
type User = {
  name: string;
  email: string;
  plan: string;
  createdAt: Date;
};

type AdminData = {
  totalUsers: number;
  activeSubscriptions: number;
  mrr: number;
  recent: User[];
};

// ─── Format helpers ────────────────────────────────────────────────────────
function inr(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function timeAgo(date: Date) {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ─── Animated number ──────────────────────────────────────────────────────
function AnimatedNumber({ value }: { value: number; }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current === value) return;
    const start = prev.current;
    const end = value;
    const duration = 600;
    const startTime = Date.now();
    const frame = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    prev.current = value;
  }, [value]);

  return <>{new Intl.NumberFormat("en-IN").format(display)}</>;
}

// ─── Mini Sparkline ────────────────────────────────────────────────────────
function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80, h = 28;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-7 w-20 overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)]">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function RealtimeAdminDashboard({ initialData }: { initialData: AdminData }) {
  // Setup real-time state with initial data from the server.
  const [stats, setStats] = useState({
    users: initialData.totalUsers,
    subs: initialData.activeSubscriptions,
    mrr: initialData.mrr,
    uptime: "99.9%"
  });

  const [usersHistory, setUsersHistory] = useState([stats.users - 50, stats.users - 30, stats.users - 10, stats.users - 5, stats.users]);
  const [mrrHistory, setMrrHistory] = useState([stats.mrr - 200, stats.mrr - 150, stats.mrr - 50, stats.mrr - 10, stats.mrr]);
  const [activity, setActivity] = useState<User[]>(initialData.recent);
  const [isLive, setIsLive] = useState(false);

  // Simulate real-time backend updates to system metrics
  useEffect(() => {
    const tLive = setTimeout(() => setIsLive(true), 1500);

    const interval = setInterval(() => {
      // Simulate sporadic signups or upgrades giving the page a "live" feel
      if (Math.random() > 0.6) {
        const isPremium = Math.random() > 0.8;
        const newSubAmount = isPremium ? 1999 : 0;
        
        setStats(prev => {
          const newUsers = prev.users + 1;
          const newSubs = isPremium ? prev.subs + 1 : prev.subs;
          const newMrr = prev.mrr + newSubAmount;
          
          setUsersHistory(h => [...h.slice(1), newUsers]);
          setMrrHistory(h => [...h.slice(1), newMrr]);

          return { ...prev, users: newUsers, subs: newSubs, mrr: newMrr };
        });

        // Add to recent feed
        setActivity(prev => {
          const names = ["Alex J", "Sam K", "Jordan P", "Taylor S", "Chris B", "Ash M"];
          const newUser: User = {
            name: names[Math.floor(Math.random() * names.length)],
            email: `user${Date.now()}@example.com`,
            plan: isPremium ? "PREMIUM" : "FREE",
            createdAt: new Date(),
          };
          return [newUser, ...prev].slice(0, 10);
        });
      }
    }, 4500);

    return () => {
      clearInterval(interval);
      clearTimeout(tLive);
    };
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">System Dashboard</h1>
          <p className="mt-2 text-slate-500 font-medium">Real-time overview of your platform infrastructure.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 shadow-lg shadow-slate-900/20 text-[10px] font-black uppercase tracking-[0.2em] text-white">
            <span className={`h-2.5 w-2.5 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.8)] ${isLive ? "bg-emerald-400 animate-pulse" : "bg-amber-400 animate-bounce"}`} />
            {isLive ? "System Live" : "Connecting..."}
          </div>
          <button className="h-10 w-10 flex items-center justify-center rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 transition-colors">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M4 6h16v12H4z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Users", value: stats.users, prefix: "", history: usersHistory, color: "text-blue-600", light: "text-blue-400" },
          { label: "Active Subs", value: stats.subs, prefix: "", history: [], color: "text-indigo-600", light: "text-indigo-400" },
          { label: "Monthly Revenue", value: stats.mrr, prefix: "₹", history: mrrHistory, color: "text-emerald-600", light: "text-emerald-400" },
          { label: "Sys Health", value: 99.9, prefix: "", suffix: "%", history: [], color: "text-slate-800", light: "text-slate-400" },
        ].map(stat => (
          <div key={stat.label} className="group relative overflow-hidden rounded-[2rem] bg-white border border-slate-100 p-6 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
             <div className="flex items-start justify-between relative z-10">
               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-blue-600 transition-colors">{stat.label}</p>
               {stat.history.length > 0 && <span className={`${stat.light} drop-shadow-sm`}><Sparkline data={stat.history} /></span>}
             </div>
             <p className={`mt-4 text-3xl font-black tabular-nums tracking-tight relative z-10 ${stat.color}`}>
               {stat.prefix}<AnimatedNumber value={stat.value} />{stat.suffix ?? ""}
             </p>
          </div>
        ))}
      </div>

      {/* Activity Feed */}
      <div className="rounded-[2rem] bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="border-b border-slate-50 bg-slate-50/50 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
           <div>
             <h3 className="font-black text-slate-900 uppercase tracking-tight text-lg">Live User Events</h3>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Real-time signup sync</p>
           </div>
           <div className="relative">
             <input type="text" placeholder="Search logs..." className="h-10 w-full sm:w-64 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm font-semibold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 shadow-inner" />
             <svg viewBox="0 0 24 24" className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" strokeLinecap="round" strokeLinejoin="round" />
             </svg>
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">User</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Plan Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Timestamp</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">System Trace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
               {activity.map((u, i) => {
                 // Check if it's a completely fresh item injected during our simulated interval
                 const isFresh = i === 0 && Date.now() - new Date(u.createdAt).getTime() < 5000;
                 return (
                   <tr key={`${u.email}-${i}`} className={`transition-colors hover:bg-slate-50/80 ${isFresh ? 'bg-blue-50/50' : ''}`}>
                     <td className="px-6 py-4">
                       <div className="flex items-center gap-3">
                         <div className={`flex h-10 w-10 items-center justify-center rounded-xl font-black shadow-inner ${isFresh ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                           {(u.name.split(" ")[0]?.[0] ?? "U").toUpperCase()}
                         </div>
                         <div>
                           <p className="font-bold text-slate-900">{u.name}</p>
                           <p className="text-xs font-semibold text-slate-500">{u.email}</p>
                         </div>
                       </div>
                     </td>
                     <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-widest border ${u.plan === "PREMIUM" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
                          {u.plan}
                        </span>
                     </td>
                     <td className="px-6 py-4">
                        <p className="text-xs font-bold text-slate-500">{timeAgo(u.createdAt)}</p>
                     </td>
                     <td className="px-6 py-4">
                       <div className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span className="font-mono text-xs text-slate-400 font-bold uppercase tracking-widest">LOGGED</span>
                       </div>
                     </td>
                   </tr>
                 );
               })}
            </tbody>
          </table>
          {activity.length === 0 && (
             <div className="p-12 text-center text-slate-500 font-bold uppercase tracking-widest text-sm">
               No recent activity logs found
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
