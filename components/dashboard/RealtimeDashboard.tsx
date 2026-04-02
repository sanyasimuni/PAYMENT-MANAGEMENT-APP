"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useNotifications } from "@/components/NotificationProvider";
import { Send, Download, ReceiptText, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

// ─── Types ────────────────────────────────────────────────────────────────────

type LiveTxn = {
  id: string;
  merchant: string;
  category: string;
  source: string;
  amount: number;
  status: string;
  time: string;
};

type LiveStats = {
  balance: number;
  income: number;
  expenses: number;
  pending: number;
  successRate: number;
  todayTxns: number;
  revenueTrends?: number[];
};

type LiveAlert = {
  id: string;
  message: string;
  type: "warning" | "info" | "success";
  time: string;
};

// ─── Source colors ─────────────────────────────────────────────────────────
const SOURCE_COLORS: Record<string, string> = {
  "PhonePe":     "bg-purple-500/10 text-purple-600 border-purple-200/50",
  "Google Pay":  "bg-blue-500/10 text-blue-600 border-blue-200/50",
  "Paytm":       "bg-sky-500/10 text-sky-600 border-sky-200/50",
  "BHIM UPI":    "bg-orange-500/10 text-orange-600 border-orange-200/50",
  "HDFC Bank":   "bg-red-500/10 text-red-600 border-red-200/50",
  "ICICI Bank":  "bg-orange-500/10 text-orange-700 border-orange-200/50",
  "Razorpay":    "bg-indigo-500/10 text-indigo-600 border-indigo-200/50",
  "NEFT":        "bg-slate-500/10 text-slate-600 border-slate-200/50",
  "IMPS":        "bg-teal-500/10 text-teal-600 border-teal-200/50",
  "Amazon Pay":  "bg-amber-500/10 text-amber-600 border-amber-200/50",
  "Debit Card":  "bg-emerald-500/10 text-emerald-600 border-emerald-200/50",
  "Credit Card": "bg-violet-500/10 text-violet-600 border-violet-200/50",
};

function sourceColor(s: string) { return SOURCE_COLORS[s] ?? "bg-slate-100 text-slate-600 border-slate-200"; }

// ─── Format helpers ────────────────────────────────────────────────────────
function inr(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.abs(n));
}
function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}
function getInitials(s: string) {
  const parts = s.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ─── Live Clock ────────────────────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="font-mono text-xs tabular-nums text-slate-400 font-bold uppercase tracking-widest">{time}</span>;
}

