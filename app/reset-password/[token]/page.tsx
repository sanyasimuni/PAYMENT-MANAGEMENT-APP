"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { 
  Lock, 
  Eye, 
  EyeOff, 
  Shield, 
  CheckCircle2, 
  Circle, 
  ArrowLeft,
  ShieldCheck,
  Gauge,
  BarChart3,
  Building2
} from "lucide-react";

export default function ResetPasswordPage() {
  const params = useParams<{ token?: string | string[] }>();
  const rawToken = params?.token;
  const token = Array.isArray(rawToken) ? rawToken[0] : rawToken ?? "";

  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");

  const requirements = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "Includes an uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Includes a number", ok: /[0-9]/.test(password) },
    { label: "Includes a special character", ok: /[^A-Za-z0-9]/.test(password) }
  ];

  const handleReset = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!event.currentTarget.reportValidity()) return;

    if (!token) {
      setError("Invalid or expired reset link.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const nextPassword = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirm_password") ?? "");
    if (nextPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsBusy(true);
    try {
      const res = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password: nextPassword })
      });
      let json;
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok) {
        setError(json?.error ?? "Reset failed. Your link may have expired.");
        return;
      }
      router.push("/login?reset=success");
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="min-h-dvh flex bg-white font-sans selection:bg-blue-200">
      
      {/* LEFT PANEL - FORM */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 lg:p-12 relative bg-[#FDFDFE]">
        <div className="w-full max-w-[420px] mx-auto relative flex flex-col h-full">

          {/* BRAND */}
          <div className="absolute top-0 left-0 pt-8 w-full flex justify-start">
             <h1 className="text-[14px] font-black tracking-widest text-[#051329] uppercase">SOVEREIGN LEDGER</h1>
          </div>

          <div className="flex-1 flex flex-col justify-center mt-24 lg:mt-0">
             <h2 className="text-[28px] lg:text-[32px] font-bold text-[#051329] tracking-tight leading-tight mb-2">Reset Password</h2>
             <p className="text-[#5B6B7C] text-sm lg:text-[15px] font-medium leading-snug mb-10 pr-6">
               Secure your account with a new administrative-grade passphrase.
             </p>

             <form onSubmit={handleReset} className="flex flex-col gap-5">
               {/* Input 1 */}
               <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-bold tracking-[0.15em] text-[#5B6B7C] uppercase">New Password</label>
                 <div className="relative flex items-center bg-[#F1F3F5] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/30 transition-all shadow-inner border border-[#E5E7EB]/50 h-14">
                    <div className="pl-4 pr-3 text-[#5B6B7C]/80">
                      <Lock size={18} strokeWidth={2.5} />
                    </div>
                    <input 
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      className="flex-1 bg-transparent py-4 text-[#051329] font-black placeholder:text-[#A1AAB5] outline-none text-base tracking-[0.3em]"
                      placeholder="••••••••••••"
                    />
                    <button type="button" onClick={() => setShowPassword(p => !p)} className="px-4 text-[#A1AAB5] hover:text-[#051329] transition-colors focus:outline-none">
                      {showPassword ? <Eye size={18} strokeWidth={2.5} /> : <EyeOff size={18} strokeWidth={2.5} />}
                    </button>
                 </div>
               </div>

               {/* Input 2 */}
               <div className="flex flex-col gap-2">
                 <label className="text-[10px] font-bold tracking-[0.15em] text-[#5B6B7C] uppercase">Confirm New Password</label>
                 <div className="relative flex items-center bg-[#F1F3F5] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/30 transition-all shadow-inner border border-[#E5E7EB]/50 h-14">
                    <div className="pl-4 pr-3 text-[#5B6B7C]/80">
                      <Lock size={18} strokeWidth={2.5} />
                    </div>
                    <input 
                      name="confirm_password"
                      type={showConfirm ? "text" : "password"}
                      required
                      className="flex-1 bg-transparent py-4 text-[#051329] font-black placeholder:text-[#A1AAB5] outline-none text-base tracking-[0.3em]"
                      placeholder="••••••••••••"
                    />
                    <button type="button" onClick={() => setShowConfirm(p => !p)} className="px-4 text-[#A1AAB5] hover:text-[#051329] transition-colors focus:outline-none">
                      {showConfirm ? <Eye size={18} strokeWidth={2.5} /> : <EyeOff size={18} strokeWidth={2.5} />}
                    </button>
                 </div>
               </div>

               {error && (
                  <div className="px-4 py-3 bg-rose-50 text-rose-700 text-xs font-bold border border-rose-100 rounded-xl flex items-center gap-2">
                    <Circle size={14} className="text-rose-500 fill-rose-100" />
                    {error}
                  </div>
               )}

               {/* Validation Requirements */}
               <div className="bg-[#F8F9FA] border border-[#E5E7EB] rounded-2xl p-6 mt-1 shadow-[0_2px_10px_rgba(0,0,0,0.01)]">
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#3b4b60] mb-4">Password Requirements</p>
                  <div className="flex flex-col gap-3">
                     {requirements.map((req, i) => (
                        <div key={i} className="flex items-center gap-3">
                           {req.ok ? (
                              <CheckCircle2 size={16} fill="#051329" className="text-white" strokeWidth={1} />
                           ) : (
                              <Circle size={16} className="text-[#adb5bd]" strokeWidth={2} />
                           )}
                           <span className={`text-[12px] font-semibold ${req.ok ? 'text-[#051329]' : 'text-[#6c757d]'}`}>{req.label}</span>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Submission */}
               <button 
                 type="submit" 
                 disabled={isBusy}
                 className="w-full bg-[#051329] hover:bg-[#0a2046] text-white rounded-xl h-14 flex items-center justify-center gap-3 transition-transform hover:scale-[1.01] active:scale-[0.99] mt-3 disabled:opacity-70 group shadow-lg shadow-[#051329]/10"
               >
                  <span className="font-bold text-[13px] tracking-wide">Reset Password</span>
                  <Shield size={16} fill="white" className="text-[#051329] group-hover:scale-110 transition-transform" strokeWidth={1} />
               </button>

             </form>
          </div>

          {/* Return link */}
          <div className="absolute bottom-0 left-0 pb-8 w-full flex justify-center">
             <Link href="/login" className="flex items-center gap-2 text-[10px] font-bold text-[#5B6B7C] hover:text-[#051329] transition-colors uppercase tracking-[0.15em]">
                <ArrowLeft size={14} strokeWidth={2.5} />
                Back to Login
             </Link>
          </div>

        </div>
      </div>

      {/* RIGHT PANEL - BRANDING */}
      <div className="hidden lg:flex flex-1 relative bg-[#051329] overflow-hidden flex-col justify-between p-12 lg:p-20 border-l border-[#0a2046]">
        {/* Subtle glow / wave effect mimicking the reference */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-[#061834] to-[#040e1f] pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute top-20 right-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative z-10 max-w-lg mt-8">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#A1AAB5] mb-5">System Architecture</h3>
          <h2 className="text-5xl font-black text-white tracking-tight leading-[1.1] mb-6">
            PRECISION<br/>ENGINEERED
          </h2>
          <p className="text-base text-blue-100/70 font-medium leading-relaxed max-w-sm">
            Our sovereign infrastructure provides real-time transaction reconciliation and institutional-grade custody for global digital assets.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-4 max-w-lg mt-12 mb-auto">
          
          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex flex-col justify-between aspect-[4/3] relative overflow-hidden group hover:bg-white/[0.06] transition-colors shadow-2xl shadow-black/20">
            <div>
               <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#A1AAB5] mb-1">Security Standard</p>
               <p className="text-2xl font-black text-white mt-2 tracking-tight">AES-<br/>256</p>
            </div>
            <ShieldCheck className="text-blue-500/80 absolute bottom-6 right-6 group-hover:scale-110 transition-transform" size={24} strokeWidth={2} />
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex flex-col justify-between aspect-[4/3] relative overflow-hidden group hover:bg-white/[0.06] transition-colors shadow-2xl shadow-black/20">
            <div>
               <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#A1AAB5] mb-1">Network Latency</p>
               <p className="text-2xl font-black text-white mt-2 tracking-tight flex items-baseline gap-1">&lt;50ms</p>
            </div>
            <Gauge className="text-blue-500/80 absolute bottom-6 right-6 group-hover:scale-110 transition-transform" size={24} strokeWidth={2} />
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex flex-col justify-between aspect-[4/3] relative overflow-hidden group hover:bg-white/[0.06] transition-colors shadow-2xl shadow-black/20">
            <div>
               <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#A1AAB5] mb-1">SLA Uptime</p>
               <p className="text-2xl font-black text-white mt-2 tracking-tight">99.99<span className="text-sm font-bold ml-0.5">%</span></p>
            </div>
            <BarChart3 className="text-blue-500/80 absolute bottom-6 right-6 group-hover:scale-110 transition-transform" size={24} strokeWidth={2} />
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex flex-col justify-between aspect-[4/3] relative overflow-hidden group hover:bg-white/[0.06] transition-colors shadow-2xl shadow-black/20">
            <div>
               <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[#A1AAB5] mb-1">Banking Tier</p>
               <p className="text-2xl font-black text-white mt-2 tracking-tight">40+<br/>Banks</p>
            </div>
            <Building2 className="text-blue-500/80 absolute bottom-6 right-6 group-hover:scale-110 transition-transform" size={24} strokeWidth={2} />
          </div>

        </div>

        <div className="relative z-10 flex items-center gap-5 mt-12 pr-4">
          <div className="flex -space-x-3 isolate">
            <img src="https://i.pravatar.cc/100?img=11" className="w-[42px] h-[42px] rounded-full border-2 border-[#051329] bg-slate-800 z-30" alt="Inst 1" />
            <img src="https://i.pravatar.cc/100?img=68" className="w-[42px] h-[42px] rounded-full border-2 border-[#051329] bg-slate-800 z-20" alt="Inst 2" />
            <img src="https://i.pravatar.cc/100?img=33" className="w-[42px] h-[42px] rounded-full border-2 border-[#051329] bg-slate-800 z-10" alt="Inst 3" />
          </div>
          <div>
            <p className="text-[8px] uppercase tracking-[0.15em] text-[#A1AAB5] font-black mb-0.5">Trusted By</p>
            <p className="text-[11px] font-black uppercase tracking-[0.1em] text-white">Global Institutions</p>
          </div>
        </div>

      </div>
    
    </div>
  );
}
