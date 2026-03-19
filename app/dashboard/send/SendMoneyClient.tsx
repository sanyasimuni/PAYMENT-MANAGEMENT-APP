"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/components/NotificationProvider";
import { createTransaction } from "@/app/actions/transaction";

// ─── Format helper ────────────────────────────────────────────────────────
function inr(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Math.abs(n));
}

// ─── Constants ────────────────────────────────────────────────────────────
const SERVICES = [
  { id: "send", label: "Send Money", icon: "💸", desc: "Bank, UPI, or Wallet", color: "from-blue-600 to-indigo-700" },
  { id: "bills", label: "Pay Bills", icon: "🧾", desc: "Utilities & Recharge", color: "from-emerald-500 to-teal-700" },
  { id: "recharge", label: "Mobile", icon: "📱", desc: "Prepaid & Postpaid", color: "from-violet-500 to-purple-700" },
  { id: "dth", label: "DTH", icon: "📡", desc: "TV Subscription", color: "from-amber-500 to-orange-700" },
];

const BILL_CATEGORIES = [
  { id: "electricity", label: "Electricity", icon: "💡" },
  { id: "water", label: "Water", icon: "💧" },
  { id: "gas", label: "Gas", icon: "🔥" },
  { id: "broadband", label: "Broadband", icon: "🌐" },
  { id: "insurance", label: "Insurance", icon: "🛡️" },
  { id: "rent", label: "Rent", icon: "🏠" },
];

const UPI_GATEWAYS = [
  { 
    id: "phonepe", 
    label: "PhonePe", 
    icon: "🟣", 
    color: "bg-purple-600", 
    ripple: "border-purple-200",
    idLabel: "PhonePe Txn ID",
    statusMessages: ["Connecting to PhonePe Wallet", "Securing VPA Link", "Finalizing UPI Rail", "Transmission Verified"]
  },
  { 
    id: "gpay", 
    label: "Google Pay", 
    icon: "🔵", 
    color: "bg-blue-600", 
    ripple: "border-blue-100",
    idLabel: "Google Pay ID",
    statusMessages: ["Interrogating GPay Vault", "Resolving NPCI Link", "Settlement Active", "Broadcast Success"]
  },
  { 
    id: "paytm", 
    label: "Paytm", 
    icon: "🔹", 
    color: "bg-sky-500", 
    ripple: "border-sky-100",
    idLabel: "Paytm Order ID",
    statusMessages: ["Verifying Paytm Trust-Link", "Allocating Virtual Node", "Transfer Finalized", "Syncing Ledger"]
  },
  { 
    id: "bhim", 
    label: "BHIM UPI", 
    icon: "🟠", 
    color: "bg-orange-600", 
    ripple: "border-orange-100",
    idLabel: "UPI Reference",
    statusMessages: ["Initiating NPCI Handshake", "Global UPI Auth", "Rapid-Rail Allocation", "Verification Complete"]
  },
];

const BANK_GATEWAY = {
  id: "bank",
  label: "Bank x IMPS",
  icon: "🏦",
  color: "bg-indigo-700",
  ripple: "border-indigo-100",
  idLabel: "UTR Number",
  statusMessages: ["Handshaking with RBI Node", "IMPS-24x7 Protocol Active", "Confirming Batch Sync", "Bank Ledger Updated"]
};

// ─── Components ───────────────────────────────────────────────────────────