// ─── Animated number ──────────────────────────────────────────────────────
function AnimatedNumber({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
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

  return <>{prefix}{new Intl.NumberFormat("en-IN").format(display)}{suffix}</>;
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

// ─── Export logic ─────────────────────────────────────────────────────────

function exportCsv(txns: LiveTxn[]) {
  const header = "Transaction ID,Date,Merchant,Category,Source,Amount,Status\n";
  const rows = txns.map(t => `${t.id},${new Date(t.time).toLocaleString()},"${t.merchant}",${t.category},${t.source},${t.amount},SUCCESS`).join("\n");
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ledger_export_${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function generatePdfReceipt(txn: LiveTxn) {
  const isCredit = txn.amount > 0;
  const sign = isCredit ? "+" : "−";
  const absValue = Math.abs(txn.amount);
  const displayAmount = `${sign}${inr(absValue)}`;
  const timeStr = new Date(txn.time).toLocaleTimeString('en-IN', { hour12: false });
  const dateStr = new Date(txn.time).toLocaleDateString('en-IN');
  
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt - ${txn.id}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; background-color: #f8fafc; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: A4; margin: 0; }
  </style>
</head>
<body class="p-12 max-w-4xl mx-auto">
  <div class="bg-slate-900 rounded-xl p-8 text-white flex justify-between items-center mb-8 shadow-lg">
    <div>
      <div class="flex items-center gap-2 mb-3">
        <span class="h-2 w-2 rounded-full bg-emerald-400"></span>
        <span class="text-[8px] font-bold uppercase tracking-[0.2em] text-slate-300">Live Digital Ledger</span>
      </div>
      <h1 class="text-[52px] leading-none font-bold tracking-tight mb-3">${displayAmount}</h1>
      <p class="text-[8px] font-bold uppercase tracking-widest text-[#94a3b8]">Verified Transaction • ${dateStr} ${timeStr} IST</p>
    </div>
    <div class="bg-white/10 border border-white/20 rounded-lg p-5">
      <p class="text-[8px] font-bold uppercase tracking-widest text-slate-400 mb-1">Status</p>
      <p class="text-sm font-bold text-white tracking-wide uppercase">Verified Processing</p>
    </div>
  </div>

  <div class="flex gap-6">
    <div class="w-3/5 space-y-6">
      <div class="bg-white rounded-xl p-8 border border-slate-100 shadow-sm">
        <h2 class="text-[17px] font-bold text-slate-800 mb-8">Transaction Narrative</h2>
        
        <div class="grid grid-cols-2 gap-y-8 gap-x-4 border-b border-slate-50 pb-6 mb-6">
          <div>
            <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Merchant</p>
            <p class="text-sm font-bold text-slate-900">${txn.merchant}</p>
          </div>
          <div>
            <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Category</p>
            <p class="text-sm font-bold text-slate-900">${txn.category}</p>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-y-6 gap-x-4">
          <div>
            <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Payment Source</p>
            <p class="text-xs font-bold text-slate-900">${txn.source}</p>
          </div>
          <div>
            <p class="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Trace ID</p>
            <p class="text-[10px] font-mono font-bold text-slate-900 tracking-wider">UL-RTX-${txn.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
      </div>
    </div>
    
    <div class="w-2/5 flex flex-col gap-6">
      <div class="bg-white rounded-xl p-8 border border-slate-100 shadow-sm flex-1 flex flex-col">
        <h2 class="text-sm font-bold text-slate-800 mb-2">Verified Payment</h2>
        <p class="text-[9px] text-slate-500 leading-relaxed mb-8">Secure encrypted payload processed along universally accessible settlement rails.</p>
        
        <div class="flex justify-between text-[11px] font-bold text-slate-800 border-b border-slate-100 pb-3 mb-3 mt-auto">
          <span>Network Routing Fee</span><span>₹0.00</span>
        </div>
        <div class="flex justify-between text-[11px] font-bold text-slate-800">
          <span>Taxes / GST</span><span>₹${(absValue * 0.18).toFixed(2)}</span>
        </div>
      </div>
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
}

// ─── Live transaction row ─────────────────────────────────────────────────
function TxnRow({ txn, isNew, onViewReceipt }: { txn: LiveTxn; isNew: boolean, onViewReceipt: (t: LiveTxn) => void }) {
  const [fresh, setFresh] = useState(isNew);
  useEffect(() => {
    if (!isNew) return;
    const t = setTimeout(() => setFresh(false), 3000);
    return () => clearTimeout(t);
  }, [isNew]);

  const isCredit = txn.amount > 0;

  return (
    <div className={`group flex items-center gap-4 rounded-2xl p-4 transition-all duration-700 ${fresh ? "bg-blue-600 text-white shadow-2xl scale-[1.02] z-10" : "bg-white/50 border border-transparent hover:bg-white hover:border-slate-100 hover:shadow-lg"}`}>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black shadow-inner ${fresh ? "bg-white/20 text-white" : "bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700"}`}>
        {getInitials(txn.merchant)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className={`truncate text-sm font-black ${fresh ? "text-white" : "text-slate-900"}`}>{txn.merchant}</p>
            <p className={`text-[10px] font-bold uppercase tracking-tight ${fresh ? "text-white/60" : "text-slate-400"}`}>
              {isCredit ? "Sender" : "Recipient"} • {txn.category}
            </p>
          </div>
          <div className="text-right">
            <p className={`shrink-0 text-base font-black tabular-nums ${fresh ? "text-white" : (isCredit ? "text-emerald-600" : "text-slate-900")}`}>
              {isCredit ? "+" : "−"}{inr(txn.amount)}
            </p>
            <p className={`text-[10px] font-bold uppercase tracking-wider ${fresh ? "text-white/70" : "text-slate-400"}`}>{timeAgo(txn.time)}</p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${fresh ? "bg-white/20 border-white/30 text-white" : sourceColor(txn.source)}`}>
              {txn.source}
            </span>
            {fresh && (
               <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-white animate-pulse">
                 <span className="h-1.5 w-1.5 rounded-full bg-white" />
                 Live
               </span>
            )}
          </div>
          <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${fresh ? "hidden" : ""}`}>
             <button 
               onClick={() => onViewReceipt(txn)}
               className="h-7 w-7 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
               title="View Receipt"
             >
               👁️
             </button>
             <button 
               onClick={() => generatePdfReceipt(txn)}
               className="h-7 w-7 flex items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
               title="Download Report"
             >
               📥
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Modals ───────────────────────────────────────────────────────────────

function SendMoneyModal({ isOpen, onClose, onSent }: { isOpen: boolean, onClose: () => void, onSent: (amt: number, to: string, method: string) => void }) {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState("");
  const [to, setTo] = useState("");
  const [method, setMethod] = useState("UPI");
  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  async function handleSend() {
    setProcessing(true);
    await new Promise(r => setTimeout(r, 2500)); // Simulate bank delay
    onSent(Number(amount), to, method);
    setProcessing(false);
    setStep(3);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-md overflow-hidden rounded-[2.5rem] bg-white p-8 shadow-2xl scale-in-center">
        {processing && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600 shadow-xl" />
            <p className="mt-4 font-black text-slate-900 uppercase tracking-widest">Securing Connection...</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Gateway: {method} Rapid-Rail</p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Send Money</h3>
              <button onClick={onClose} className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-slate-100">✕</button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {["UPI", "Bank", "Card"].map(m => (
                <button key={m} onClick={() => setMethod(m)} 
                  className={`h-12 rounded-2xl border-2 font-black text-xs uppercase tracking-widest transition-all ${method === m ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-slate-50 border-transparent text-slate-400 hover:border-slate-200"}`}>
                  {m}
                </button>
              ))}
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Recipient Details</label>
                <input autoFocus placeholder="Name, @vpa, or A/C" value={to} onChange={e => setTo(e.target.value)}
                  className="h-14 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-5 font-bold text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block">Amount (INR)</label>
                <input type="number" placeholder="₹ 0.00" value={amount} onChange={e => setAmount(e.target.value)}
                  className="h-14 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 px-5 text-2xl font-black text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all" />
              </div>
            </div>
            <button disabled={!amount || !to} onClick={() => setStep(2)}
              className="h-14 w-full rounded-2xl bg-blue-600 font-black uppercase tracking-widest text-white shadow-xl shadow-blue-500/30 transition-all hover:bg-blue-500 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:pointer-events-none">
              Verify Recipient
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 text-center">
             <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-4xl shadow-inner">👤</div>
             <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Confirm Transaction</p>
               <h3 className="text-2xl font-black text-slate-900">{to}</h3>
             </div>
             <div className="rounded-3xl bg-slate-50 p-6 flex items-center justify-between border border-slate-100 shadow-inner">
                <span className="text-sm font-bold text-slate-500">Amount</span>
                <span className="text-2xl font-black text-slate-900">{inr(Number(amount))}</span>
             </div>
             <div className="flex gap-4">
               <button onClick={() => setStep(1)} className="flex-1 h-14 rounded-2xl border-2 border-slate-100 font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all">Back</button>
               <button onClick={handleSend} className="flex-1 h-14 rounded-2xl bg-slate-900 font-black uppercase tracking-widest text-white shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all">Confirm</button>
             </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 text-center animate-in zoom-in duration-500">
             <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 text-white text-5xl shadow-2xl shadow-emerald-500/40 relative">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-20" />
                ✓
             </div>
             <div>
                <h3 className="text-2xl font-black text-slate-900 leading-tight">Transfer Successful!</h3>
                <p className="mt-1 text-sm font-medium text-slate-500">Transaction ID: TXN-{Date.now().toString().slice(-6)}</p>
             </div>
             <div className="bg-slate-50 rounded-3xl p-4 divide-y divide-slate-100 border border-slate-100">
                <div className="flex justify-between py-2"><span className="text-xs font-bold text-slate-400 uppercase">Recipient</span><span className="text-sm font-black text-slate-900">{to}</span></div>
                <div className="flex justify-between py-2"><span className="text-xs font-bold text-slate-400 uppercase">Amount</span><span className="text-sm font-black text-emerald-600">{inr(Number(amount))}</span></div>
             </div>
             <button onClick={onClose} className="h-14 w-full rounded-2xl bg-slate-900 font-black uppercase tracking-widest text-white shadow-lg transition-all hover:opacity-90">Done</button>
          </div>
        )}
      </div>
    </div>
  );
}

