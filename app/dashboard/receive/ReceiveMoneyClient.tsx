"use client";

import { useState, useEffect, useMemo } from "react";
import { useNotifications } from "@/components/NotificationProvider";
import { getReceiveTransactions } from "@/app/actions/transaction";
import Reveal from "@/components/Reveal";
import { 
  QrCode, 
  Copy, 
  Check, 
  Banknote, 
  Smartphone, 
  ChevronRight, 
  Clock, 
  ArrowDownLeft,
  ShieldCheck,
  Zap,
  Globe,
  Search,
  Filter,
  Download,
  Eye,
  TrendingUp,
  Activity,
  ArrowUpRight,
  Calendar
} from "lucide-react";

type Transaction = {
  id: string;
  amount: number;
  recipient: string; // Used as sender name for RECEIVE
  method: string;
  gateway?: string | null;
  status: string;
  createdAt: Date;
};

// ─── Constants ────────────────────────────────────────────────────────────

const SOURCE_ICONS: Record<string, any> = {
  UPI: Smartphone,
  BANK: Banknote,
  PHONEPE: Smartphone,
  GPAY: Smartphone,
  DEFAULT: Globe
};

const SOURCE_COLORS: Record<string, string> = {
  UPI: "text-purple-600 bg-purple-50 border-purple-100",
  BANK: "text-blue-600 bg-blue-50 border-blue-100",
  PHONEPE: "text-indigo-600 bg-indigo-50 border-indigo-100",
  GPAY: "text-emerald-600 bg-emerald-50 border-emerald-100",
  DEFAULT: "text-slate-600 bg-slate-50 border-slate-100"
};

// ─── Helpers ──────────────────────────────────────────────────────────────

function inr(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function Sparkline({ data, color = "stroke-blue-500" }: { data: number[], color?: string }) {
  if (data.length < 2) return <div className="h-8 w-24 bg-slate-50 rounded animate-pulse" />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 100, h = 30;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-24 overflow-visible">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={color} />
    </svg>
  );
}

// ─── Components ───────────────────────────────────────────────────────────