function GatewayTerminal({ gateway, amount }: { gateway: any, amount: string }) {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (!gateway?.statusMessages) return;
    const interval = setInterval(() => {
      setMsgIndex(v => (v + 1) % gateway.statusMessages.length);
    }, 800);
    return () => clearInterval(interval);
  }, [gateway]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/95 backdrop-blur-xl animate-in fade-in duration-500">
      <div className="relative mb-12">
        <div className={`absolute -inset-12 rounded-full border-4 ${gateway?.ripple ?? "border-blue-100"} animate-ping opacity-30`} />
        <div className={`absolute -inset-24 rounded-full border-2 ${gateway?.ripple ?? "border-blue-50"} animate-ping opacity-20 delay-300`} />
        
        <div className={`relative h-32 w-32 rounded-[2.5rem] ${gateway?.color ?? "bg-slate-900"} flex items-center justify-center text-5xl shadow-2xl transition-all duration-700 animate-bounce`}>
           <span className="text-white">{gateway?.icon ?? "🏦"}</span>
        </div>
      </div>

      <div className="text-center space-y-4 max-w-sm px-8">
        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{gateway?.label ?? "Rapid Gateway"}</h2>
        <div className="flex items-center justify-center gap-3 h-4">
           <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-in fade-in slide-in-from-bottom-1 duration-300" key={msgIndex}>
             {gateway?.statusMessages ? gateway.statusMessages[msgIndex] : "Broadcasting Transaction"}
           </p>
        </div>
        
        <div className="mt-8 rounded-3xl bg-slate-50 p-6 border border-slate-100 shadow-inner">
           <div className="flex justify-between items-center mb-2">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Amount</span>
              <span className="text-lg font-black text-slate-900">{inr(Number(amount))}</span>
           </div>
           <div className="flex justify-between items-center">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Processing Node</span>
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-tighter">Gateway-SEC-77</span>
           </div>
        </div>

        <div className="pt-8 flex flex-col items-center gap-2">
           <div className="h-1 w-48 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 animate-shimmer-progress" style={{ width: '100%' }} />
           </div>
           <p className="text-[8px] font-bold text-slate-300 uppercase tracking-widest italic">Rapid-Rail v2.4 Active</p>
        </div>
      </div>
      
      <style>{`
        @keyframes shimmer-progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer-progress {
          animation: shimmer-progress 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

// ─── Main Logic ───────────────────────────────────────────────────────────

export default function SendMoneyClient({ user }: { user: any }) {
  const router = useRouter();
  const { addNotification } = useNotifications();
  const [mode, setMode] = useState<'SERVICE_SELECT' | 'SEND_MONEY' | 'BILL_PAY'>('SERVICE_SELECT');
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState("");
  const [to, setTo] = useState("");
  const [method, setMethod] = useState("UPI");
  const [gateway, setGateway] = useState<any>(null);
  const [category, setCategory] = useState<any>(null);
  const [processing, setProcessing] = useState(false);

  // Bill Pay States
  const [provider, setProvider] = useState("");
  const [consumerNo, setConsumerNo] = useState("");

  async function handleAction() {
    setProcessing(true);
    
    // Simulate gateway animation
    await new Promise(r => setTimeout(r, 4000)); 
    
    // 1. Perspective Transaction in Database
    const res = await createTransaction({
      userId: user?.id,
      userEmail: user?.email,
      amount: Number(amount),
      recipient: to || provider,
      type: mode === 'SEND_MONEY' ? 'SEND' : 'BILL_PAY',
      method: method,
      gateway: gateway?.label
    });

    setProcessing(false);
    
    if (res.success) {
      // 2. Trigger Global UI Notification
      const serviceLabel = mode === 'SEND_MONEY' ? 'Transfer' : 'Payment';
      const methodLabel = gateway?.label ?? method;
      addNotification(
        `${serviceLabel} Successful`,
        `${inr(Number(amount))} sent to ${to || provider} via ${methodLabel}. Check your email for receipt.`,
        "success"
      );
      setStep(3);
    } else {
      addNotification(
        "Transaction Failed",
        res.error || "Please try again later.",
        "warning"
      );
    }
  }

  const reset = () => {
    setMode('SERVICE_SELECT');
    setStep(1);
    setAmount("");
    setTo("");
    setGateway(null);
    setCategory(null);
    setProvider("");
    setConsumerNo("");
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 min-h-[800px]">
      {/* Header */}
      <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6 animate-in fade-in slide-in-from-top-4 duration-700">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-5xl font-black tracking-tighter text-slate-900 leading-none">
              {mode === 'SERVICE_SELECT' ? 'Terminal' : mode === 'SEND_MONEY' ? 'Money' : 'Billing'}
            </h1>
            <span className="px-3 py-1 rounded-full bg-slate-900 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 shadow-xl">
               Pro Node
            </span>
          </div>
          <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[10px] opacity-60">Unified Financial Transaction Engine</p>
        </div>
        
        {mode !== 'SERVICE_SELECT' && (
          <button onClick={reset} className="group flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 text-slate-500 font-black uppercase tracking-widest text-[10px] hover:bg-slate-900 hover:text-white transition-all shadow-sm">
             <span className="group-hover:-translate-x-1 transition-transform">←</span> Exit Session
          </button>
        )}
      </div>

      <div className="relative overflow-hidden rounded-[4rem] bg-white shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-slate-100 min-h-[600px] flex flex-col">
        {processing && <GatewayTerminal gateway={gateway} amount={amount} />}

        {/* Step 3: Success Terminal (Universal) */}
        {step === 3 && (
          <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-10 animate-in zoom-in-95 duration-700 text-center">
             <div className="relative h-40 w-40 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-20 scale-150" />
                <div className="relative h-full w-full rounded-full bg-emerald-500 flex items-center justify-center text-white text-7xl shadow-2xl shadow-emerald-500/40 border-8 border-white">✓</div>
             </div>
             
             <div>
                <h3 className="text-4xl font-black text-slate-900 tracking-tight">Transmission Complete</h3>
                <p className="mt-2 text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Global Rail Synchronized • {gateway?.label.toUpperCase()} SECURE</p>
             </div>

             <div className="w-full max-w-md bg-slate-50 rounded-[3rem] p-10 space-y-6 border border-slate-100 shadow-inner">
                <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recipient</span><span className="text-xl font-black text-slate-900 truncate max-w-[150px]">{to || provider}</span></div>
                <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</span><span className="text-3xl font-black text-emerald-600 tabular-nums">{inr(Number(amount))}</span></div>
                <div className="flex justify-between items-center pt-6 border-t border-slate-200">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{gateway?.idLabel ?? "TXN ID"}</span>
                  <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest bg-white px-3 py-1 rounded-lg border border-slate-100">{Date.now().toString().slice(-10)}</span>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-4 w-full max-w-md pb-6">
                <button onClick={reset} className="h-16 rounded-3xl border-2 border-slate-100 font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 transition-all text-[10px]">New Action</button>
                <button onClick={() => router.push("/dashboard")} className="h-16 rounded-3xl bg-slate-900 font-black uppercase tracking-widest text-white shadow-2xl transition-all hover:opacity-90 text-[10px]">Dashboard</button>
             </div>
          </div>
        )}

        {/* ─── Mode: SERVICE_SELECT ─── */}
        {mode === 'SERVICE_SELECT' && (
          <div className="flex-1 p-12 grid sm:grid-cols-2 gap-6 animate-in fade-in zoom-in-95 duration-700">
            {SERVICES.map(s => (
              <button key={s.id} onClick={() => setMode(s.id === 'send' ? 'SEND_MONEY' : 'BILL_PAY')}
                className="group relative overflow-hidden rounded-[3rem] bg-white p-10 border-2 border-slate-50 text-left transition-all hover:border-slate-200 hover:shadow-2xl hover:-translate-y-2 active:scale-95">
                <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${s.color} opacity-5 transition-transform group-hover:scale-150`} />
                <div className={`mb-6 h-20 w-20 rounded-[2rem] bg-gradient-to-br ${s.color} flex items-center justify-center text-4xl shadow-xl shadow-blue-500/20 group-hover:rotate-6 transition-transform`}>
                   {s.icon}
                </div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">{s.label}</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest uppercase">{s.desc}</p>
                <div className="mt-8 flex items-center gap-2">
                   <span className="h-1.5 w-1.5 rounded-full bg-blue-600 group-hover:animate-ping" />
                   <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] group-hover:translate-x-2 transition-transform">Enter Node →</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ─── Mode: SEND_MONEY ─── */}
        {mode === 'SEND_MONEY' && step === 1 && (
          <div className="flex-1 p-12 space-y-10 animate-in fade-in duration-500">
            <div className="space-y-4 text-center sm:text-left">
              <label className="text-xs font-black uppercase text-slate-400 tracking-[0.3em] ml-2">Choose Gateway Interface</label>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {UPI_GATEWAYS.map(g => (
                  <button key={g.id} onClick={() => { setGateway(g); setMethod('UPI'); }}
                    className={`relative h-28 rounded-[2rem] border-2 flex flex-col items-center justify-center gap-2 transition-all group ${gateway?.id === g.id ? "bg-slate-900 border-slate-900 text-white shadow-2xl -translate-y-2" : "border-slate-50 bg-slate-50/50 hover:bg-white hover:border-slate-200"}`}>
                    <span className="text-3xl group-hover:scale-110 transition-transform">{g.icon}</span>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${gateway?.id === g.id ? "text-emerald-400" : "text-slate-400"}`}>{g.label}</span>
                  </button>
                ))}
                <button onClick={() => { setGateway(BANK_GATEWAY); setMethod('Bank'); }}
                   className={`h-28 rounded-[2rem] border-2 flex flex-col items-center justify-center gap-2 transition-all ${gateway?.id === 'bank' ? "bg-slate-900 border-slate-900 text-white shadow-2xl -translate-y-2" : "border-slate-50 bg-slate-50/50 hover:bg-white hover:border-slate-200"}`}>
                   <div className="text-3xl">🏦</div>
                   <div className={`text-[10px] font-black uppercase tracking-widest ${gateway?.id === 'bank' ? "text-indigo-300" : "text-slate-400"}`}>Bank x IMPS</div>
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-8">
               <div className="space-y-4">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Recipient Identifier</label>
                  <div className="group relative">
                    <div className="absolute inset-y-0 left-8 flex items-center text-2xl drop-shadow-sm group-focus-within:scale-110 transition-transform">👤</div>
                    <input autoFocus placeholder="Name or VPA" value={to} onChange={e => setTo(e.target.value)}
                      className="h-24 w-full rounded-[2.5rem] border-2 border-slate-50 bg-slate-50 px-10 pl-20 font-black text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-[1rem] focus:ring-blue-100 transition-all text-xl" />
                  </div>
               </div>
               <div className="space-y-4">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Amount (INR)</label>
                  <div className="group relative">
                    <div className="absolute inset-y-0 left-8 flex items-center text-4xl font-black text-slate-300 group-focus-within:text-blue-500 transition-colors">₹</div>
                    <input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)}
                      className="h-24 w-full rounded-[2.5rem] border-2 border-slate-50 bg-slate-50 px-10 pl-20 font-black text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-[1rem] focus:ring-blue-100 transition-all text-4xl tabular-nums" />
                  </div>
               </div>
            </div>

            <button disabled={!amount || !to || !gateway} onClick={() => setStep(2)}
              className="h-24 w-full rounded-[3rem] bg-slate-900 font-black uppercase tracking-[0.3em] text-white shadow-2xl transition-all hover:bg-slate-800 hover:-translate-y-2 active:scale-98 disabled:opacity-50 disabled:grayscale disabled:pointer-events-none text-xs">
              Establish Secure Connection
            </button>
          </div>
        )}

        {/* Mode: SEND_MONEY Step 2 */}
        {mode === 'SEND_MONEY' && step === 2 && (
          <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-10 animate-in zoom-in-95 duration-500">
             <div className="flex flex-col items-center">
                <div className={`h-32 w-32 rounded-[2.5rem] ${gateway?.color} flex items-center justify-center text-5xl shadow-2xl mb-6 relative`}>
                   <div className="absolute -inset-4 rounded-[3rem] border-4 border-slate-900/5 animate-pulse" />
                   {gateway?.icon}
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">{to}</h3>
                <p className="mt-2 text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Verified {gateway?.label} Gateway</p>
             </div>
             
             <div className="w-full max-w-md bg-slate-900 rounded-[3rem] p-12 text-center text-white relative shadow-2xl overflow-hidden">
                <div className="shimmer-banner absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 animate-shimmer" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 mb-2">Final Settlement</p>
                <h4 className="text-6xl font-black tracking-tight tabular-nums">{inr(Number(amount))}</h4>
             </div>

             <div className="flex gap-6 w-full max-w-md">
                <button onClick={() => setStep(1)} className="flex-1 h-20 rounded-[2rem] border-2 border-slate-100 font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all text-[10px]">Correction</button>
                <button onClick={handleAction} className={`flex-1 h-20 rounded-[2rem] ${gateway?.color} font-black uppercase tracking-widest text-white shadow-2xl shadow-slate-900/40 hover:opacity-90 transition-all text-[10px]`}>Confirm & Send</button>
             </div>
          </div>
        )}

        {/* ─── Mode: BILL_PAY ─── */}
        {mode === 'BILL_PAY' && step === 1 && (
          <div className="flex-1 p-12 space-y-10 animate-in fade-in duration-500">
            <div className="space-y-4">
              <label className="text-xs font-black uppercase text-slate-400 tracking-[0.3em] ml-2">Select Utility Node</label>
              <div className="grid grid-cols-3 lg:grid-cols-6 gap-4">
                {BILL_CATEGORIES.map(c => (
                  <button key={c.id} onClick={() => setCategory(c)}
                    className={`h-24 rounded-[1.8rem] border-2 flex flex-col items-center justify-center gap-2 transition-all ${category?.id === c.id ? "bg-slate-900 border-slate-900 text-white shadow-2xl -translate-y-2" : "border-slate-50 bg-slate-50/50 hover:bg-white hover:border-slate-200"}`}>
                    <span className="text-2xl">{c.icon}</span>
                    <span className={`text-[8px] font-black uppercase tracking-widest ${category?.id === c.id ? "text-emerald-300" : "text-slate-400"}`}>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {category && (
               <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="grid sm:grid-cols-2 gap-8">
                     <div className="space-y-4">
                        <label className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] ml-2">{category.label} Provider</label>
                        <select value={provider} onChange={e => setProvider(e.target.value)}
                           className="h-20 w-full rounded-[2rem] border-2 border-slate-50 bg-slate-50 px-8 font-black text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all text-sm appearance-none">
                           <option value="">Choose Provider</option>
                           <option value="Tata Power">Tata Power</option>
                           <option value="Airtel DTH">Airtel DTH</option>
                           <option value="MGL Gas">MGL Gas</option>
                           <option value="Jio Fiber">Jio Fiber</option>
                        </select>
                     </div>
                     <div className="space-y-4">
                        <label className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] ml-2">Consumer No / Service ID</label>
                        <input placeholder="123-456-789" value={consumerNo} onChange={e => setConsumerNo(e.target.value)}
                           className="h-20 w-full rounded-[2rem] border-2 border-slate-50 bg-slate-50 px-8 font-black text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all text-lg" />
                     </div>
                  </div>

                  <div className="space-y-4 max-w-sm mx-auto text-center">
                     <label className="text-xs font-black uppercase text-slate-400 tracking-[0.2em] block">Billed Amount</label>
                     <div className="group relative">
                        <div className="absolute inset-y-0 left-8 flex items-center text-3xl font-black text-slate-300 group-focus-within:text-emerald-500 transition-colors">₹</div>
                        <input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)}
                           className="h-24 w-full rounded-[2.5rem] border-2 border-slate-50 bg-slate-50 px-10 pl-20 font-black text-slate-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-[1rem] focus:ring-emerald-100 transition-all text-4xl tabular-nums text-center" />
                     </div>
                  </div>

                  <button disabled={!amount || !provider || !consumerNo} onClick={() => { setStep(2); setGateway({ label: 'Utility Node', color: 'bg-emerald-600', icon: category.icon, statusMessages: ["Fetching Bill Details", "Authenticating Provider", "Confirming Amount", "Finalizing Settlement"] }); }}
                    className="h-24 w-full rounded-[3rem] bg-emerald-600 font-black uppercase tracking-[0.3em] text-white shadow-2xl shadow-emerald-500/30 transition-all hover:bg-emerald-500 hover:-translate-y-2 active:scale-98 disabled:opacity-50 disabled:grayscale disabled:pointer-events-none text-xs">
                    Fetch & Authenticate Bill
                  </button>
               </div>
            )}

            {!category && (
               <div className="h-64 flex flex-col items-center justify-center text-slate-300 border-2 border-dashed border-slate-100 rounded-[3rem] bg-slate-50/50">
                  <p className="text-xs font-black uppercase tracking-[0.4em]">Select Service Point to Start</p>
               </div>
            )}
          </div>
        )}

        {/* Mode: BILL_PAY Step 2 */}
        {mode === 'BILL_PAY' && step === 2 && (
          <div className="flex-1 flex flex-col items-center justify-center p-12 space-y-10 animate-in zoom-in-95 duration-500">
             <div className="flex flex-col items-center">
                <div className="h-32 w-32 rounded-full bg-white flex items-center justify-center text-6xl shadow-2xl mb-6 ring-8 ring-slate-50">
                   {category.icon}
                </div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">{provider}</h3>
                <p className="mt-2 text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">CONSUMER ID: {consumerNo}</p>
             </div>
             
             <div className="rounded-[3rem] bg-slate-100/50 p-12 flex flex-col items-center border-2 border-white shadow-inner">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 italic">Settlement Total</span>
                <span className="text-6xl font-black text-slate-900 tabular-nums tracking-tighter">{inr(Number(amount))}</span>
             </div>

             <div className="flex gap-6 w-full max-w-md">
                <button onClick={() => setStep(1)} className="flex-1 h-20 rounded-[2rem] border-2 border-slate-100 font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all text-[10px]">Decline</button>
                <button onClick={handleAction} className={`flex-1 h-20 rounded-[2rem] ${gateway.color} font-black uppercase tracking-widest text-white shadow-2xl hover:opacity-90 transition-all text-[10px]`}>Approve & Pay</button>
             </div>
          </div>
        )}

      </div>

      {/* Footer Security */}
      <div className="mt-12 grid grid-cols-3 gap-6 animate-in slide-in-from-bottom-2 duration-1000">
         {[
           { label: 'PCI Compliant', icon: '🛡️' },
           { label: '256-bit SSL', icon: '🔒' },
           { label: 'Fraud Monitor', icon: '🚨' }
         ].map(s => (
           <div key={s.label} className="flex flex-col items-center gap-2">
              <span className="text-xl drop-shadow-sm">{s.icon}</span>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">{s.label}</span>
           </div>
         ))}
      </div>
      
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) skewX(12deg); }
          100% { transform: translateX(200%) skewX(12deg); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
