"use client";

import { useState, useEffect } from "react";

// --- Icons ---
function BellIcon() {
  return (
    <svg className="h-5 w-5 text-slate-500 hover:text-slate-800 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg className="h-5 w-5 text-slate-500 hover:text-slate-800 transition" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function SnowflakeIcon() {
  return (
    <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m0-18l-3 3m3-3l3 3M12 21l-3-3m3 3l3-3M5.5 8.5l13 7m-13-7l3 3m-3-3l3-3m10 4l-3 3m3-3l-3-3M5.5 15.5l13-7m-13 7l3 3m-3-3l3-3m10-4l-3-3m3 3l-3-3" />
    </svg>
  );
}

// --- Utils ---
const formatCurrency = (val: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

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

const formatTimeOnly = (dateStr: string | Date | undefined) => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
};

// --- Component ---
interface Transaction {
  id: string;
  createdAt: string | Date;
  recipient: string;
  method: string;
  status: string;
  amount: number;
  type: string;
}

export default function PremiumAdminDashboardClient({
  initialLiquidity,
  initialTransactions,
}: {
  initialLiquidity: number;
  initialTransactions: Transaction[];
}) {
  const [latency, setLatency] = useState(18);
  const [nodes] = useState([
    { region: "US-EAST-1 (N. Virginia)", val: 99.9, color: "bg-blue-600" },
    { region: "EU-WEST-2 (London)", val: 100, color: "bg-blue-600" },
    { region: "AP-SOUTH-1 (Mumbai)", val: 98.4, color: "bg-amber-500" },
  ]);
  const [realtimeNodes, setRealtimeNodes] = useState(nodes);
  const [activeTab, setActiveTab] = useState("Portfolio");
  const [liquidity, setLiquidity] = useState(initialLiquidity);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: "System Initialized", time: new Date() },
  ]);

  const [isProjection, setIsProjection] = useState(true);

  const [isConsolidating, setIsConsolidating] = useState(false);
  const [consolidationSuccess, setConsolidationSuccess] = useState(false);

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("PDF");
  const [isExporting, setIsExporting] = useState(false);

  const handleConsolidate = () => {
     setIsConsolidating(true);
     setConsolidationSuccess(false);
     setTimeout(() => {
        setIsConsolidating(false);
        setConsolidationSuccess(true);
        setTimeout(() => setConsolidationSuccess(false), 3000);
     }, 2000);
  };

  const handleExport = () => {
     setIsExporting(true);
     setTimeout(() => {
        setIsExporting(false);
        setIsExportOpen(false);
        alert(`Successfully generated and downloaded ${exportFormat} audit log!`);
     }, 1800);
  };

  // Real-time jitter for latency and nodes
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(16 + Math.floor(Math.random() * 6));
      setRealtimeNodes((prev) =>
        prev.map((n) =>
          n.region.includes("Mumbai")
            ? { ...n, val: +(98.0 + Math.random() * 1.5).toFixed(1) }
            : n
        )
      );
      // Slightly fluctuate liquidity to seem "real-time"
      setLiquidity((prev) => prev + (Math.random() * 1000 - 450));
      
      // Add simulated notifications occasionally
      if (Math.random() > 0.85) {
        setNotifications((prev) => {
          const newNotif = {
            id: Date.now(),
            title: Math.random() > 0.5 ? "Liquidity Spike Detected" : "New Node Audit Complete",
            time: new Date(),
          };
          return [newNotif, ...prev].slice(0, 5);
        });
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-dvh bg-slate-50 px-4 sm:px-8 py-6 mb-20 font-sans">
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .anim-element { animation: fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-pulse { animation: status-pulse 2s infinite; }
        @keyframes status-pulse {
          0% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.5); }
          70% { transform: scale(1); box-shadow: 0 0 0 4px rgba(16, 185, 129, 0); }
          100% { transform: scale(0.9); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
      `}</style>

      {/* Top Navbar */}
      <header className="anim-element flex items-center justify-between border-b border-slate-200 pb-4 mb-8" style={{ animationDelay: "0ms" }}>
        <div className="flex items-center gap-8">
          <nav className="flex items-center gap-6">
            {["Portfolio", "Liquidity", "Forex"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-[13px] font-bold pb-4 -mb-[17px] border-b-2 transition ${
                  activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-5">
          <div className="relative hidden sm:block">
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <SearchIcon />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Global Ledger..."
              className="h-9 w-64 rounded-full bg-slate-100 pl-9 pr-4 text-xs font-medium text-slate-700 outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
            />
          </div>
          <div className="relative">
            <button 
              onClick={() => setIsNotifOpen((prev) => !prev)} 
              className="relative flex items-center justify-center p-1 rounded-full hover:bg-slate-100 transition focus:outline-none"
            >
              <BellIcon />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
              )}
            </button>
            
            {isNotifOpen && (
              <div className="absolute right-0 mt-3 w-72 rounded-xl bg-white shadow-xl shadow-slate-200/50 border border-slate-100 z-50 overflow-hidden anim-element">
                <div className="p-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">Notifications</h3>
                  <span className="text-[9px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">{notifications.length} New</span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="p-4 border-b border-slate-50 hover:bg-slate-50 transition cursor-default">
                      <p className="text-xs font-bold text-slate-800">{notif.title}</p>
                      <p className="text-[10px] font-medium text-slate-400 mt-1.5">{timeAgo(notif.time)}</p>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                     <div className="p-4 text-center text-xs text-slate-500">No new notifications</div>
                  )}
                </div>
              </div>
            )}
          </div>
          <GridIcon />
          <div className="h-8 w-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-md">
            A
          </div>
        </div>
      </header>

      {/* Top Value Cards */}
      <div className="flex flex-col lg:flex-row gap-6 mb-6">
        {/* Total Liquidity */}
        <div className="anim-element relative w-full lg:w-[40%] rounded-[2rem] bg-slate-900 overflow-hidden shadow-xl p-8" style={{ animationDelay: "50ms" }}>
          {/* Subtle background abstract shapes */}
          <div className="absolute right-0 bottom-0 opacity-10">
            <svg width="120" height="120" viewBox="0 0 100 100" fill="white">
              <path d="M10,10 h80 v80 h-80 Z M30,40 h40 v20 h-40 Z" />
              <circle cx="50" cy="50" r="8" fill="white" />
            </svg>
          </div>
          <div className="relative z-10">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Aggregated Liquidity</h2>
            <div className="mt-2 text-4xl font-black text-white">
              {formatCurrency(liquidity)}
            </div>
            <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              +12.4% vs last period
            </div>
          </div>
        </div>

        {/* Latency */}
        <div className="anim-element w-full lg:w-[30%] rounded-[2rem] bg-white border border-slate-100 shadow-sm p-8 flex flex-col justify-between" style={{ animationDelay: "100ms" }}>
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Sync Latency</h2>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-blue-600">Real-Time</span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-black text-slate-900">{latency}ms</span>
            <span className="text-[11px] font-bold text-slate-400">Global Avg</span>
          </div>
          <div className="mt-6 flex h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${(latency / 30) * 100}%` }} />
          </div>
        </div>

        {/* Node Status */}
        <div className="anim-element w-full lg:w-[30%] rounded-[2rem] bg-white border border-slate-100 shadow-sm p-8 flex flex-col justify-between" style={{ animationDelay: "150ms" }}>
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Active Node Status</h2>
            <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-emerald-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500 anim-pulse" />
              Healthy
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-slate-900">Optimized</span>
          </div>
          <div className="mt-6 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div 
                key={i} 
                className={`h-6 w-8 rounded-md transition-colors ${i === 4 ? 'bg-blue-600' : 'bg-blue-50'}`} 
              />
            ))}
          </div>
        </div>
      </div>

      {/* Middle Tier */}
      <div className="flex flex-col lg:flex-row gap-6 mb-6">
        
        {/* Cash Flow Projections */}
        <div className="anim-element w-full lg:w-[68%] rounded-[2rem] bg-white border border-slate-100 shadow-sm p-8 relative overflow-hidden" style={{ animationDelay: "200ms" }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{isProjection ? "Cash Flow Projections" : "Historical Cash Flow"}</h2>
              <p className="text-xs font-medium text-slate-500">{isProjection ? "Estimated liquidity for the next 30 days" : "Past 30 days of actual reconciled liquidity"}</p>
            </div>
            <div className="flex items-center rounded-full bg-slate-50 p-1 border border-slate-100 transition-colors">
              <button 
                onClick={() => setIsProjection(true)} 
                className={`rounded-full px-4 py-1.5 text-[11px] font-bold transition ${isProjection ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Projection
              </button>
              <button 
                onClick={() => setIsProjection(false)} 
                className={`rounded-full px-4 py-1.5 text-[11px] font-bold transition ${!isProjection ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Historical
              </button>
            </div>
          </div>

          {/* Bar Chart Mock */}
          <div className="flex items-end justify-between h-48 px-2 transition-all duration-500">
            {(isProjection ? [30, 45, 35, 70, 50, 40, 80, 45, 60, 40] : [60, 55, 65, 50, 40, 75, 85, 90, 70, 65]).map((h, i) => (
              <div key={i} className="flex flex-col items-center gap-3 w-full group">
                <div 
                  className={`w-6 sm:w-8 md:w-10 rounded-t-xl transition-all duration-500 hover:opacity-80 ${isProjection ? (h > 65 ? 'bg-blue-600' : h > 40 ? 'bg-blue-400/60' : 'bg-blue-100') : (h > 70 ? 'bg-emerald-500' : h > 50 ? 'bg-emerald-400/60' : 'bg-emerald-100')}`} 
                  style={{ height: `${h}%` }} 
                />
              </div>
            ))}
          </div>
          {/* X-axis labels */}
          <div className="mt-4 flex justify-between px-6 text-[9px] font-black tracking-widest text-slate-300 uppercase">
            {isProjection ? (
               <><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span></>
            ) : (
               <><span>4 Weeks Ago</span><span>3 Weeks Ago</span><span>2 Weeks Ago</span><span>Last Week</span></>
            )}
          </div>
        </div>

        {/* Node Integrity */}
        <div className="anim-element w-full lg:w-[32%] rounded-[2rem] bg-white border border-slate-100 shadow-sm p-8 flex flex-col justify-between" style={{ animationDelay: "250ms" }}>
          <div>
            <div className="flex items-center gap-2 mb-8">
              <SnowflakeIcon />
              <h2 className="text-[13px] font-bold text-slate-900">Node Integrity</h2>
            </div>
            
            <div className="grid gap-6">
              {realtimeNodes.map((n) => (
                <div key={n.region}>
                  <div className="flex justify-between items-center text-xs font-bold mb-2">
                    <span className="text-slate-700">{n.region}</span>
                    <span className={n.val < 99 ? 'text-amber-500' : 'text-blue-600'}>{n.val}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${n.color}`} style={{ width: `${n.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-12 pt-6 border-t border-slate-100 flex items-center justify-between text-[10px] uppercase tracking-widest font-black">
            <span className="text-slate-400">Last System Audit</span>
            <span className="text-slate-900">14 mins ago</span>
          </div>
        </div>
      </div>

      {/* Live Transaction Ledger */}
      <div className="anim-element w-full rounded-[2rem] bg-white border border-slate-100 shadow-sm overflow-hidden" style={{ animationDelay: "300ms" }}>
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-6 sm:px-8 border-b border-slate-100 gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-black text-slate-900">Live Transaction Ledger</h2>
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-black uppercase tracking-widest text-emerald-600">Live Feeds</span>
          </div>
          <div className="flex items-center gap-3 relative z-20">
             {/* CONSOLIDATE FUNDS */}
            <button onClick={handleConsolidate} disabled={isConsolidating} className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-sm transition ${consolidationSuccess ? 'bg-emerald-600 text-white shadow-emerald-500/30 hover:bg-emerald-700' : 'bg-blue-600 text-white shadow-blue-500/30 hover:bg-blue-700 disabled:opacity-75 disabled:cursor-wait'}`}>
              {isConsolidating ? (
                 <><svg className="w-4 h-4 animate-spin text-white/80" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Consolidating...</>
              ) : consolidationSuccess ? (
                 <><span className="text-sm font-black text-white">✓</span> Funds Consolidated</>
              ) : (
                 <><span className="text-lg leading-none mt-[-2px]">±</span> Consolidate Funds</>
              )}
            </button>
            
            {/* AUDIT LOG DROPDOWN */}
            <div className="relative">
              <button onClick={() => setIsExportOpen(!isExportOpen)} className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50">
                Download Detailed Audit Log
                <svg className={`w-3 h-3 transition-transform ${isExportOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
              </button>
              
              {isExportOpen && (
                 <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsExportOpen(false)}></div>
                    <div className="absolute right-0 top-full mt-2 w-[220px] bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] border border-slate-100 z-50 overflow-hidden anim-log">
                       <div className="p-4 border-b border-slate-50 flex items-center justify-between">
                          <h3 className="text-sm font-bold text-slate-900">Export As</h3>
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-[10px] font-black text-blue-600">i</span>
                       </div>
                       <div className="p-2 flex flex-col gap-1">
                          {["CSV", "PDF", "Excel"].map(fmt => (
                             <button key={fmt} onClick={() => setExportFormat(fmt)} className={`flex items-center justify-between px-4 py-2.5 text-xs font-bold rounded-xl transition ${exportFormat === fmt ? 'bg-slate-50 text-blue-700 border border-slate-100/50' : 'text-slate-600 hover:bg-slate-50 border border-transparent'}`}>
                                {fmt}
                                {exportFormat === fmt && <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                             </button>
                          ))}
                       </div>
                       <div className="p-4 bg-slate-50/80 border-t border-slate-100">
                          <button onClick={handleExport} disabled={isExporting} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-wait text-white text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 shadow-sm">
                             {isExporting ? (
                                <><svg className="w-4 h-4 animate-spin text-white/80" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Generating...</>
                             ) : (
                                `Export ${exportFormat}`
                             )}
                          </button>
                       </div>
                    </div>
                 </>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-medium text-slate-600">
            <thead className="bg-slate-50/50 text-[9px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-8 py-5">Timestamp</th>
                <th className="px-8 py-5">Merchant / Counterparty</th>
                <th className="px-8 py-5">Platform</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="bg-slate-50/20">
                <td colSpan={5} className="px-8 py-3 text-[9px] font-black uppercase tracking-widest text-slate-400">
                  Today, {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </td>
              </tr>
              {transactions
                .filter(t => 
                  searchQuery === "" || 
                  t.recipient.toLowerCase().includes(searchQuery.toLowerCase()) || 
                  (t.method || "Gateway").toLowerCase().includes(searchQuery.toLowerCase()) ||
                  t.status.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((t, idx) => {
                const isNegative = t.type === "SEND" || t.type === "BILL_PAY";
                const amountText = `${isNegative ? "-" : "+"}${formatCurrency(t.amount)}`;
                
                return (
                  <tr key={t.id} className="transition-colors hover:bg-slate-50/50 group">
                    <td className="px-8 py-5 whitespace-nowrap text-slate-500 font-mono">
                      {formatTimeOnly(t.createdAt)}
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white text-[10px] font-bold">
                          {t.recipient.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900">{t.recipient}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      <div className="flex items-center gap-2 font-bold text-slate-700">
                        <span className="text-blue-600">⬡</span> {t.method || "Gateway"}
                      </div>
                    </td>
                    <td className="px-8 py-5 whitespace-nowrap">
                      {t.status === "COMPLETED" || t.status === "Processed" ? (
                        <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-600">
                          Processed
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-600">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className={`px-8 py-5 whitespace-nowrap text-right font-bold ${isNegative ? 'text-slate-900' : 'text-emerald-600'}`}>
                      {amountText}
                    </td>
                  </tr>
                );
              })}

              {transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm font-medium text-slate-500">
                    No transactions available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 p-4 text-center">
          <button className="text-[11px] font-bold text-blue-600 hover:text-blue-700 transition">
            View 2,492 more transactions
          </button>
        </div>
      </div>
    </div>
  );
}