function AnalyticsCard({ label, value, change, history, icon: Icon, color }: any) {
  return (
    <div className="glass rounded-[2.5rem] p-6 transition-all hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98] group relative overflow-hidden">
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-current opacity-5 blur-3xl transition-all group-hover:opacity-10`} />
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 group-hover:text-blue-600 transition-colors">{label}</p>
          <h3 className={`text-2xl font-black tabular-nums tracking-tight ${color}`}>{value}</h3>
          <div className="flex items-center gap-1.5 mt-2">
            <span className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg text-[9px] font-black ${parseFloat(change) >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
              {parseFloat(change) >= 0 ? "↑" : "↓"} {Math.abs(parseFloat(change))}%
            </span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">vs last month</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className={`h-10 w-10 rounded-2xl flex items-center justify-center bg-slate-50 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm`}>
            <Icon size={20} />
          </div>
          <Sparkline data={history} color={parseFloat(change) >= 0 ? "stroke-emerald-500" : "stroke-rose-500"} />
        </div>
      </div>
    </div>
  );
}

export default function ReceiveMoneyClient({ user }: { user: any }) {
  const { addNotification } = useNotifications();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [filterDay, setFilterDay] = useState("all");
  const [filterMonth, setFilterMonth] = useState("all");
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());

  const upiId = `${user.email.split("@")[0]}@paytrack`;
  const bankAcc = "9988 7766 5544";
  const ifsc = "TRCK0001234";

  const fetchTransactions = async () => {
    const res = await getReceiveTransactions(user.id);
    if (res.success && res.transactions) {
      setTransactions((res.transactions as any).map((t: any) => ({ ...t, createdAt: new Date(t.createdAt) })));
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchTransactions();
    const interval = setInterval(fetchTransactions, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const date = tx.createdAt;
      const matchesSearch = tx.recipient.toLowerCase().includes(search.toLowerCase()) || tx.id.toLowerCase().includes(search.toLowerCase());
      const matchesDay = filterDay === "all" || date.getDate().toString() === filterDay;
      const matchesMonth = filterMonth === "all" || (date.getMonth() + 1).toString() === filterMonth;
      const matchesYear = filterYear === "all" || date.getFullYear().toString() === filterYear;
      return matchesSearch && matchesDay && matchesMonth && matchesYear;
    });
  }, [transactions, search, filterDay, filterMonth, filterYear]);

  const stats = useMemo(() => {
    const total = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const thisMonth = transactions.filter(tx => tx.createdAt.getMonth() === new Date().getMonth()).reduce((sum, tx) => sum + tx.amount, 0);
    const lastMonth = transactions.filter(tx => tx.createdAt.getMonth() === (new Date().getMonth() - 1 + 12) % 12).reduce((sum, tx) => sum + tx.amount, 0);
    const change = lastMonth === 0 ? 0 : ((thisMonth - lastMonth) / lastMonth) * 100;

    // Dummy history for charts
    const history = transactions.slice(0, 7).map(tx => tx.amount).reverse();
    if (history.length < 2) history.push(1000, 2000, 1500, 3000, 2500, 4000);

    return { total, thisMonth, change: change.toFixed(1), history };
  }, [transactions]);

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filteredTransactions.forEach((tx) => {
      const dateKey = tx.createdAt.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(tx);
    });
    return Object.entries(groups).sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());
  }, [filteredTransactions]);

  const handleDownload = () => {
    const csvContent = "data:text/csv;charset=utf-8,ID,Amount,Source,Sender,Date,Status\n" + 
      filteredTransactions.map(tx => `${tx.id},${tx.amount},${tx.method},${tx.recipient},${tx.createdAt.toISOString()},${tx.status}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `transaction_report_${filterYear}_${filterMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    addNotification("Report Downloaded", "The transaction report has been generated successfully.", "success");
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* Top Header Section */}
      <Reveal from="top">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-tight">Revenue Stream</h1>
            <p className="mt-1 text-slate-500 text-sm font-bold uppercase tracking-wider opacity-60 italic">Personal Payment Gateway Terminal</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
               {[1,2,3,4].map(i => <div key={i} className="h-10 w-10 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400 grayscale">U{i}</div>)}
               <div className="h-10 w-10 rounded-full border-4 border-white bg-blue-600 flex items-center justify-center text-white text-[8px] font-black shadow-lg">+12</div>
            </div>
            <div className={`inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-500/20 bg-emerald-500/5 px-4 py-2 text-[10px] font-black uppercase tracking-[0.15em] text-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.1)]`}>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Broadcasting Active
            </div>
          </div>
        </div>
      </Reveal>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnalyticsCard label="Total Liquidity" value={inr(stats.total)} change="+14.2" history={[40, 55, 45, 60, 50, 75, 70]} icon={TrendingUp} color="text-slate-900" />
        <AnalyticsCard label="Revenue Inflow" value={inr(stats.thisMonth)} change={stats.change} history={stats.history} icon={ArrowUpRight} color="text-emerald-600" />
        <AnalyticsCard label="Ledger Health" value="98.2%" change="+2.4" history={[95, 96, 94, 97, 98, 97, 98.2]} icon={Activity} color="text-blue-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Panel: QR & Channels */}
        <div className="lg:col-span-4 space-y-6">
           <Reveal from="left">
              <div className="relative overflow-hidden rounded-[3rem] bg-slate-900 p-8 shadow-2xl group border-4 border-white">
                <div className="absolute top-0 right-0 p-6 opacity-20"><Zap size={40} className="text-white" /></div>
                <div className="mx-auto w-48 h-48 bg-white p-3 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex items-center justify-center">
                  <QrCode size={140} className="text-slate-900" strokeWidth={1.5} />
                  <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="mt-8 text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[9px] font-black text-white uppercase tracking-widest border border-white/10">
                    <ShieldCheck size={10} /> Secure Gateway UT-99
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-1.5">Universal UPI ID</p>
                    <div className="flex items-center justify-center gap-3 bg-white/5 rounded-2xl px-5 py-4 border border-white/5 transition-colors hover:bg-white/10">
                       <span className="text-sm font-bold text-white tracking-tight">{upiId}</span>
                       <button onClick={() => { navigator.clipboard.writeText(upiId); setCopied("UPI"); setTimeout(()=>setCopied(null), 2000); }} className="text-white/40 hover:text-emerald-400 transition-colors">
                         {copied === "UPI" ? <Check size={16} /> : <Copy size={16} />}
                       </button>
                    </div>
                  </div>
                </div>
              </div>
           </Reveal>

           <Reveal from="left" delayMs={100}>
              <div className="rounded-[2.5rem] bg-white p-6 shadow-xl border border-slate-100 space-y-4">
                 <p className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Settlement Nodes</p>
                 <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-3xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-all group">
                       <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg"><Banknote size={20} /></div>
                          <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tight">Main Ledger</p>
                            <p className="text-xs font-black text-slate-800 tracking-widest">{bankAcc}</p>
                          </div>
                       </div>
                       <button onClick={() => { navigator.clipboard.writeText(bankAcc); setCopied("ACC"); setTimeout(()=>setCopied(null), 2000); }} className="h-8 w-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all">
                         {copied === "ACC" ? <Check size={14} /> : <Copy size={14} />}
                       </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-3xl bg-slate-50 border border-slate-100 hover:border-emerald-200 transition-all group">
                       <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg"><Globe size={20} /></div>
                          <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tight">IFSC Terminal</p>
                            <p className="text-xs font-black text-slate-800 tracking-widest">{ifsc}</p>
                          </div>
                       </div>
                       <button onClick={() => { navigator.clipboard.writeText(ifsc); setCopied("IFSC"); setTimeout(()=>setCopied(null), 2000); }} className="h-8 w-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all">
                         {copied === "IFSC" ? <Check size={14} /> : <Copy size={14} />}
                       </button>
                    </div>
                 </div>
              </div>
           </Reveal>

           {/* Performance Graph Placeholder */}
           <Reveal from="left" delayMs={200}>
              <div className="rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-indigo-700 p-8 shadow-2xl text-white relative overflow-hidden group">
                <div className="absolute bottom-0 right-0 p-6 opacity-10 group-hover:scale-125 transition-transform"><Activity size={100} /></div>
                <h4 className="text-sm font-black uppercase tracking-widest mb-4">Cash Flow Projection</h4>
                <div className="flex items-end justify-between h-24 gap-2 mb-4">
                   {[60, 40, 80, 50, 90, 70, 100].map((h, i) => (
                     <div key={i} className="flex-1 rounded-t-lg bg-white/20 transition-all hover:bg-white/40 group-hover:bg-white/30" style={{ height: `${h}%` }} />
                   ))}
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                   <p className="text-[9px] font-black text-white/50 uppercase tracking-widest">Optimized Forecast</p>
                   <span className="text-xs font-black text-emerald-300">+22.4%</span>
                </div>
              </div>
           </Reveal>
        </div>

        {/* Right Panel: transactions & Filtering */}
        <div className="lg:col-span-8 space-y-6">
           
           {/* Filter Section */}
           <Reveal from="right">
              <div className="rounded-[2.5rem] bg-white p-6 shadow-xl border border-slate-100 flex flex-col md:flex-row items-center gap-4">
                 <div className="relative flex-1 group w-full">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search signals by sender or ID..." 
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="h-14 w-full pl-14 pr-6 rounded-2xl bg-slate-50 border border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900 outline-none shadow-inner"
                    />
                 </div>
                 <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                    <div className="relative group shrink-0">
                       <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                       <select value={filterYear} onChange={(e)=>setFilterYear(e.target.value)} className="h-14 pl-10 pr-6 rounded-2xl bg-slate-50 border border-transparent font-bold text-slate-900 outline-none appearance-none hover:bg-slate-100 transition-colors uppercase text-[10px] tracking-widest min-w-[100px]">
                          {["2023", "2024", "2025", "2026"].map(y => <option key={y} value={y}>{y}</option>)}
                       </select>
                    </div>
                    <select value={filterMonth} onChange={(e)=>setFilterMonth(e.target.value)} className="h-14 px-6 rounded-2xl bg-slate-50 border border-transparent font-bold text-slate-900 outline-none appearance-none hover:bg-slate-100 transition-colors uppercase text-[10px] tracking-widest min-w-[100px] shrink-0">
                       <option value="all">MONTH</option>
                       {Array.from({length:12}).map((_, i) => <option key={i+1} value={i+1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>)}
                    </select>
                    <select value={filterDay} onChange={(e)=>setFilterDay(e.target.value)} className="h-14 px-6 rounded-2xl bg-slate-50 border border-transparent font-bold text-slate-900 outline-none appearance-none hover:bg-slate-100 transition-colors uppercase text-[10px] tracking-widest min-w-[80px] shrink-0">
                       <option value="all">DAY</option>
                       {Array.from({length:31}).map((_, i) => <option key={i+1} value={i+1}>{i+1}</option>)}
                    </select>
                    <button onClick={handleDownload} className="h-14 px-6 rounded-2xl bg-slate-900 text-white font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:opacity-90 transition-opacity flex items-center gap-2 shrink-0">
                       <Download size={14} /> Export
                    </button>
                 </div>
              </div>
           </Reveal>

           {/* Streaming Feed */}
           <div className="space-y-6">
              <Reveal from="right" delayMs={100}>
                 <div className="flex items-center justify-between px-4">
                    <h2 className="text-xl font-black tracking-tight text-slate-900 uppercase tracking-[0.1em] flex items-center gap-3">
                       Streaming Feed
                       <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                    </h2>
                    <div className="flex items-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                       <Filter size={12} /> {filteredTransactions.length} results found
                    </div>
                 </div>
              </Reveal>

              <div className="space-y-8">
                 {isLoading ? (
                    <div className="py-32 text-center bg-white rounded-[3rem] border border-slate-100 shadow-xl">
                      <div className="mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4 border-slate-100 border-t-blue-600 shadow-xl" />
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">Establishing Node Sync...</p>
                    </div>
                 ) : filteredTransactions.length === 0 ? (
                    <div className="py-40 text-center bg-white rounded-[3.5rem] border border-slate-100 shadow-xl relative overflow-hidden group">
                       <div className="absolute inset-0 bg-slate-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                       <p className="text-sm font-black text-slate-400 uppercase tracking-[0.4em] relative z-10">Waiting for signals...</p>
                       <p className="mt-2 text-[9px] font-bold text-slate-300 uppercase tracking-widest relative z-10">All systems operational</p>
                    </div>
                 ) : (
                    groupedTransactions.map(([date, txs], groupIdx) => (
                       <div key={date} className="space-y-4">
                          <div className="flex items-center gap-4 px-2">
                             <div className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black text-slate-500 uppercase tracking-widest">{date}</div>
                             <div className="h-px flex-1 bg-slate-100" />
                          </div>
                          <div className="space-y-3">
                             {txs.map((tx, idx) => {
                                const source = getSourceType(tx.method);
                                const Icon = SOURCE_ICONS[source] || SOURCE_ICONS.DEFAULT;
                                const colors = SOURCE_COLORS[source] || SOURCE_COLORS.DEFAULT;
                                return (
                                   <Reveal key={tx.id} from="right" delayMs={idx * 50} className="group">
                                      <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-lg hover:shadow-2xl transition-all flex items-center justify-between">
                                         <div className="flex items-center gap-5">
                                            <div className={`h-14 w-14 rounded-2xl border flex items-center justify-center relative transition-transform group-hover:scale-110 ${colors}`}>
                                               <Icon size={24} />
                                               <div className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full border shadow-sm">
                                                  <ArrowDownLeft size={10} className="text-emerald-500" />
                                               </div>
                                            </div>
                                            <div>
                                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{tx.method} Broadcast</p>
                                               <h4 className="text-base font-black text-slate-900 tracking-tight">{tx.recipient}</h4>
                                               <div className="flex items-center gap-3 mt-1">
                                                  <span className="flex items-center gap-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                                                     <Clock size={10} /> {tx.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                  </span>
                                                  <span className="h-1 w-1 rounded-full bg-slate-200" />
                                                  <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Settled</span>
                                               </div>
                                            </div>
                                         </div>
                                         <div className="text-right flex items-center gap-6">
                                            <div>
                                               <p className="text-xl font-black text-emerald-600 tracking-tight">+₹{tx.amount.toLocaleString()}</p>
                                               <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-1">Ref: UT-{tx.id.slice(-6)}</p>
                                            </div>
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                               <button 
                                                 onClick={() => { setSelectedTx(tx); setIsViewOpen(true); }}
                                                 className="h-10 w-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                               >
                                                  <Eye size={16} />
                                               </button>
                                               <button className="h-10 w-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                                                  <Download size={16} />
                                               </button>
                                            </div>
                                         </div>
                                      </div>
                                   </Reveal>
                                );
                             })}
                          </div>
                       </div>
                    ))
                 )}
              </div>
           </div>

           {/* Live System Log */}
           <Reveal from="bottom" delayMs={400}>
              <div className="rounded-[3rem] bg-slate-900 p-8 shadow-2xl relative overflow-hidden group border-b-4 border-blue-600">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-transparent pointer-events-none" />
                <div className="flex items-center justify-between mb-8 relative z-10">
                   <div className="flex items-center gap-3">
                      <div className="h-3 w-3 rounded-full bg-blue-500 animate-pulse shadow-[0_0_15px_rgba(59,130,246,1)]" />
                      <span className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Live Gateway Logs</span>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest italic">Node: 12.0.4.1</span>
                      <ChevronRight size={14} className="text-white/20" />
                   </div>
                </div>
                <div className="space-y-3 font-mono text-[10px] leading-relaxed relative z-10">
                   <p className="text-emerald-500">[SYSTEM] Initialization Protocol 4.2 active. Cluster sync @ 99.9%</p>
                   <p className="text-white/40">[INFO] Monitoring RPC pools for encrypted transaction packets...</p>
                   {filteredTransactions.slice(0, 3).map(tx => (
                     <p key={tx.id} className="text-blue-400 italic">
                        [SIGNAL] {tx.method} detected: +₹{tx.amount} from {tx.recipient.split(' ')[0]}... Verified.
                     </p>
                   ))}
                   <p className="text-white animate-pulse">_</p>
                </div>
              </div>
           </Reveal>

        </div>
      </div>

      {/* View Transaction Modal */}
      {isViewOpen && selectedTx && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md animate-in fade-in duration-300">
           <Reveal from="top" className="w-full max-w-md">
              <div className="overflow-hidden rounded-[3rem] bg-white shadow-2xl scale-in-center">
                 <div className="bg-slate-900 p-10 text-center text-white relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-transparent pointer-events-none" />
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 text-4xl backdrop-blur-sm border border-white/20 shadow-2xl">
                       {selectedTx.method[0]}
                    </div>
                    <h3 className="text-2xl font-black">{selectedTx.recipient}</h3>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-400 mt-2">Verified Revenue Signal</p>
                 </div>
                 <div className="p-10 space-y-8">
                    <div className="flex flex-col items-center">
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Net Settlement</p>
                       <h4 className="text-5xl font-black text-emerald-600 tracking-tight">
                         +₹{selectedTx.amount.toLocaleString()}
                       </h4>
                    </div>
                    <div className="space-y-4 rounded-3xl bg-slate-50 p-6 border border-slate-100">
                       <div className="flex justify-between text-[11px] font-bold uppercase text-slate-400 border-b border-slate-200/50 pb-3"><span>Broadcast Date</span><span className="text-slate-900">{selectedTx.createdAt.toLocaleString()}</span></div>
                       <div className="flex justify-between text-[11px] font-bold uppercase text-slate-400 border-b border-slate-200/50 pb-3"><span>Channel</span><span className="text-slate-900">{selectedTx.method}</span></div>
                       <div className="flex justify-between text-[11px] font-bold uppercase text-slate-400 border-b border-slate-200/50 pb-3"><span>Protocol ID</span><span className="text-slate-900">UT-{selectedTx.id.slice(-8).toUpperCase()}</span></div>
                       <div className="flex justify-between text-[11px] font-bold uppercase text-slate-400"><span>Status</span><span className="text-emerald-600 font-black">COMPLETED</span></div>
                    </div>
                    <div className="flex gap-4">
                       <button onClick={() => setIsViewOpen(false)} className="flex-1 h-14 rounded-2xl bg-slate-100 font-black text-[10px] uppercase tracking-widest text-slate-600 hover:bg-slate-200 transition-all">Close</button>
                       <button className="flex-1 h-14 rounded-2xl bg-blue-600 font-black text-[10px] uppercase tracking-widest text-white shadow-xl shadow-blue-500/20 hover:bg-blue-500 transition-all flex items-center justify-center gap-2">
                          <Download size={14} /> Receipt
                       </button>
                    </div>
                 </div>
              </div>
           </Reveal>
        </div>
      )}

    </div>
  );
}
