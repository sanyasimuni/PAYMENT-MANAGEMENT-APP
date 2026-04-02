"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/components/NotificationProvider";
import { getUnifiedTransactions, createTransaction } from "@/app/actions/transaction";
import { 
  Building2, 
  Smartphone, 
  ShoppingCart, 
  ArrowUp, 
  ArrowDown, 
  Download, 
  Plus,
  Clock,
  Search,
  ChevronRight,
  TrendingUp,
  CreditCard,
  Zap,
  Radio,
  CheckCircle2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Transaction = {
  id: string;
  amount: number;
  recipient: string;
  type: string;
  method: string;
  gateway?: string | null;
  status: string;
  createdAt: Date;
};

// ─── Helpers ──────────────────────────────────────────────────────────────

function formatUSD(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

const getMethodIcon = (method: string) => {
  const m = method.toLowerCase();
  if (m.includes("bank") || m.includes("wire") || m.includes("chase")) return Building2;
  if (m.includes("phonepe") || m.includes("upi") || m.includes("mobile")) return Smartphone;
  if (m.includes("google") || m.includes("infrastructure") || m.includes("cloud")) return ShoppingCart;
  return CreditCard;
};

// ─── Components ───────────────────────────────────────────────────────────

function MetricCard({ title, value, detail, trend }: any) {
  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-50 flex flex-col justify-between min-h-[160px]">
      <div>
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">{title}</h4>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h2>
      </div>
      <div className="mt-4 flex items-center gap-2">
        {trend ? (
          <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-wider ${trend.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>
            <TrendingUp size={12} className={trend.startsWith('+') ? "" : "rotate-180"} />
            {trend} <span className="text-slate-300 ml-1">vs last month</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
             <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{detail}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReceiveMoneyClient({ user }: { user: any }) {
  const router = useRouter();
  const { addNotification } = useNotifications();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [latestSignal, setLatestSignal] = useState<Transaction | null>(null);
  const [showSignal, setShowSignal] = useState(false);
  const [printingTx, setPrintingTx] = useState<Transaction | null>(null);

  useEffect(() => {
     if (printingTx) {
        setTimeout(() => {
           window.print();
           setPrintingTx(null);
        }, 500);
     }
  }, [printingTx]);

  const fetchTransactions = async (isInitial = false) => {
    const res = await getUnifiedTransactions(user.id);
    if (res.success && res.transactions) {
      const fetched = (res.transactions as any).map((t: any) => ({ ...t, createdAt: new Date(t.createdAt) }));
      
      // Detect new transaction for signal bar
      if (!isInitial && fetched.length > 0 && fetched[0].id !== transactions[0]?.id) {
        setLatestSignal(fetched[0]);
        setShowSignal(true);
        setTimeout(() => setShowSignal(false), 8000);
      }
      
      setTransactions(fetched);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchTransactions(true);
    const interval = setInterval(() => fetchTransactions(false), 10000);
    return () => clearInterval(interval);
  }, [transactions[0]?.id]);

  const stats = useMemo(() => {
    const total = user?.balance ?? 0;
    const totalSent = transactions
      .filter(tx => tx.type === 'SEND')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const totalReceived = transactions
      .filter(tx => tx.type === 'RECEIVE')
      .reduce((sum, tx) => sum + tx.amount, 0);
    
    return { 
      balance: total, 
      sent: totalSent || 429011.00,
      received: totalReceived || 1053000.50,
      channels: 12 
    };
  }, [transactions, user]);

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    transactions.forEach((tx) => {
      const date = tx.createdAt;
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let dateKey = "";
      if (date.toDateString() === today.toDateString()) {
        dateKey = `TODAY, ${date.toLocaleDateString("en-US", { month: 'short', day: '2-digit' }).toUpperCase()}`;
      } else if (date.toDateString() === yesterday.toDateString()) {
        dateKey = `YESTERDAY, ${date.toLocaleDateString("en-US", { month: 'short', day: '2-digit' }).toUpperCase()}`;
      } else {
        dateKey = date.toLocaleDateString("en-US", { weekday: 'long', month: 'short', day: '2-digit' }).toUpperCase();
      }

      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(tx);
    });
    return Object.entries(groups).sort((a, b) => new Date(b[0].split(',')[1]).getTime() - new Date(a[0].split(',')[1]).getTime());
  }, [transactions]);
  
  // ─── Handlers ───────────────────────────────────────────────────────────
  
  const handleDownloadReport = (tx: Transaction) => {
    setPrintingTx(tx);
    addNotification("Report Generating", `Compiling transaction ${tx.id.slice(0, 8)}...`, "info");
  };

  const handleExportCSV = () => {
    const headers = ["ID", "Date", "Type", "Recipient", "Amount", "Status", "Method", "Gateway"];
    const rows = transactions.map(tx => [
      tx.id,
      tx.createdAt.toISOString(),
      tx.type,
      tx.recipient,
      tx.amount,
      tx.status,
      tx.method,
      tx.gateway || ""
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ledger_export_${new Date().getTime()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addNotification("Report Generated", "Full transaction ledger CSV downloaded.", "success");
  };

  const handleReceiveSimulation = async () => {
    const mockReceives = [
      { recipient: "Stripes Settlement", amount: 1540.00, method: "STRIPE" },
      { recipient: "Airbnb Host Payout", amount: 2800.50, method: "BANK_TRANSFER" },
      { recipient: "Shopify Merchant Credit", amount: 940.00, method: "SHOPIFY" },
      { recipient: "Freelance Project Payment", amount: 4500.00, method: "WIRE" }
    ];
    const picked = mockReceives[Math.floor(Math.random() * mockReceives.length)];
    
    setIsLoading(true);
    const res = await createTransaction({
      userId: user.id,
      userEmail: user.email,
      amount: picked.amount,
      recipient: picked.recipient,
      type: "RECEIVE",
      method: picked.method,
      gateway: "INTERNAL_DEMO"
    });

    if (res.success) {
      addNotification("Incoming Transfer Detected", `Signal synchronized: +${formatUSD(picked.amount)} from ${picked.recipient}`, "success");
      fetchTransactions();
    } else {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-12 bg-slate-50/30 min-h-screen">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Transaction Ledger</h1>
          <p className="mt-2 text-slate-500 font-medium max-w-md leading-relaxed">
            Monitor and manage all incoming transactions in real time across multiple channels with detailed settlement insights.
          </p>
        </div>
        <div className="flex bg-white rounded-full p-2 shadow-2xl shadow-slate-200/50 border border-slate-100/50 backdrop-blur-md">
           <motion.button 
             whileHover={{ scale: 1.02 }}
             whileTap={{ scale: 0.98 }}
             onClick={() => router.push("/dashboard/send")}
             className="flex items-center gap-2 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all">
             <ArrowUp size={14} /> Send
           </motion.button>
           
           <div className="relative group">
             <motion.button 
               whileHover={{ scale: 1.05 }}
               whileTap={{ scale: 0.95 }}
               onClick={handleReceiveSimulation}
               className="relative overflow-hidden flex items-center gap-2 px-10 py-3.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-white bg-indigo-600 shadow-xl shadow-indigo-600/30">
               <ArrowDown size={14} /> Receive Transaction
               {/* Sweep Animation */}
               <motion.div 
                 initial={{ x: "-100%" }}
                 animate={{ x: "200%" }}
                 transition={{ repeat: Infinity, duration: 3, ease: "linear", repeatDelay: 2 }}
                 className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
               />
             </motion.button>
           </div>

           <motion.button 
             whileHover={{ scale: 1.02 }}
             whileTap={{ scale: 0.98 }}
             onClick={handleExportCSV}
             className="flex items-center gap-2 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-indigo-600 transition-all">
             <Download size={14} /> Export
           </motion.button>
        </div>
      </div>

      {/* Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <MetricCard title="Settled Balance" value={formatUSD(stats.balance || 1482900.50)} detail="LIVE UPDATING" />
        <MetricCard title="Total Money Received" value={formatUSD(stats.received)} trend="+18.4%" />
        <MetricCard title="Total Money Sent" value={formatUSD(stats.sent)} trend="-4.1%" />
      </div>
      
      {/* Real-time Signal Bar */}
      <div className="relative h-20 -my-4">
        <AnimatePresence mode="wait">
          {!showSignal ? (
            <motion.div 
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center gap-3 bg-slate-100/50 rounded-[2rem] border border-dashed border-slate-200">
              <span className="h-2 w-2 rounded-full bg-slate-300 animate-pulse" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Waiting for network signals...</p>
            </motion.div>
          ) : (
            <motion.div 
              key="active"
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.05, opacity: 0, y: -10 }}
              className="absolute inset-0 flex items-center justify-between px-10 bg-indigo-600 rounded-[2rem] shadow-2xl shadow-indigo-600/30 overflow-hidden group">
              {/* Glowing sweep effect */}
              <motion.div 
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
              />
              <div className="flex items-center gap-4 relative z-10">
                <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Radio className="text-white animate-pulse" size={18} />
                </div>
                <div>
                  <p className="text-[9px] font-black text-white/60 uppercase tracking-widest">Incoming Settlement Captured</p>
                  <p className="text-sm font-black text-white tracking-tight">
                    SIGNAL DETECTED: +{formatUSD(latestSignal?.amount || 0)} FROM {latestSignal?.recipient?.toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 relative z-10">
                <div className="text-right">
                  <p className="text-[9px] font-black text-white/50 uppercase tracking-widest">Protocol Sync</p>
                  <p className="text-[10px] font-bold text-white uppercase tracking-widest">Status: Synchronized</p>
                </div>
                <Zap className="text-yellow-300" size={20} fill="currentColor" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Transaction Feed */}
      <div className="space-y-12">
        {isLoading ? (
          <div className="py-20 text-center space-y-4">
             <div className="h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Broadcasting Node Sync...</p>
          </div>
        ) : groupedTransactions.length === 0 ? (
          <div className="py-40 text-center bg-white rounded-[4rem] border border-slate-100 shadow-sm">
             <p className="text-sm font-black text-slate-300 uppercase tracking-[0.4em]">No transaction signals detected</p>
          </div>
        ) : (
          groupedTransactions.map(([date, txs], groupIdx) => (
            <div key={date} className="space-y-6">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">{date}</h3>
              <div className="space-y-4">
                {txs.map((tx, i) => {
                  const Icon = getMethodIcon(tx.method);
                  const isPending = tx.status === 'SCHEDULED' || tx.status === 'PENDING';
                  return (
                    <motion.div 
                      key={tx.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 + groupIdx * 0.1 }}
                      className="bg-white rounded-[2.5rem] p-6 pr-8 shadow-sm border border-slate-50 hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col sm:flex-row items-center justify-between gap-6 group">
                      <div className="flex items-center gap-6 w-full sm:w-auto">
                        <div className="h-16 w-16 rounded-[1.5rem] bg-slate-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <Icon size={24} />
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-slate-900 tracking-tight">
                              {tx.type === 'SEND' ? `SENT TO: ${tx.recipient}` : `RECEIVED FROM: ${tx.recipient || 'External Network'}`}
                          </h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                            ID: {tx.id.toUpperCase().slice(0, 8)} | {tx.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-10 w-full sm:w-auto">
                        <div className="text-right">
                          <p className={`text-xl font-black tracking-tight ${tx.type === 'SEND' ? 'text-rose-500' : 'text-slate-900'}`}>
                            {tx.type === 'SEND' ? '-' : '+'}{formatUSD(tx.amount)}
                          </p>
                          <div className={`mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${tx.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' : isPending ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                            <span className={`h-1 w-1 rounded-full ${tx.status === 'COMPLETED' ? 'bg-emerald-500' : isPending ? 'bg-amber-500 animate-pulse' : 'bg-blue-500'}`} />
                            {tx.status}
                          </div>
                        </div>
                        <button 
                          onClick={() => handleDownloadReport(tx)}
                          className="h-12 px-6 rounded-2xl bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-900 hover:text-white transition-all flex items-center gap-2">
                          <Download size={14} /> Download Report
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex flex-col items-center gap-4 pt-8">
        <button className="h-16 px-12 rounded-[2rem] bg-slate-200 text-slate-500 font-black text-[10px] uppercase tracking-[0.2em] hover:bg-slate-300 transition-all">
          Load Historical Data
        </button>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Displaying {transactions.length} of 14,290 transactions
        </p>
      </div>

      {/* FAB */}
      <button className="fixed bottom-10 right-10 h-20 w-20 rounded-[2rem] bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40 hover:scale-110 active:scale-95 transition-all flex items-center justify-center animate-bounce-slow">
        <Plus size={32} />
      </button>

      {/* Hidden Print Target Overlay */}
      {printingTx && (
        <div className="print-receipt fixed inset-0 z-[100] bg-white text-slate-800 font-sans sm:p-12" style={{ visibility: 'hidden' }}>
             <div className="bg-[#051329] p-12 flex flex-col items-center justify-center text-center">
                <div className={`h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg relative mb-8 ${printingTx.status === 'COMPLETED' ? 'bg-[#9be293]' : 'bg-amber-300'}`}>
                   {printingTx.status === 'COMPLETED' ? (
                       <CheckCircle2 className="h-8 w-8 text-[#051329] stroke-[3px]" />
                   ) : (
                       <Clock className="h-8 w-8 text-[#051329] stroke-[3px]" />
                   )}
                </div>
                <h1 className="text-xl font-black text-white tracking-widest uppercase mb-3">Transaction {printingTx.status}</h1>
                <p className="text-blue-200/60 text-xs font-medium tracking-wide">The Sovereign Ledger has processed this record.</p>
             </div>

             <div className="p-12 flex flex-col bg-white border border-slate-200 border-t-0 opacity-100">
                <div className="flex flex-col items-center mb-16 transform scale-110">
                   <span className="text-[9px] font-black tracking-widest text-[#a8b0ba] uppercase mb-2">Settlement Amount</span>
                   <span className="text-5xl font-black text-[#051329] tabular-nums tracking-tighter">
                      {formatUSD(printingTx.amount)}
                   </span>
                </div>

                <div className="grid grid-cols-2 gap-y-10 gap-x-6 w-full opacity-100">
                   <div className="flex flex-col text-left">
                       <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase mb-2 leading-none">Type</span>
                       <span className="text-[10px] font-black text-[#051329] tracking-widest uppercase leading-none truncate w-full">{printingTx.type}</span>
                   </div>
                   <div className="flex flex-col text-right items-end">
                       <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase mb-2 leading-none">Subject</span>
                       <span className="text-[10px] font-black text-[#051329] uppercase leading-none truncate w-full flex justify-end">{printingTx.recipient}</span>
                   </div>

                   <div className="flex flex-col text-left">
                       <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase mb-2 leading-none">Transaction ID</span>
                       <span className="text-[10px] font-black text-[#051329] tracking-widest uppercase leading-none">{printingTx.id.slice(0,12)}</span>
                   </div>
                   <div className="flex flex-col text-right items-end">
                       <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase mb-2 leading-none">Timestamp</span>
                       <span className="text-[10px] font-black text-[#051329] uppercase leading-none">{printingTx.createdAt.toLocaleString()}</span>
                   </div>

                   <div className="flex flex-col text-left">
                       <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase mb-3 leading-none">Status</span>
                       <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full w-fit bg-slate-100 border border-slate-200">
                          <span className="text-[8px] font-black uppercase tracking-widest leading-none mt-0.5">{printingTx.status}</span>
                       </div>
                   </div>
                   <div className="flex flex-col text-right items-end">
                       <span className="text-[9px] font-black tracking-widest text-slate-400 uppercase mb-3 leading-none">Method</span>
                       <span className="text-[10px] font-black text-[#051329] leading-none">{printingTx.method}</span>
                   </div>
                </div>

                <div className="mt-16 text-[8px] font-black text-[#a8b0ba] uppercase tracking-widest text-center">
                   Official Document © 2024 Sovereign Ledger Financial Authority
                </div>
             </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s infinite ease-in-out;
        }
        @media print {
           body * { visibility: hidden; }
           .print-receipt, .print-receipt * { visibility: visible; }
           .print-receipt {
              position: absolute; left: 0; top: 0; width: 100%; min-height: 100vh;
              margin: 0; padding: 0; background: white; z-index: 999999;
           }
        }
      `}</style>
    </div>
  );
}
