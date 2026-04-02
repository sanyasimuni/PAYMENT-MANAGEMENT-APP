"use client";

import { useState, useEffect } from "react";

// --- Types ---
type DBTransaction = {
  id: string;
  createdAt: string | Date;
  amount: number;
  type: string;
  method: string;
  user: { name: string };
};

// --- Mockup SVGs & Icons ---
function RiseIcon() {
  return (
    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function FallIcon() {
  return (
    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="w-4 h-4 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  );
}

function IconWallet() {
  return (
    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    </div>
  );
}

function IconRefresh() {
  return (
    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    </div>
  );
}

function IconUser() {
  return (
    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    </div>
  );
}

const formatCurrency = (val: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(val);

// --- Component ---
export default function RevenueAnalyticsClient({
  revenueData,
  recentTransactions,
}: {
  revenueData: { total: number; mrr: number; arpu: number };
  recentTransactions: DBTransaction[];
}) {
  const [total, setTotal] = useState(revenueData.total);
  const [filterActive, setFilterActive] = useState('MRR');

  // --- Dropdown States ---
  const [activeDateRange, setActiveDateRange] = useState("Last 30 Days");
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState("PDF");
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
     setIsExporting(true);
     setTimeout(() => {
        setIsExporting(false);
        setIsExportOpen(false);
        alert(`Successfully exported as ${exportFormat}!`);
     }, 2000);
  };
  const [streams, setStreams] = useState(recentTransactions.map(t => ({
    id: `#AL-${t.id.slice(-4).toUpperCase()}`,
    name: t.user.name,
    status: t.method === "UPI" ? "RENEWAL" : (Math.random() > 0.5 ? "COMPLETED" : "UPGRADE"),
    plan: t.amount > 10000 ? "Enterprise Pro" : (t.amount > 1000 ? "Institutional Elite" : "Standard Tier"),
    source: t.method === "UPI" ? "UPI Portal" : (Math.random() > 0.5 ? "Direct Bank Wire" : "Stripe Gateway"),
    amount: t.amount > 0 ? t.amount : 2900.00,
    avatar: `https://i.pravatar.cc/150?u=${Math.random()}`
  })));

  // Real-time hook
  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate total a bit 
      setTotal(prev => prev + (Math.random() * 50 - 10));

      // Inject simulated mock events matching mockup
      if (Math.random() > 0.75) {
        setStreams(prev => [
          {
            id: `#AL-${Math.floor(1000 + Math.random() * 9000)}`,
            name: ["Global Fintech Corp", "NeoBank Partners", "Stark Ventures", "Atlas Logistics Ltd"][Math.floor(Math.random() * 4)],
            status: ["COMPLETED", "RENEWAL", "UPGRADE"][Math.floor(Math.random() * 3)],
            plan: ["Enterprise Pro", "Standard Tier", "Institutional Elite"][Math.floor(Math.random() * 3)],
            source: ["Direct Bank Wire", "UPI Portal", "Stripe Gateway"][Math.floor(Math.random() * 3)],
            amount: [12450.00, 2900.00, 45000.00, 8120.00][Math.floor(Math.random() * 4)],
            avatar: `https://i.pravatar.cc/150?u=${Math.random()}`
          },
          ...prev
        ].slice(0, 8));
      }
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-dvh bg-slate-50 px-4 sm:px-8 py-6 pb-20 font-sans">
      <style>{`
        @keyframes slide-fade {
          0% { opacity: 0; transform: translateY(-10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .anim-slide { animation: slide-fade 0.5s ease-out forwards; }
        .pulse-dot { animation: pulse 2s infinite; }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
          70% { box-shadow: 0 0 0 4px rgba(59, 130, 246, 0); }
          100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Revenue Analytics</h1>
          <p className="mt-1 text-[13px] font-medium text-slate-500">
            Real-time fiscal monitoring for Azure Ledger Institutional accounts. Data updated 4 seconds ago.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-3">
          
          {/* CALENDAR DROPDOWN */}
          <div className="relative">
             <button onClick={() => { setIsCalendarOpen(!isCalendarOpen); setIsExportOpen(false); }} className="inline-flex items-center gap-2 rounded-xl bg-slate-200/60 px-5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-200">
               <CalendarIcon />
               {activeDateRange}
             </button>
             {isCalendarOpen && (
               <>
                 <div className="fixed inset-0 z-40" onClick={() => setIsCalendarOpen(false)}></div>
                 <div className="absolute right-0 top-full mt-2 w-full md:w-[600px] max-w-[90vw] bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] border border-slate-100 z-50 overflow-hidden flex flex-col md:flex-row anim-stats">
                    {/* Left Sidebar */}
                    <div className="w-full md:w-40 bg-slate-50 border-r border-slate-100 p-2 flex flex-col gap-0.5 max-h-64 overflow-y-auto">
                       {["Today", "Yesterday", "This Week", "Last Week", "This Month", "Last Month", "This Year", "Last Year", "Last 30 Days", "All time"].map(range => (
                          <button key={range} onClick={() => { setActiveDateRange(range); setIsCalendarOpen(false); }} className={`text-left px-4 py-2.5 text-xs font-bold rounded-xl transition ${activeDateRange === range ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200/60'}`}>
                             {range}
                          </button>
                       ))}
                    </div>
                    {/* Right Calendar Area */}
                    <div className="flex-1 p-6 bg-white hidden sm:block">
                       <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-5">
                          <h3 className="text-sm font-bold text-slate-900">Calendar</h3>
                          <div className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-600 shadow-inner">Oct 09, 2024 - Nov 09, 2024</div>
                       </div>
                       
                       {/* Mock Calendar Grid */}
                       <div className="grid grid-cols-7 gap-2 text-center mb-3">
                          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <div key={d} className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{d}</div>)}
                       </div>
                       <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center">
                          {Array.from({length: 31}).map((_, i) => (
                             <div key={i} className="flex justify-center">
                                <button className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center transition ${i === 8 ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-600 ring-offset-2' : (i > 8 && i < 20) ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'}`}>
                                   {i + 1}
                                </button>
                             </div>
                          ))}
                       </div>
                    </div>
                 </div>
               </>
             )}
          </div>

          {/* EXPORT DROPDOWN */}
          <div className="relative">
             <button onClick={() => { setIsExportOpen(!isExportOpen); setIsCalendarOpen(false); }} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-500/30 transition hover:bg-blue-700">
               <DownloadIcon />
               Export
             </button>
             {isExportOpen && (
               <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsExportOpen(false)}></div>
                  <div className="absolute right-0 top-full mt-2 w-[220px] bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] border border-slate-100 z-50 overflow-hidden anim-stats">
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

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Total Revenue */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
          <div className="flex items-center justify-between mb-4">
            <IconWallet />
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
              <RiseIcon /> +12.4%
            </span>
          </div>
          <h2 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Total Revenue</h2>
          <div className="mt-1 text-3xl font-black text-slate-900 tracking-tight">
            {formatCurrency(total)}
          </div>
          <p className="mt-2 text-[10px] font-bold text-slate-400">vs {formatCurrency(4285000.00)} last month</p>
        </div>

        {/* MRR */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
          <div className="flex items-center justify-between mb-4">
            <IconRefresh />
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
              <RiseIcon /> +8.2%
            </span>
          </div>
          <h2 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Monthly Recurring Revenue</h2>
          <div className="mt-1 text-3xl font-black text-slate-900 tracking-tight">
            {formatCurrency(revenueData.mrr)}
          </div>
          <p className="mt-2 text-[10px] font-bold text-slate-400">Target: $1.0M by Q4</p>
        </div>

        {/* ARPU */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
          <div className="flex items-center justify-between mb-4">
            <IconUser />
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold text-red-600">
              <FallIcon /> -0.4%
            </span>
          </div>
          <h2 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Average Revenue Per User</h2>
          <div className="mt-1 text-3xl font-black text-slate-900 tracking-tight">
            {formatCurrency(revenueData.arpu)}
          </div>
          <p className="mt-2 text-[10px] font-bold text-slate-400">Focus on enterprise upgrades</p>
        </div>
      </div>

      {/* Middle Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 mb-6">
        
        {/* Revenue Over Time Bar Chart */}
        <div className="lg:col-span-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 flex flex-col relative overflow-hidden">
          <div className="flex items-center justify-between mb-8 z-10">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Revenue Over Time</h2>
              <p className="text-xs font-medium text-slate-500 mt-1">Transaction volume across all business units</p>
            </div>
            <div className="flex items-center rounded-full bg-slate-50 p-1 border border-slate-100">
              <button className="rounded-full bg-white shadow-sm px-5 py-1.5 text-[11px] font-bold text-slate-900">Growth</button>
              <button className="rounded-full text-slate-500 px-5 py-1.5 text-[11px] font-bold hover:text-slate-700 transition">Volume</button>
            </div>
          </div>
          
          <div className="flex-1 flex items-end justify-between gap-1 sm:gap-2 lg:gap-3 px-2 mt-4 z-10 h-64">
            {[45, 60, 50, 75, 70, 85, 95, 100, 80, 65, 55].map((h, i) => {
              const isPeak = i === 7;
              const isSubPeak = i === 8;
              const label = ["JAN", "MAR", "MAY", "JUL", "SEP", "NOV"][i % 2 === 0 ? Math.floor(i / 2) : -1];
              return (
                <div key={i} className="flex flex-col items-center gap-3 w-full group relative">
                  {/* Tooltip on Peak */}
                  {isPeak && (
                    <div className="hidden md:block absolute -top-10 bg-blue-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md">
                      Live Peak: $2.1M
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-x-[5px] border-x-transparent border-t-[5px] border-t-blue-600"></div>
                    </div>
                  )}
                  <div 
                    className={`w-full rounded-t-lg transition-all duration-300 hover:opacity-90 ${isPeak ? 'bg-blue-600' : isSubPeak ? 'bg-blue-700' : 'bg-blue-200/70'}`} 
                    style={{ height: `${h}%` }} 
                  />
                  {label ? (
                     <div className="text-[9px] font-black tracking-widest text-slate-400 absolute -bottom-6 flex w-full justify-center">
                       {label}
                     </div>
                  ) : <div className="h-4 absolute -bottom-6 w-full" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue by Source Donut */}
        <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Revenue by Source</h2>
            <p className="text-xs font-medium text-slate-500 mt-1">Channel distribution efficiency</p>
          </div>
          
          <div className="flex-1 flex items-center justify-center my-6 relative">
            {/* SVG Donut Chart */}
            <svg viewBox="0 0 100 100" className="w-full max-w-[200px] drop-shadow-sm">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="16" />
              {/* Gateways 23% (offset to back) */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#60a5fa" strokeWidth="16" strokeDasharray="251.2" strokeDashoffset="193.4" strokeLinecap="round" transform="rotate(-90 50 50)" />
              {/* UPI 32% */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#2563eb" strokeWidth="16" strokeDasharray="251.2" strokeDashoffset="90" strokeLinecap="round" transform="rotate(-90 50 50)" />
              {/* Banks 45% */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#1e3a8a" strokeWidth="16" strokeDasharray="251.2" strokeDashoffset="138" strokeLinecap="round" transform="rotate(70 50 50)" />
            </svg>
            <div className="absolute flex flex-col items-center">
               <span className="text-2xl font-black text-slate-900">$4.8M</span>
               <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Total</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#1e3a8a]" /> <span className="text-slate-700">Banks (Wire)</span></div>
              <span className="text-slate-900">45%</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold">
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" /> <span className="text-slate-700">UPI / Instant</span></div>
              <span className="text-slate-900">32%</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold">
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#60a5fa]" /> <span className="text-slate-700">Payment Gateways</span></div>
              <span className="text-slate-900">23%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Live Stream */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 pb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Live Revenue Stream</h2>
            <p className="text-xs font-medium text-slate-500 mt-1">Recent subscriptions and enterprise upgrades</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold text-blue-600">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 pulse-dot" /> Live Monitoring Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 font-bold">
            <thead className="bg-slate-50/50 text-[9px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
              <tr>
                <th className="px-8 py-5">Transaction ID</th>
                <th className="px-8 py-5">Entity / Customer</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5">Plan Type</th>
                <th className="px-8 py-5">Source</th>
                <th className="px-8 py-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {streams.map((stream, idx) => (
                <tr key={stream.id} className="transition-colors hover:bg-slate-50/50 anim-slide">
                  <td className="px-8 py-5 whitespace-nowrap text-slate-500 font-mono">
                    {stream.id}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100">
                        {stream.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-slate-900">{stream.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    {stream.status === "COMPLETED" && <span className="inline-flex rounded-full bg-emerald-50 text-emerald-600 px-2.5 py-1 text-[9px] uppercase tracking-widest">Completed</span>}
                    {stream.status === "RENEWAL" && <span className="inline-flex rounded-full bg-blue-50 text-blue-600 px-2.5 py-1 text-[9px] uppercase tracking-widest">Renewal</span>}
                    {stream.status === "UPGRADE" && <span className="inline-flex rounded-full bg-indigo-50 text-indigo-600 px-2.5 py-1 text-[9px] uppercase tracking-widest">Upgrade</span>}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-blue-600">
                    {stream.plan}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap">
                    {stream.source}
                  </td>
                  <td className="px-8 py-5 whitespace-nowrap text-right text-slate-900 text-[13px]">
                    {formatCurrency(stream.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="border-t border-slate-100 p-4 bg-slate-50/50 text-center">
          <button className="text-[11px] font-bold text-blue-600 hover:text-blue-700 transition">
            View All Historical Transactions
          </button>
        </div>
      </div>
    </div>
  );
}