function ReceiptModal({ txn, onClose }: { txn: LiveTxn | null, onClose: () => void }) {
  if (!txn) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-sm overflow-hidden rounded-[2.5rem] bg-white shadow-2xl scale-in-center">
         <div className="bg-slate-900 p-8 text-center text-white relative">
            <div className="shimmer-banner absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12" />
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-3xl backdrop-blur-sm border border-white/20">
               {getInitials(txn.merchant)}
            </div>
            <h3 className="text-xl font-black">{txn.merchant}</h3>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mt-1">Universal Receipt</p>
         </div>
         <div className="p-8 space-y-6">
            <div className="flex flex-col items-center">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Amount</p>
               <h4 className={`text-4xl font-black ${txn.amount > 0 ? "text-emerald-600" : "text-slate-900"}`}>
                 {txn.amount > 0 ? "+" : "−"}{inr(txn.amount)}
               </h4>
            </div>
            <div className="space-y-3 rounded-2xl bg-slate-50 p-4 border border-slate-100">
               <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400"><span>Date & Time</span><span className="text-slate-900 uppercase">{new Date(txn.time).toLocaleString()}</span></div>
               <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400"><span>Category</span><span className="text-slate-900 uppercase">{txn.category}</span></div>
               <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400"><span>Source</span><span className="text-slate-900 uppercase">{txn.source}</span></div>
               <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400"><span>Status</span><span className="text-emerald-600 uppercase font-black">Success</span></div>
            </div>
            <div className="flex gap-3">
               <button onClick={onClose} className="flex-1 h-12 rounded-xl bg-slate-100 font-bold text-slate-600 hover:bg-slate-200 transition-all">Close</button>
               <button onClick={() => generatePdfReceipt(txn)} className="flex-1 h-12 rounded-xl bg-blue-600 font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all">Download PDF</button>
            </div>
         </div>
      </div>
    </div>
  );
}

