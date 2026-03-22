"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/components/NotificationProvider";
import { createTransaction } from "@/app/actions/transaction";
import { 
  Search, 
  Smartphone, 
  Building2, 
  User as UserIcon, 
  Plus, 
  CheckCircle2, 
  Repeat,
  Info,
  ChevronDown,
  Lock,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  AlertCircle
} from "lucide-react";

// ─── Format helper ────────────────────────────────────────────────────────
function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { 
    style: "currency", 
    currency: "USD", 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2 
  }).format(n);
}

// ─── Constants ────────────────────────────────────────────────────────────
const RECENT_CONTACTS = [
  { id: "1", name: "Alexander V.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex", full: "Alexander Vance", handle: "alex.vance@ledger.id", trusted: true },
  { id: "2", name: "Sarah Chen", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah", full: "Sarah Chen", handle: "sarah.c@trust.me", trusted: true },
  { id: "3", name: "Raj Kumar", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raj", full: "Raj Kumar", handle: "raj.k@bhim.in", trusted: false },
  { id: "4", name: "Marcus T.", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus", full: "Marcus Thorne", handle: "m.thorne@global.com", trusted: false },
];

const RECENT_EXCHANGES = [
  { id: "e1", type: "SEND", label: "Consultation", amount: 1250, date: "Oct 12, 2024 • 10:45 AM", status: "success" },
  { id: "e2", type: "RECEIVE", label: "Refund: Tools", amount: 450, date: "Oct 05, 2024 • 02:20 PM", status: "success" },
  { id: "e3", type: "SEND", label: "Equity Split", amount: 12000, date: "Sep 28, 2024 • 11:15 AM", status: "success" },
];

const PRIORITIES = [
  { id: "standard", label: "Standard (1-2 Hours)", fee: 0 },
  { id: "instant", label: "Instant (Real-time)", fee: 1.50 },
  { id: "scheduled", label: "Scheduled (24 Hours)", fee: -0.50 }
];

// ─── Components ───────────────────────────────────────────────────────────

function GatewayTerminal({ amount, to }: { amount: string; to: string }) {
  const [msgIndex, setMsgIndex] = useState(0);
  const messages = ["Connecting to Secure Node", "Syncing Ledger", "Verifying KYC Rail", "Settling Funds"];

  useEffect(() => {
    const interval = setInterval(() => setMsgIndex(v => (v + 1) % messages.length), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/90 backdrop-blur-2xl animate-in fade-in duration-500 rounded-[3rem]">
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full border-4 border-blue-500/20 animate-ping" />
        <div className="relative h-24 w-24 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-2xl">
          <ShieldCheck className="h-12 w-12 animate-pulse" />
        </div>
      </div>
      <h2 className="text-xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Processing Transfer</h2>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{messages[msgIndex]}</p>
      <div className="mt-8 px-6 py-3 bg-slate-50 border border-slate-100 rounded-full">
        <span className="text-sm font-black text-slate-900">{formatCurrency(Number(amount))} → {to}</span>
      </div>
    </div>
  );
}

export default function SendMoneyClient({ user }: { user: any }) {
  const router = useRouter();
  const { addNotification } = useNotifications();
  const [transferMode, setTransferMode] = useState<"MOBILE" | "BANK" | "UPI" | "SELF">("MOBILE");
  const [amount, setAmount] = useState("");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("");
  const [priority, setPriority] = useState(PRIORITIES[0]);
  const [selectedRecipient, setSelectedRecipient] = useState<any>(RECENT_CONTACTS[0]);
  const [accNo, setAccNo] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [bankName, setBankName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleTransfer() {
    if (!amount || Number(amount) <= 0) return;
    setProcessing(true);
    
    // Artificial delay to show premium processing state
    await new Promise(r => setTimeout(r, 4000));
    
    let recipientStr = to;
    if (transferMode === "MOBILE" && selectedRecipient) {
      recipientStr = selectedRecipient.full;
    } else if (transferMode === "BANK") {
      recipientStr = `Bank: ${bankName}, Acc: ${accNo}, IFSC: ${ifsc}`;
    } else if (transferMode === "UPI") {
      recipientStr = `UPI: ${upiId}`;
    } else if (transferMode === "SELF") {
      recipientStr = "Self Transfer";
    }

    const res = await createTransaction({
      userId: user?.id,
      userEmail: user?.email,
      amount: Number(amount),
      recipient: recipientStr,
      type: "SEND",
      method: transferMode === "BANK" ? "Bank Transfer" : transferMode === "UPI" ? "UPI Transfer" : "Rapid Transfer",
      gateway: transferMode === "BANK" ? "External Bank" : "Internal"
    });

    setProcessing(false);
    
    if (res.success) {
      setSuccess(true);
      addNotification("Transfer Initiated", `Successfully sent ${formatCurrency(Number(amount))} to ${selectedRecipient?.full || to}`, "success");
    } else {
      addNotification("Transfer Failed", res.error || "An error occurred", "warning");
    }
  }

  const reset = () => {
    setSuccess(false);
    setAmount("");
    setNote("");
    setAccNo("");
    setIfsc("");
    setBankName("");
    setUpiId("");
    setTo("");
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      {/* Success State */}
      {success && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4">
          <div className="bg-white rounded-[3rem] p-12 max-w-lg w-full text-center space-y-8 animate-in zoom-in-95 duration-500 shadow-2xl">
            <div className="relative h-24 w-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-12 w-12" />
                <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-ping" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Transfer Complete</h1>
              <p className="text-slate-500 mt-2">Funds have been successfully moved through the global network.</p>
            </div>
            <div className="bg-slate-50 rounded-3xl p-8 space-y-4 text-left border border-slate-100">
               <div className="flex justify-between"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Amount</span><span className="text-xl font-black text-slate-900">{formatCurrency(Number(amount))}</span></div>
               <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recipient</span>
                  <span className="text-sm font-bold text-slate-900">
                    {transferMode === "BANK" ? `Acc: ${accNo}` : transferMode === "UPI" ? upiId : (selectedRecipient?.full || to)}
                  </span>
                </div>
               <div className="flex justify-between"><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Priority</span><span className="text-sm font-bold text-slate-900">{priority.label}</span></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={reset} className="h-16 rounded-2xl bg-slate-100 font-black uppercase text-[10px] tracking-widest text-slate-500 hover:bg-slate-200 transition-all">New Transfer</button>
              <button onClick={() => router.push("/dashboard")} className="h-16 rounded-2xl bg-slate-900 font-black uppercase text-[10px] tracking-widest text-white shadow-xl hover:opacity-90 transition-all">Dashboard</button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="grid lg:grid-cols-[1fr_380px] gap-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        
        {/* Left Section: Transfer Controls */}
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Send Money</h1>
              <p className="text-slate-400 text-sm mt-1">Transfer funds securely across your global network.</p>
            </div>
            
            <div className="bg-white rounded-3xl px-8 py-4 flex items-center gap-4 shadow-sm border border-slate-100">
              <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Available Balance</p>
                <h4 className="text-lg font-black text-slate-900 tracking-tight tabular-nums">{formatCurrency(user?.balance ?? 142580.00)}</h4>
              </div>
            </div>
          </div>

          {/* Transfer Interface Body */}
          <div className="bg-white rounded-[3rem] p-8 border border-slate-50 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.06)] relative overflow-hidden">
            {processing && <GatewayTerminal amount={amount} to={selectedRecipient?.full || to} />}

            <div className="space-y-10">
              {/* Quick Actions */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: "MOBILE", label: "To Mobile", icon: Smartphone },
                  { id: "BANK", label: "To Bank", icon: Building2 },
                  { id: "UPI", label: "To UPI ID", icon: Repeat },
                ].map(action => (
                  <button 
                    key={action.id} 
                    onClick={() => setTransferMode(action.id as any)}
                    className={`flex flex-col items-center justify-center gap-3 h-32 rounded-[2rem] border transition-all group ${transferMode === action.id ? 'bg-blue-600 border-blue-600 shadow-xl shadow-blue-500/20 -translate-y-1' : 'bg-slate-50 border-slate-100 hover:border-blue-200'}`}>
                    <div className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-colors ${transferMode === action.id ? 'bg-white text-blue-600' : 'bg-white border border-slate-100 text-slate-400 group-hover:text-blue-600'}`}>
                      <action.icon className="h-6 w-6" />
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${transferMode === action.id ? 'text-white' : 'text-slate-500'}`}>{action.label}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic Inputs Based on Mode */}
              <div className="space-y-6 animate-in fade-in duration-500">
                {transferMode === "MOBILE" && (
                  <>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-6 flex items-center text-slate-400">
                        <Smartphone className="h-5 w-5" />
                      </div>
                      <input 
                        placeholder="Enter Mobile Number"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        className="w-full h-16 rounded-2xl bg-slate-50 border border-slate-100 px-16 font-medium text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all" />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 px-2">
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Recent Contacts</h3>
                        <div className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                      </div>
                      <div className="flex items-center gap-6 overflow-x-auto pb-4 -mx-2 px-2 no-scrollbar">
                        {RECENT_CONTACTS.map(c => (
                          <button key={c.id} onClick={() => setSelectedRecipient(c)}
                            className={`flex flex-col items-center gap-2 min-w-[70px] group transition-all ${selectedRecipient?.id === c.id ? 'scale-110' : 'opacity-60 hover:opacity-100'}`}>
                            <div className="relative">
                              <img src={c.avatar} className={`h-16 w-16 rounded-2xl p-1 border-2 transition-all ${selectedRecipient?.id === c.id ? 'border-blue-500 rotate-6 shadow-lg' : 'border-transparent'}`} />
                              {c.trusted && (
                                <div className="absolute -right-1 -bottom-1 bg-blue-500 text-white rounded-full p-0.5 border-2 border-white">
                                  <ShieldCheck className="h-3 w-3" />
                                </div>
                              )}
                            </div>
                            <span className="text-[10px] font-bold text-slate-900 text-center whitespace-nowrap">{c.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {transferMode === "BANK" && (
                  <div className="grid gap-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Account Number</label>
                        <input 
                          placeholder="00000000000"
                          value={accNo}
                          onChange={(e) => setAccNo(e.target.value)}
                          className="w-full h-16 rounded-2xl bg-slate-50 border border-slate-100 px-6 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 transition-all" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">IFSC Code</label>
                        <input 
                          placeholder="HDFC0001234"
                          value={ifsc}
                          onChange={(e) => setIfsc(e.target.value)}
                          className="w-full h-16 rounded-2xl bg-slate-50 border border-slate-100 px-6 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 transition-all uppercase" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Account Holder Name</label>
                      <input 
                        placeholder="John Doe"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full h-16 rounded-2xl bg-slate-50 border border-slate-100 px-6 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 transition-all" />
                    </div>
                  </div>
                )}

                {transferMode === "UPI" && (
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">UPI ID</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-6 flex items-center text-slate-400">
                        <Repeat className="h-5 w-5" />
                      </div>
                      <input 
                        placeholder="username@upi or name@bank"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full h-16 rounded-2xl bg-slate-50 border border-slate-100 px-16 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 transition-all" />
                    </div>
                  </div>
                )}
              </div>

              {/* Configuration Section */}
              <div className="space-y-8 bg-slate-50/50 rounded-[2.5rem] p-8 border border-slate-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Payment Configuration</h3>
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-[8px] font-black uppercase tracking-widest text-blue-600 border border-blue-100">Secure Link Encrypted</span>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Amount to Transfer</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-6 flex items-center text-xl font-black text-slate-400">$</div>
                      <input 
                        type="number"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full h-16 rounded-2xl bg-white border border-slate-100 px-12 font-black text-xl text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 transition-all tabular-nums" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Transfer Priority</label>
                    <div className="relative cursor-pointer">
                      <div className="w-full h-16 rounded-2xl bg-white border border-slate-100 px-6 flex items-center justify-between group">
                        <span className="font-bold text-slate-900 text-sm">{priority.label}</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <div className="absolute top-full mt-2 w-full bg-white rounded-2xl border border-slate-100 shadow-2xl z-10 hidden">
                         {PRIORITIES.map(p => (
                           <div key={p.id} onClick={() => setPriority(p)} className="px-6 py-4 hover:bg-slate-50 transition-colors text-sm font-bold text-slate-900 border-b border-slate-50 last:border-0 cursor-pointer">
                             {p.label}
                           </div>
                         ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Note (Optional)</label>
                  <textarea 
                    placeholder="Brief description of the transfer..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full h-24 rounded-2xl bg-white border border-slate-100 p-6 font-medium text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 transition-all resize-none text-sm" />
                </div>

                <button 
                  disabled={
                    !amount || processing || 
                    (transferMode === "MOBILE" && !to && !selectedRecipient) ||
                    (transferMode === "BANK" && (!accNo || !ifsc || !bankName)) ||
                    (transferMode === "UPI" && !upiId)
                  }
                  onClick={handleTransfer}
                  className="w-full h-16 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest text-[11px] hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-500/30 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-40 disabled:grayscale disabled:pointer-events-none">
                  Initiate Transfer
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section: Sidebar / Recipient Summary */}
        <div className="space-y-6">
          {/* Active Recipient Card */}
          <div className="bg-indigo-600 rounded-[3rem] p-8 text-white space-y-8 relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 p-8 opacity-10">
                <ShieldCheck className="h-40 w-40" />
             </div>
             <div className="flex items-center gap-6 relative">
                <img src={selectedRecipient?.avatar} className="h-24 w-24 rounded-[1.5rem] border-4 border-white/20 p-1" />
                <div>
                   <h2 className="text-2xl font-black tracking-tight">{selectedRecipient?.full}</h2>
                   <p className="text-white/60 font-medium text-sm">{selectedRecipient?.handle}</p>
                   <div className="mt-4 flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full w-fit border border-white/10">
                      <Lock className="h-3 w-3 text-emerald-400" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Trusted Recipient</span>
                   </div>
                </div>
             </div>
          </div>

          {/* Recent Exchanges */}
          <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-sm space-y-6">
             <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Recent Exchanges</h3>
                <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View All</button>
             </div>
             
             <div className="space-y-4">
                {RECENT_EXCHANGES.map(ex => (
                  <div key={ex.id} className="flex items-center justify-between group cursor-pointer p-4 rounded-2xl hover:bg-slate-50 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${ex.type === 'SEND' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                        <TrendingUp className={`h-5 w-5 ${ex.type === 'SEND' ? 'rotate-45' : 'rotate-180'}`} />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-900">{ex.label}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">{ex.date}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-black tabular-nums ${ex.type === 'SEND' ? 'text-slate-900' : 'text-emerald-600'}`}>
                      {ex.type === 'SEND' ? '-' : '+'}{formatCurrency(ex.amount)}
                    </span>
                  </div>
                ))}
             </div>
          </div>

          {/* Institutional Insight */}
          <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100">
             <div className="flex items-center gap-2 mb-4">
                <Info className="h-4 w-4 text-slate-400" />
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Institutional Insight</h3>
             </div>
             <p className="text-xs font-bold text-slate-600 leading-relaxed italic">
                "You typically transfer an average of <span className="text-blue-600 font-black">$4,200</span> per month to this recipient. This represents <span className="text-slate-900 font-black">3%</span> of your monthly expenditure."
             </p>
          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="mt-16 flex flex-col md:flex-row justify-between items-center gap-8 border-t border-slate-100 pt-12">
        <div className="flex items-center gap-4 text-slate-400">
          <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Azure Ledger</span>
          <span className="text-[10px] font-medium">© 2024 Azure Ledger Financial. All rights reserved. Member FDIC.</span>
        </div>
        <div className="flex gap-8">
          {['Privacy Policy', 'Terms of Service', 'Security', 'Status'].map(link => (
            <a key={link} href="#" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">{link}</a>
          ))}
        </div>
      </div>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
