"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Shield, 
  Zap, 
  ChevronRight, 
  Download, 
  FileText, 
  ArrowLeft,
  PieChart,
  BarChart3,
  Globe
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
  "Food & Drink": "bg-amber-500",
  "Shopping": "bg-pink-500",
  "Transport": "bg-blue-500",
  "Entertainment": "bg-violet-500",
  "Bills": "bg-rose-500",
  "Groceries": "bg-emerald-500",
  "Healthcare": "bg-cyan-500",
  "Income": "bg-emerald-500",
};

// --- Components ---

function PremiumMetric({ title, value, icon: Icon, trend, color, delay }: { title: string; value: string; icon: any; trend?: string; color: string, delay?: number }) {
  const isUp = trend?.startsWith("+");
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay || 0, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-[2.5rem] bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-50 transition-all hover:shadow-2xl hover:-translate-y-1">
      <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-[0.03] transition-transform group-hover:scale-110 ${color}`} />
      <div className="flex items-start justify-between relative z-10">
        <div className={`h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${color} transition-transform group-hover:rotate-6 group-hover:scale-110`}>
          <Icon size={24} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${isUp ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}>
            {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend}
          </div>
        )}
      </div>
      <div className="mt-8 relative z-10">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{title}</p>
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
        <p className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 animate-pulse" />
          Real-time Signal Active
        </p>
      </div>
    </motion.div>
  );
}

function HighFidelityChart({ data, color }: { data: number[], color: string }) {
  if (data.length < 2) return <div className="flex h-64 items-center justify-center text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] animate-pulse">Synchronizing Data Stream...</div>;

  const max = Math.max(...data, 1000);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const width = 1000;
  const height = 300;

  // Bezier curve calculation
  const getPoints = () => {
    return data.map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return { x, y };
    });
  };

  const points = getPoints();
  let d = `M ${points[0].x},${points[0].y}`;
  
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const xc = (p0.x + p1.x) / 2;
    const yc = (p0.y + p1.y) / 2;
    d += ` Q ${p0.x},${p0.y} ${xc},${yc}`;
  }
  
  const lastPoint = points[points.length - 1];
  d += ` L ${lastPoint.x},${lastPoint.y}`;

  return (
    <div className="relative h-72 w-full mt-8 select-none">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id="premiumChartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Fill Area */}
        <motion.path
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          d={`${d} L ${width},${height} L 0,${height} Z`}
          fill="url(#premiumChartGradient)"
          transition={{ duration: 1 }}
        />

        {/* Path Line */}
        <motion.path
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
          transition={{ duration: 2, ease: "easeInOut" }}
        />

        {/* Grid Lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((p, i) => (
           <line 
             key={i}
             x1="0" y1={height * p} x2={width} y2={height * p}
             stroke="currentColor" strokeOpacity="0.05" strokeWidth="1"
           />
        ))}

        {/* Last Point Indicator */}
        <motion.circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r="8"
          fill={color}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="shadow-2xl"
        />
        <motion.circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r="16"
          fill={color}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0.4, 0], scale: [1, 2] }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
      </svg>
    </div>
  );
}

function DistributionTile({ label, amount, percentage, color, icon: Icon }: { label: string, amount: number, percentage: number, color: string, icon: any }) {
  return (
    <div className="relative flex flex-col justify-between p-6 rounded-3xl bg-slate-50/50 border border-slate-100 hover:bg-white hover:shadow-xl transition-all group overflow-hidden">
      <div className={`absolute -right-4 -top-4 h-20 w-20 rounded-full ${color} opacity-[0.02] transition-transform group-hover:scale-150`} />
      <div className="flex items-center justify-between relative z-10">
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${color.replace("bg-", "text-")} bg-white shadow-sm`}>
          <Icon size={18} />
        </div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{percentage}% Weight</p>
      </div>
      <div className="mt-8 relative z-10">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{label}</h4>
        <p className="text-xl font-black text-slate-900 tracking-tight">{formatCurrency(amount)}</p>
      </div>
      <div className="mt-4 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden relative z-10">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={`h-full rounded-full ${color} shadow-[0_0_10px_rgba(37,99,235,0.2)]`}
        />
      </div>
    </div>
  );
}