// ─── Alert badge styling ──────────────────────────────────────────────────
function alertStyle(type: string) {
  if (type === "warning") return "bg-amber-50 border-amber-200 text-amber-800";
  if (type === "success") return "bg-emerald-50 border-emerald-200 text-emerald-800";
  return "bg-blue-50 border-blue-200 text-blue-800";
}
function alertIcon(type: string) {
  if (type === "warning") return "⚠️";
  if (type === "success") return "✅";
  return "ℹ️";
}

// ─── Premium Member Banner ────────────────────────────────────────────────
function PremiumBanner({ justUpgraded, onDismiss }: { justUpgraded: boolean; onDismiss: () => void }) {
  return (
    <>
      <style>{`
        @keyframes banner-in {
          from { opacity:0; transform:translateY(-20px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes crown-bob {
          0%,100% { transform:translateY(0) rotate(-5deg); }
          50%      { transform:translateY(-6px) rotate(5deg); }
        }
        @keyframes shimmer-banner {
          from { transform:translateX(-200%); }
          to   { transform:translateX(200%); }
        }
        @keyframes star-twinkle {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:0.4; transform:scale(0.7); }
        }
        .banner-in     { animation: banner-in 0.6s cubic-bezier(.34,1.56,.64,1) both; }
        .crown-bob     { animation: crown-bob 3s ease-in-out infinite; }
        .shimmer-banner{ animation: shimmer-banner 3s ease infinite; }
        .star-1 { animation: star-twinkle 1.8s 0.2s ease-in-out infinite; }
        .star-2 { animation: star-twinkle 2.1s 0.7s ease-in-out infinite; }
        .star-3 { animation: star-twinkle 1.5s 1.1s ease-in-out infinite; }
      `}</style>
      <div className="banner-in relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-[2px] shadow-2xl shadow-indigo-500/30">
        {/* Inner card */}
        <div className="relative overflow-hidden rounded-[calc(2rem-2px)] bg-gradient-to-r from-blue-600/95 via-indigo-600/95 to-violet-600/95 px-6 py-5 backdrop-blur-xl">
          {/* Shimmer sweep */}
          <div className="shimmer-banner pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Stars */}
          <span className="star-1 absolute top-3 right-32 text-xl">✨</span>
          <span className="star-2 absolute bottom-3 right-48 text-sm">⭐</span>
          <span className="star-3 absolute top-4 right-72 text-xs hidden lg:block">✨</span>

          <div className="flex items-center gap-5">
            {/* Crown */}
            <div className="crown-bob shrink-0 text-4xl">👑</div>

            {/* Text */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-amber-200">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
                  Business Pro · Active
                </span>
                {justUpgraded && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/40 bg-emerald-400/20 px-3 py-1 text-[10px] font-black uppercase tracking-[0.15em] text-emerald-200">
                    🎉 Just Upgraded!
                  </span>
                )}
              </div>
              <h2 className="text-lg font-black text-white leading-tight">
                {justUpgraded
                  ? "Welcome to Premium! All features are now unlocked."
                  : "You're a Premium Member — Enjoy full access to all features."}
              </h2>
              <p className="mt-1 text-sm text-white/60 font-medium">
                Unlimited bank connections · Advanced reconciliation · Priority support · Custom exports
              </p>
            </div>

            {/* Right badges */}
            <div className="hidden md:flex flex-col items-end gap-2 shrink-0">
              {["🏦 Unlimited Banks", "⚡ Real-time Sync", "📊 CSV & PDF Exports"].map((b) => (
                <span key={b} className="text-[10px] font-bold text-white/60 whitespace-nowrap">{b}</span>
              ))}
            </div>

            {/* Dismiss */}
            <button
              onClick={onDismiss}
              className="ml-2 shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/60 transition hover:bg-white/20 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* Bottom progress bar decoration */}
          <div className="mt-4 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
            </div>
            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest whitespace-nowrap">All Systems Premium</span>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Quick Actions ────────────────────────────────────────────────────────


function QuickActions({ onSend, onReceive }: { onSend: () => void, onReceive: () => void }) {
  const actions = [
    { label: "Send Money", icon: Send, color: "bg-indigo-600", shadow: "shadow-indigo-600/20", onClick: onSend },
    { label: "Receive", icon: Download, color: "bg-emerald-600", shadow: "shadow-emerald-600/20", onClick: onReceive },
    { label: "Pay Bills", icon: ReceiptText, color: "bg-amber-500", shadow: "shadow-amber-500/20", onClick: () => {} },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {actions.map((a, i) => (
        <motion.button 
          key={a.label} 
          whileHover={{ scale: 1.02, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={a.onClick}
          className="group relative overflow-hidden rounded-[2.5rem] bg-white p-8 border border-slate-50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-2xl text-left">
          
          <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full ${a.color} opacity-[0.03] transition-transform group-hover:scale-110`} />
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <div className={`h-16 w-16 rounded-2xl flex items-center justify-center text-white shadow-xl ${a.color} ${a.shadow} transition-transform group-hover:rotate-6 group-hover:scale-110`}>
              <a.icon size={28} />
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-100/50">
               <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Rapid Node</span>
            </div>
          </div>

          <div className="relative z-10">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-1">{a.label}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              Process secure transaction <ArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
            </p>
          </div>

          {/* Sweep Highlight */}
          <motion.div 
            initial={{ x: "-100%" }}
            whileHover={{ x: "200%" }}
            transition={{ duration: 0.8, ease: "linear" }}
            className="absolute inset-y-0 w-full bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 pointer-events-none"
          />
        </motion.button>
      ))}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────

export default function RealtimeDashboard({ plan = "FREE", justUpgraded = false }: { plan?: string; justUpgraded?: boolean }) {
  const { addNotification } = useNotifications();
  const isPremium = plan === "PREMIUM" || justUpgraded;
  const [showBanner, setShowBanner] = useState(true);
  const [connected, setConnected] = useState(false);
  const [stats, setStats] = useState<LiveStats>({ balance: 52450, income: 68200, expenses: 31800, pending: 5, successRate: 97, todayTxns: 8 });
  const [transactions, setTransactions] = useState<(LiveTxn & { isNew: boolean })[]>([]);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [newAlertCount, setNewAlertCount] = useState(0);
  const [showAlerts, setShowAlerts] = useState(false);
  const [balanceHistory, setBalanceHistory] = useState<number[]>([52000, 53200, 51800, 54100, 52800, 53600, 52450]);
  const [incomeHistory, setIncomeHistory] = useState<number[]>([60000, 62000, 65000, 63000, 67000, 68000, 68200]);
  const [expHistory, setExpHistory] = useState<number[]>([28000, 30000, 32000, 29500, 31000, 30800, 31800]);

  const [isSendOpen, setIsSendOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<LiveTxn | null>(null);

  function handleLocalSend(amt: number, to: string, method: string) {
    const newTxn: LiveTxn & { isNew: boolean } = {
      id: `local_${Date.now()}`,
      merchant: to,
      category: "Transfer",
      source: method,
      amount: -amt,
      status: "COMPLETED",
      time: new Date().toISOString(),
      isNew: true
    };
    setTransactions(prev => [newTxn, ...prev].slice(0, 20));
    setStats(prev => ({
      ...prev,
      balance: prev.balance - amt,
      expenses: prev.expenses + amt,
      todayTxns: prev.todayTxns + 1
    }));
  }


  useEffect(() => {
    const es = new EventSource("/api/realtime/feed");

    es.addEventListener("open", () => setConnected(true));
    es.addEventListener("error", () => setConnected(false));

    es.addEventListener("stats", (e) => {
      const s: LiveStats = JSON.parse(e.data);
      setStats(s);
      setBalanceHistory(h => [...h.slice(-11), s.balance]);
      setIncomeHistory(h => [...h.slice(-11), s.income]);
      setExpHistory(h => [...h.slice(-11), s.expenses]);
    });

    es.addEventListener("transaction", (e) => {
      const t: LiveTxn = JSON.parse(e.data);
      setTransactions(prev => [{ ...t, isNew: true }, ...prev].slice(0, 20));
      
      // Global Notification
      const isCredit = t.amount > 0;
      addNotification(
        isCredit ? "Funds Received" : "Payment Dispatched",
        `${isCredit ? "From" : "To"} ${t.merchant}: ${inr(t.amount)} via ${t.source}`,
        isCredit ? "success" : "info"
      );
    });

    es.addEventListener("alert", (e) => {
      const a: LiveAlert = JSON.parse(e.data);
      setAlerts(prev => [a, ...prev].slice(0, 10));
      setNewAlertCount(c => c + 1);
      
      // Global Notification
      addNotification(
        "Security Alert",
        a.message,
        a.type === "success" ? "success" : (a.type === "warning" ? "warning" : "info")
      );
    });

    return () => { es.close(); setConnected(false); };
  }, []);

  const statCards = [
    { label: "Total Balance", value: stats.balance, prefix: "₹", history: balanceHistory, color: "text-blue-600", lightColor: "text-blue-400" },
    { label: "Monthly Income", value: stats.income, prefix: "₹", history: incomeHistory, color: "text-emerald-600", lightColor: "text-emerald-400" },
    { label: "Monthly Expenses", value: stats.expenses, prefix: "₹", history: expHistory, color: "text-rose-600", lightColor: "text-rose-400" },
    { label: "Active Nodes", value: stats.todayTxns, prefix: "", suffix: " active", history: [], color: "text-indigo-600", lightColor: "text-indigo-400" },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Premium Member Banner */}
      {isPremium && showBanner && (
        <PremiumBanner justUpgraded={justUpgraded} onDismiss={() => setShowBanner(false)} />
      )}

      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-tight">Live Terminal</h1>
            {isPremium && (
              <span className="mt-1 flex h-6 items-center justify-center rounded-lg bg-slate-900 px-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.25)] border border-emerald-500/20">
                Pro
              </span>
            )}
          </div>
          <p className="mt-1 text-slate-500 text-sm font-bold uppercase tracking-wider opacity-80">Autonomous Transaction Engine</p>
        </div>
        <div className="flex items-center gap-4">
          <LiveClock />
          <div className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-500 ${connected ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.15)]" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${connected ? "bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" : "bg-slate-300"}`} />
            {connected ? "Gateway Online" : "Link Down"}
          </div>

          <div className="relative">
            <button onClick={() => { setShowAlerts(v => !v); setNewAlertCount(0); }}

              className={`relative inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-all active:scale-90 shadow-sm ${showAlerts ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"}`}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7Z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {newAlertCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white shadow-[0_4px_12px_rgba(244,63,94,0.4)] animate-bounce">
                  {newAlertCount > 9 ? "9+" : newAlertCount}
                </span>
              )}
            </button>

            {showAlerts && (
              <div className="absolute right-0 top-14 z-50 w-80 rounded-3xl border-2 border-slate-100 bg-white/95 backdrop-blur-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="flex items-center justify-between border-b border-slate-50 px-5 py-4 bg-slate-50/50">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">System Logs</p>
                  <button onClick={() => setShowAlerts(false)} className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors">✕</button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-50 scrollbar-hide">
                  {alerts.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No anomalies detected</p>
                    </div>
                  ) : alerts.map(a => (
                    <div key={a.id} className={`flex gap-4 px-5 py-5 border-l-4 transition-all hover:bg-slate-50/80 ${alertStyle(a.type).replace("bg-", "border-l-").split(" ")[0]}`}>
                      <span className="text-lg shrink-0 scale-110">{alertIcon(a.type)}</span>
                      <div>
                        <p className="text-sm font-bold text-slate-800 leading-tight mb-1">{a.message}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">{timeAgo(a.time)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>



      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(c => (
          <div key={c.label} className="glass group relative overflow-hidden rounded-[2rem] p-6 transition-all hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98]">
            <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-current opacity-5 blur-3xl transition-all group-hover:opacity-10`} />
            <div className="flex items-start justify-between relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-blue-600 transition-colors">{c.label}</p>
              <span className={`${c.lightColor} drop-shadow-sm transition-transform group-hover:scale-110`}><Sparkline data={c.history} /></span>
            </div>
            <p className={`mt-4 text-3xl font-black tabular-nums tracking-tight relative z-10 ${c.color}`}>
              {c.prefix}<AnimatedNumber value={c.value} />{c.suffix ?? ""}
            </p>
            <div className="mt-4 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Real-time</span>
              </div>
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 12h14m-7-7 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* Primary Analytics */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 glass rounded-[2.5rem] p-8 transition-all hover:shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Performance Index</p>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Gateway Integrity</h3>
            </div>
            <div className="text-right">
              <p className="text-4xl font-black text-emerald-600 tabular-nums">
                <AnimatedNumber value={stats.successRate} />%
              </p>
              <p className="text-[10px] font-black text-emerald-500/80 uppercase tracking-wider">High Reliability</p>
            </div>
          </div>
          <div className="relative h-6 w-full rounded-2xl bg-slate-100/50 backdrop-blur-sm overflow-hidden p-1 border border-white shadow-inner">
            <div className="h-full rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all duration-1000 ease-out"
              style={{ width: `${stats.successRate}%` }} />
            <div className="absolute inset-y-0 left-0 w-full flex justify-around pointer-events-none opacity-20">
              {[...Array(10)].map((_, i) => <div key={i} className="w-px h-full bg-white" />)}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4">
             {[
               { label: 'Uptime', val: '99.98%' },
               { label: 'Latency', val: '42ms' },
               { label: 'Nodes', val: '128' }
             ].map(i => (
               <div key={i.label} className="p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
                 <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">{i.label}</p>
                 <p className="text-xs font-black text-slate-800">{i.val}</p>
               </div>
             ))}
          </div>
        </div>

        <div className="lg:col-span-2 glass rounded-[2.5rem] p-8 transition-all hover:shadow-2xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Processing</p>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Queue Status</h3>
            </div>
            <p className="text-4xl font-black text-amber-500 tabular-nums">
              <AnimatedNumber value={stats.pending} />
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: Math.min(stats.pending, 12) }).map((_, i) => (
              <div key={i} className="group relative">
                <div className="absolute -inset-1 rounded-xl bg-amber-400 opacity-20 blur group-hover:opacity-50 transition duration-500" />
                <span className="relative h-11 w-11 flex items-center justify-center rounded-xl bg-white text-amber-600 text-[10px] font-black border-2 border-amber-100/50 backdrop-blur-sm shadow-sm transition-all group-hover:scale-110 group-hover:rotate-6">
                  ID-{i + 100}
                </span>
              </div>
            ))}
            {stats.pending > 12 && (
              <div className="h-11 flex items-center px-4 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                +{stats.pending - 12} QUEUED
              </div>
            )}
          </div>
          <p className="mt-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center border-t border-slate-100 pt-4">Autonomous Balancing Active</p>
        </div>
      </div>

      {/* Central Transaction Stream */}
      <div className="glass rounded-[3rem] shadow-2xl overflow-hidden border-none transform transition-all">
        <div className="flex flex-col sm:flex-row items-center justify-between px-8 py-6 bg-slate-900 text-white">
          <div className="flex items-center gap-4 mb-4 sm:mb-0">
            <div className="relative">
              <span className="absolute -inset-2 rounded-full bg-blue-500 blur-md opacity-30 animate-pulse" />
              <div className="relative h-3 w-3 rounded-full bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,1)]" />
            </div>
            <div>
              <p className="font-black uppercase text-xs tracking-[0.2em] leading-none">Universal Transaction Stream</p>
              <p className="text-[10px] text-blue-300 font-bold uppercase tracking-widest mt-1 opacity-60">Source: Real-time API Feedback</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-black text-blue-400 uppercase tracking-[0.1em]">
               {transactions.length} Broadcast Nodes
             </div>
             <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-400 uppercase tracking-[0.1em]">
               <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
               Live
             </div>
             <button onClick={() => exportCsv(transactions)} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-black text-white/70 uppercase tracking-widest transition-all">
               📥 Download All (CSV)
             </button>
          </div>

        </div>

        <div className="bg-white/40 backdrop-blur-xl px-4 py-4 max-h-[600px] overflow-y-auto scrollbar-hide space-y-3">
          {transactions.length === 0 ? (
            <div className="py-32 text-center">
              <div className="mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4 border-slate-100 border-t-blue-600 shadow-xl" />
              <p className="text-sm font-black uppercase tracking-[0.25em] text-slate-400">Synchronizing Global Ledger…</p>
            </div>
          ) : transactions.map(txn => (
            <TxnRow key={txn.id} txn={txn} isNew={txn.isNew} onViewReceipt={setActiveReceipt} />
          ))}
        </div>

        
        <div className="bg-slate-50/80 px-8 py-4 border-t border-slate-100/50">
           <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">End-to-end Encrypted Session</p>
              <div className="flex gap-4">
                 {[1,2,3].map(i => <div key={i} className="h-1 w-8 rounded-full bg-blue-500/20" />)}
              </div>
           </div>
        </div>
      </div>

      {/* Global Distribution */}
      <div className="glass rounded-[2.5rem] p-8 shadow-2xl border-none">
        <div className="flex items-center justify-between mb-8">
           <h3 className="font-black text-slate-800 uppercase text-sm tracking-[0.2em]">Global Channel Allocation</h3>
           <Link href="/dashboard/reports" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline transition-all">View Full Analytics</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "UPI Networks", count: transactions.filter(t => ["PhonePe","Google Pay","Paytm","BHIM UPI","Amazon Pay"].includes(t.source)).length, color: "from-purple-500 to-indigo-600", desc: "Digital Wallets" },
            { name: "Bank Infrastructure", count: transactions.filter(t => ["NEFT","IMPS","RTGS"].includes(t.source)).length, color: "from-blue-500 to-cyan-500", desc: "Settlement Rails" },
            { name: "Cards & Wallets", count: transactions.filter(t => ["Credit Card","Debit Card"].includes(t.source)).length, color: "from-violet-500 to-fuchsia-600", desc: "Direct Spend" },
            { name: "Integrations", count: transactions.filter(t => ["Razorpay","HDFC Bank","ICICI Bank"].includes(t.source)).length, color: "from-rose-500 to-orange-500", desc: "External APIs" },
          ].map(ch => (
            <div key={ch.name} className="relative group rounded-3xl bg-slate-50/50 p-6 border-2 border-transparent transition-all hover:bg-white hover:border-slate-100 hover:shadow-2xl hover:-translate-y-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1">{ch.name}</p>
              <p className="text-4xl font-black text-slate-900 tabular-nums leading-none tracking-tight">{ch.count}</p>
              <p className="mt-2 text-[10px] font-bold text-slate-400/60 uppercase tracking-widest">{ch.desc}</p>
              <div className="mt-6 h-2 w-full rounded-full bg-slate-200/50 overflow-hidden p-1">
                <div className={`h-full rounded-full bg-gradient-to-r ${ch.color} transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(37,99,235,0.2)]`}
                  style={{ width: `${Math.min(100, (ch.count / Math.max(transactions.length, 1)) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <SendMoneyModal 
        isOpen={isSendOpen} 
        onClose={() => setIsSendOpen(false)} 
        onSent={handleLocalSend} 
      />

      <ReceiptModal 
        txn={activeReceipt} 
        onClose={() => setActiveReceipt(null)} 
      />
    </div>
  );
}