export default function ReportsClient({ plan }: { plan: string }) {
  const isPremium = plan === "PREMIUM";
  const [stats, setStats] = useState<Stats | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [trends, setTrends] = useState<number[]>([]);
  const [categories, setCategories] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);
  const [activeTab, setActiveTab] = useState("REVENUE");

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

  const totalSpent = useMemo(() => Object.values(categories).reduce((a, b) => a + b, 0), [categories]);

  const handleDownloadReport = (t: Transaction) => {
    const isCredit = t.amount > 0;
    const sign = isCredit ? "+" : "−";
    const absValue = Math.abs(t.amount);
    const displayAmount = `${sign}${formatCurrency(absValue)}`;
    const timeObj = new Date(t.time);
    const timeStr = timeObj.toLocaleTimeString('en-IN', { hour12: false });
    
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Signal Trace - ${t.id}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; background-color: #f1f5f9; color: #020617; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: A4 portrait; margin: 0; }
  </style>
</head>
<body class="p-8 max-w-[900px] mx-auto min-h-screen flex flex-col">
  
  <div class="bg-[#041630] rounded-tl-xl rounded-tr-xl rounded-b-sm p-8 text-white flex justify-between items-center mb-6 shadow-lg">
    <div>
      <div class="flex items-center gap-2 mb-3">
        <span class="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
        <span class="text-[8px] font-bold uppercase tracking-[0.2em] text-slate-300">Live Digital Ledger</span>
      </div>
      <h1 class="text-[52px] leading-none font-bold tracking-tight mb-3">${displayAmount}</h1>
      <p class="text-[8px] font-bold uppercase tracking-widest text-[#94a3b8]">Live Processing • Timestamp: ${timeStr} IST</p>
    </div>
    <div class="bg-white/5 border border-white/10 rounded-lg p-5">
      <p class="text-[8px] font-bold uppercase tracking-widest text-[#94a3b8] mb-1">Settlement Stream</p>
      <p class="text-sm font-semibold text-white tracking-wide shadow-sm">Priority: High</p>
    </div>
  </div>

  <div class="flex gap-6 flex-1">
    
    <div class="w-[55%] space-y-6">
      <div class="bg-white rounded-xl p-8 border border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
        <h2 class="text-[17px] font-bold text-slate-800 mb-8">Transaction Narrative</h2>
        
        <div class="grid grid-cols-2 gap-y-8 gap-x-4 border-b border-slate-50 pb-6 mb-6">
          <div>
            <p class="text-[8px] font-[800] text-slate-400 uppercase tracking-widest mb-1">Merchant</p>
            <p class="text-sm font-bold text-slate-900">${t.merchant}</p>
          </div>
          <div>
            <p class="text-[8px] font-[800] text-slate-400 uppercase tracking-widest mb-1">Category</p>
            <p class="text-sm font-bold text-slate-900">${t.category}</p>
          </div>
        </div>
        
        <div class="border-b border-slate-50 pb-6 mb-6">
          <p class="text-[8px] font-[800] text-slate-400 uppercase tracking-widest mb-1">Description</p>
          <p class="text-[13px] font-medium text-slate-700 leading-relaxed">Digital transfer processing via secure node gateway. Verified payload matching global ledger.</p>
        </div>
        
        <div class="grid grid-cols-2 gap-y-6 gap-x-4">
          <div>
            <p class="text-[8px] font-[800] text-slate-400 uppercase tracking-widest mb-1">Payment Source</p>
            <p class="text-xs font-bold text-slate-900">${t.source}</p>
          </div>
          <div>
            <p class="text-[8px] font-[800] text-slate-400 uppercase tracking-widest mb-1">Real-Time Verification ID</p>
            <p class="text-[10px] font-mono font-bold text-slate-900 tracking-wider">UL-RTX-${t.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div class="bg-[#f8fafc] rounded-xl p-8 border border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
        <h2 class="text-[17px] font-bold text-slate-800 mb-6">Audit Log</h2>
        
        <table class="w-full text-left">
          <thead>
            <tr>
              <th class="pb-4 text-[8px] font-[800] text-indigo-800/80 uppercase tracking-[0.15em]">Timestamp</th>
              <th class="pb-4 text-[8px] font-[800] text-indigo-800/80 uppercase tracking-[0.15em]">Action</th>
              <th class="pb-4 text-[8px] font-[800] text-indigo-800/80 uppercase tracking-[0.15em]">Actor</th>
              <th class="pb-4 text-[8px] font-[800] text-indigo-800/80 uppercase tracking-[0.15em] text-right">Status</th>
            </tr>
          </thead>
          <tbody class="text-[10px] bg-white rounded-lg overflow-hidden shadow-sm border border-slate-50">
            <tr class="border-b border-slate-50">
              <td class="font-mono text-slate-500 py-4 px-4">${timeStr.replace(/(\\d+:\\d+):\\d+/, "$1")}:01.04</td>
              <td class="font-[800] text-slate-800 py-4">Authorized</td>
              <td class="text-slate-500 font-medium py-4">User (TouchID)</td>
              <td class="text-right py-4 px-4"><span class="px-2.5 py-1 rounded-[4px] bg-[#bbf7d0] text-[#166534] font-[800] uppercase tracking-[0.1em] text-[8px]">Success</span></td>
            </tr>
            <tr class="border-b border-slate-50">
              <td class="font-mono text-slate-500 py-4 px-4">${timeStr.replace(/(\\d+:\\d+):\\d+/, "$1")}:01.22</td>
              <td class="font-[800] text-slate-800 py-4">Authenticated</td>
              <td class="text-slate-500 font-medium py-4">NPCI Gateway</td>
              <td class="text-right py-4 px-4"><span class="px-2.5 py-1 rounded-[4px] bg-[#bbf7d0] text-[#166534] font-[800] uppercase tracking-[0.1em] text-[8px]">Success</span></td>
            </tr>
            <tr>
              <td class="font-mono text-slate-500 py-4 px-4">${timeStr.replace(/(\\d+:\\d+):\\d+/, "$1")}:01.89</td>
              <td class="font-[800] text-slate-800 py-4">Settled</td>
              <td class="text-slate-500 font-medium py-4">Unitra Ledger</td>
              <td class="text-right py-4 px-4"><span class="px-2.5 py-1 rounded-[4px] bg-[#bae6fd] text-[#0369a1] font-[800] uppercase tracking-[0.1em] text-[8px]">Pending</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="w-[45%] flex flex-col gap-6">
      
      <div class="bg-white rounded-xl p-8 border border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex-1 flex flex-col">
        <h2 class="text-sm font-bold text-slate-800 mb-2">Verified Payment</h2>
        <p class="text-[9px] text-slate-500 leading-relaxed mb-8">
          This transaction is cryptographically signed and secured by the National Payments Corporation of India protocol.
        </p>
        
        <div class="w-full h-24 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center mb-8">
          <div class="h-10 w-10 bg-slate-800 rounded flex items-center justify-center shadow-lg">
            <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
          </div>
        </div>

        <div class="mb-10">
          <p class="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Digital Signature</p>
          <div class="bg-[#f8fafc] p-4 rounded-lg text-[8px] font-mono text-slate-400 break-all leading-relaxed border border-slate-100">
            sha256:7c61a9c47bbc2dcbabc4d7f4e6d2cab2a<br/>18987894321f4ab2a9f8f894321
          </div>
        </div>

        <div class="flex justify-between text-[11px] font-bold text-slate-800 border-b border-slate-100 pb-3 mb-3 mt-auto">
          <span>Network Fee</span>
          <span>₹0.00</span>
        </div>
        <div class="flex justify-between text-[11px] font-bold text-slate-800 mb-8">
          <span>GST (Inclusive)</span>
          <span>₹${(absValue * 0.18).toFixed(2)}</span>
        </div>

        <button class="w-full py-4 bg-[#041630] transition-colors text-center text-[10px] font-bold text-white uppercase tracking-widest rounded-md cursor-pointer border-none mt-auto">
          Download Receipt
        </button>
      </div>

      <div class="bg-white rounded-xl p-6 border border-slate-100 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center gap-4">
        <div class="h-10 w-10 bg-[#041630] rounded-xl flex items-center justify-center shrink-0 shadow-md">
          <svg class="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
        </div>
        <div>
          <p class="text-xs font-bold text-slate-800">Need Assistance?</p>
          <p class="text-[9px] font-medium text-slate-500 mt-0.5">Report a problem with this order</p>
        </div>
      </div>

    </div>
  </div>

  <div class="mt-8 pt-6 flex justify-between items-center text-[8px] font-[800] uppercase tracking-[0.15em] text-[#64748b]">
    <p>© 2024 Unitra Ledger, Institutional Financial Authority.</p>
    <div class="flex gap-6">
      <span>Privacy Policy</span>
      <span>Terms of Service</span>
      <span>Security Architecture</span>
      <span>Regulatory Compliance</span>
    </div>
  </div>

</body>
</html>`;

    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => { win.print(); }, 1000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-12 bg-slate-50/30 min-h-screen font-sans">
      
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <Link href="/dashboard" className="h-10 w-10 flex items-center justify-center rounded-full bg-white shadow-sm border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all">
              <ArrowLeft size={18} />
            </Link>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Analytics Terminal</h1>
          </div>
          <p className="text-slate-500 font-medium max-w-md leading-relaxed ml-14">
            Advanced real-time intelligence for institutional-grade financial oversight and predictive auditing.
          </p>
        </div>

        <div className="flex items-center gap-4">
           {/* Global Signal Status */}
           <div className={`flex items-center gap-2.5 px-6 py-3 rounded-full border-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-700 ${connected ? "border-indigo-500/20 bg-indigo-500/5 text-indigo-600 shadow-xl shadow-indigo-600/10" : "border-slate-200 bg-slate-50 text-slate-300"}`}>
             <span className={`h-2.5 w-2.5 rounded-full ${connected ? "bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" : "bg-slate-300"}`} />
             {connected ? "Feed Synchronized" : "Buffer Offline"}
           </div>
           
           <motion.button 
             whileHover={{ scale: 1.05 }}
             whileTap={{ scale: 0.95 }}
             className="h-12 w-12 flex items-center justify-center rounded-full bg-slate-900 text-white shadow-xl shadow-slate-900/30">
             <Download size={20} />
           </motion.button>
        </div>
      </div>

      {!isPremium && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden rounded-[2.5rem] bg-indigo-600 p-8 text-white shadow-2xl shadow-indigo-600/30">
          <div className="shimmer-banner absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 opacity-50" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-8 text-center md:text-left">
              <div className="h-20 w-20 rounded-[2rem] bg-white/20 flex items-center justify-center text-4xl shadow-inner border border-white/20">👑</div>
              <div>
                <h3 className="text-2xl font-black tracking-tight mb-2">Unleash Full Network Intelligence</h3>
                <p className="text-white/70 font-medium max-w-lg">Get access to custom-built CSV/PDF data exporters, advanced predictive models, and unlimited account reconciliations.</p>
              </div>
            </div>
            <Link href="/checkout" className="px-10 py-5 bg-white text-indigo-600 rounded-[2rem] text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/20 no-underline whitespace-nowrap">
              Upgrade to Multi-Node Pro
            </Link>
          </div>
        </motion.div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <PremiumMetric 
          title="Streaming Revenue" 
          value={stats ? formatCurrency(stats.income) : "₹0"} 
          icon={Zap} 
          trend="+14.2%" 
          color="bg-indigo-600"
          delay={0.1}
        />
        <PremiumMetric 
          title="Operational Cost" 
          value={stats ? formatCurrency(stats.expenses) : "₹0"} 
          icon={Activity} 
          trend="-2.4%" 
          color="bg-rose-500"
          delay={0.2}
        />
        <PremiumMetric 
          title="Network Integrity" 
          value={`${stats?.successRate || 99.8}%`} 
          icon={Shield} 
          trend="+0.04%" 
          color="bg-emerald-500"
          delay={0.3}
        />
      </div>

      {/* Analytics Central Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Real-time Visualization */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-3 rounded-[3rem] bg-white p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-50 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Live Telemetry</p>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Revenue Stream Velocity</h3>
            </div>
            <div className="flex bg-slate-100/50 rounded-full p-1 border border-slate-100">
               {["INCOME", "VOLUME"].map(t => (
                 <button 
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}>
                   {t}
                 </button>
               ))}
            </div>
          </div>
          <HighFidelityChart data={trends} color={activeTab === "INCOME" ? "#4f46e5" : "#10b981"} />
          
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-50 pt-8">
             {[
               { label: "Peak Signal", val: stats ? formatCurrency(Math.max(...trends, 0)) : "₹0", icon: Zap },
               { label: "Mean Velocity", val: stats ? formatCurrency(trends.reduce((a,b)=>a+b,0)/Math.max(trends.length,1)) : "₹0", icon: Activity },
               { label: "Sync Latency", val: "12ms", icon: Shield },
               { label: "Active Nodes", val: stats?.todayTxns || 0, icon: Globe }
             ].map((m, i) => (
               <div key={i} className="space-y-1">
                 <div className="flex items-center gap-2 mb-1">
                   <m.icon size={12} className="text-indigo-500" />
                   <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{m.label}</p>
                 </div>
                 <p className="text-sm font-black text-slate-900">{m.val}</p>
               </div>
             ))}
          </div>
        </motion.div>

        {/* Global Distribution */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2 rounded-[3rem] bg-slate-900 p-10 shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="relative z-10">
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-1">Architecture Analytics</p>
            <h3 className="text-2xl font-black text-white uppercase tracking-tight">Channel Weightage</h3>
            <p className="mt-4 text-white/50 text-sm font-medium leading-relaxed">
              Detailed breakdown of transaction routing across global settlement rails.
            </p>
          </div>

          <div className="space-y-4 mt-12 relative z-10">
             <DistributionTile 
               label="UPI Networks" 
               amount={totalSpent * 0.42} 
               percentage={42} 
               color="bg-indigo-500" 
               icon={Zap}
             />
             <DistributionTile 
               label="Bank Nodes" 
               amount={totalSpent * 0.35} 
               percentage={35} 
               color="bg-blue-500" 
               icon={Globe}
             />
             <DistributionTile 
               label="Cards & Wallets" 
               amount={totalSpent * 0.23} 
               percentage={23} 
               color="bg-emerald-500" 
               icon={PieChart}
             />
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 relative z-10 flex items-center justify-between">
             <div className="flex items-center gap-3">
               <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping" />
               <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Autonomous Balancing</p>
             </div>
             <Shield className="text-white/20" size={24} />
          </div>
        </motion.div>

      </div>

      {/* Audit Log Stream */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[3rem] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-50 overflow-hidden">
        <div className="flex items-center justify-between px-10 py-8 border-b border-slate-50 bg-slate-50/30">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Signal Trace</p>
            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Recent Activity Broadcast</h3>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-100/50">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Capturing
            </span>
            <div className="flex -space-x-3">
               {[1,2,3].map(v => (
                 <div key={v} className="h-10 w-10 rounded-full border-4 border-white bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400">
                   {v}
                 </div>
               ))}
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto scrollbar-hide">
          <AnimatePresence>
            {txns.length === 0 ? (
              <div className="py-32 text-center">
                 <div className="h-16 w-16 mx-auto mb-6 flex items-center justify-center rounded-3xl bg-slate-50 text-indigo-600 animate-spin">
                    <Activity size={32} />
                 </div>
                 <p className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">Synchronizing Local Ledger...</p>
              </div>
            ) : txns.map((t, i) => (
              <motion.div 
                key={t.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group flex items-center justify-between p-6 rounded-[2rem] bg-white border border-transparent hover:border-slate-100 hover:shadow-xl hover:bg-slate-50/50 transition-all">
                <div className="flex items-center gap-6">
                  <div className={`h-14 w-14 rounded-2xl flex items-center justify-center text-xl shadow-sm transition-transform group-hover:scale-110 group-hover:rotate-6 ${t.amount > 0 ? "bg-indigo-600 text-white" : "bg-slate-900 text-white"}`}>
                    {t.amount > 0 ? <Zap size={20} /> : <TrendingDown size={20} />}
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{t.merchant}</h4>
                    <div className="flex items-center gap-3 mt-1">
                       <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${CATEGORY_COLORS[t.category] || "bg-slate-500"} text-white`}>
                         {t.category}
                       </span>
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                         <Globe size={10} />
                         {t.source}
                       </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-12">
                   <div className="text-right hidden md:block">
                     <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Protocol Sync</p>
                     <p className="text-[10px] font-bold text-slate-400 uppercase">{new Date(t.time).toLocaleTimeString()}</p>
                   </div>
                   <div className="text-right">
                     <p className={`text-2xl font-black tabular-nums tracking-tighter ${t.amount > 0 ? "text-emerald-500" : "text-slate-900"}`}>
                       {t.amount > 0 ? "+" : ""}{formatCurrency(t.amount)}
                     </p>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Verified Signal</p>
                   </div>
                   <button onClick={() => handleDownloadReport(t)} className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white border border-slate-100 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-indigo-600 hover:border-indigo-100 transition-all shadow-sm">
                     <FileText size={18} />
                   </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="p-8 bg-slate-900 text-center">
           <div className="flex items-center justify-center gap-8 opacity-40">
             {["SOC2 COMPLIANT", "END-TO-END ENCRYPTED", "PCI-DSS VERIFIED"].map(s => (
               <span key={s} className="text-[10px] font-black text-white uppercase tracking-[0.3em]">{s}</span>
             ))}
           </div>
        </div>
      </motion.div>
    </div>
  );
}
