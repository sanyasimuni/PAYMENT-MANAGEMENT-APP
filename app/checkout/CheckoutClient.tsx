"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";

declare global {
  interface Window { Razorpay: any; }
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0">
      <path fillRule="evenodd" d="M16.704 5.29a1 1 0 010 1.414l-7.5 7.5a1 1 0 01-1.414 0l-3-3a1 1 0 111.414-1.414L8.5 11.586l6.793-6.793a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  );
}

const PLAN_FEATURES = [
  { icon: "🏦", label: "Unlimited Bank Connections" },
  { icon: "💳", label: "Payment Gateway Integration" },
  { icon: "📦", label: "Bulk CSV & PDF Exports" },
  { icon: "📈", label: "Advanced Analytics & Forecasting" },
  { icon: "📄", label: "Custom Business Reports" },
  { icon: "🎧", label: "Priority 24/7 Support" },
];

const TRUST_ITEMS = [
  { icon: "🔒", label: "256-bit Encryption" },
  { icon: "🏛️", label: "Institutional Grade" },
  { icon: "✅", label: "Verified Transaction" },
];

export default function CheckoutClient() {
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => { 
      if (document.body.contains(script)) {
        document.body.removeChild(script); 
      }
    };
  }, []);

  async function handlePayment() {
    setIsBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/razorpay/order", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "PREMIUM" })
      });
      
      const order = await res.json();
      
      if (res.status === 401) {
        // Redirection for Unauthorized error
        router.push("/login?next=/checkout?plan=business");
        return;
      }

      if (!res.ok) throw new Error(order.error || "Failed to create order");

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "UNITRAPAY",
        description: "Business Pro Subscription",
        order_id: order.id,
        handler: async function (response: any) {
          const verifyRes = await fetch("/api/billing/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verifyRes.ok) { 
            router.push("/billing/success?plan=premium"); 
          }
          else { 
            const verifyData = await verifyRes.json();
            setError(verifyData.error || "Payment verification failed"); 
          }
        },
        prefill: { name: "", email: "", contact: "" },
        theme: { color: "#2563eb" },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <>
      <style>{`
        @keyframes orb-drift-1 {
          0%,100% { transform:translate(0,0) scale(1); }
          33%      { transform:translate(30px,-25px) scale(1.08); }
          66%      { transform:translate(-15px,18px) scale(0.95); }
        }
        @keyframes orb-drift-2 {
          0%,100% { transform:translate(0,0) scale(1); }
          50%      { transform:translate(-25px,30px) scale(1.06); }
        }
        @keyframes slide-up-fade {
          from { opacity:0; transform:translateY(28px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes logo-pop {
          0%  { opacity:0; transform:scale(0.7); }
          70% { transform:scale(1.06); }
          100%{ opacity:1; transform:scale(1); }
        }
        @keyframes card-float {
          0%,100% { transform:translateY(0) rotate(-1deg); }
          50%      { transform:translateY(-14px) rotate(1deg); }
        }
        @keyframes card-float-2 {
          0%,100% { transform:translateY(0) rotate(2deg); }
          50%      { transform:translateY(-10px) rotate(-1deg); }
        }
        @keyframes shimmer-move {
          from { transform:translateX(-100%); }
          to   { transform:translateX(200%); }
        }
        @keyframes pulse-ring {
          0%   { transform:scale(1);   opacity:0.4; }
          100% { transform:scale(1.6); opacity:0; }
        }
        .orb-1  { animation: orb-drift-1 16s ease-in-out infinite; }
        .orb-2  { animation: orb-drift-2 20s ease-in-out infinite; }
        .anim-logo   { animation: logo-pop      0.5s cubic-bezier(.34,1.56,.64,1) both; }
        .anim-nav    { animation: slide-up-fade 0.4s 0.1s ease both; }
        .anim-left   { animation: slide-up-fade 0.7s 0.2s ease both; }
        .anim-right  { animation: slide-up-fade 0.7s 0.35s ease both; }
        .anim-f1     { animation: slide-up-fade 0.5s 0.45s ease both; }
        .anim-f2     { animation: slide-up-fade 0.5s 0.52s ease both; }
        .anim-f3     { animation: slide-up-fade 0.5s 0.59s ease both; }
        .anim-f4     { animation: slide-up-fade 0.5s 0.66s ease both; }
        .card-float  { animation: card-float   6s ease-in-out infinite; }
        .card-float-2{ animation: card-float-2 8s ease-in-out infinite; }
        .shimmer-btn::after {
          content:'';
          position:absolute;
          inset:0;
          background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.18) 50%,transparent 60%);
          animation: shimmer-move 2.4s ease infinite;
        }
        .pulse-ring {
          position:absolute;
          inset:-4px;
          border-radius:50%;
          border:2px solid rgba(37,99,235,0.5);
          animation: pulse-ring 2s ease-out infinite;
        }
      `}</style>

      <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-[#f8faff] via-white to-[#f0f4ff]">
        {/* Background orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="orb-1 absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-blue-400/10 blur-[110px]" />
          <div className="orb-2 absolute -bottom-32 -right-32 h-[500px] w-[500px] rounded-full bg-indigo-400/10 blur-[100px]" />
        </div>

        {/* Header */}
        <header className="relative z-10 border-b border-slate-200/40 bg-white/60 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="anim-logo inline-flex items-center gap-3 no-underline">
              <Logo className="h-9 w-9" />
              <span className="text-sm font-black text-slate-900 tracking-tighter uppercase italic">UNITRAPAY</span>
            </Link>
            <div className="anim-nav flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
              <span className="text-[10px] font-black text-blue-700 uppercase tracking-widest">Enterprise Security Active</span>
            </div>
          </div>
        </header>

        {/* Main two-col layout */}
        <main className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_480px] items-start">

            {/* ── LEFT PANEL ─ illustration + plan details ── */}
            <div className="anim-left flex flex-col gap-10">

              {/* Enhanced Illustration hero card */}
              <div className="relative group overflow-hidden rounded-[3.5rem] bg-slate-950 p-1.5 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.6)] transition-all duration-700 hover:shadow-blue-500/20">
                <div className="relative overflow-hidden rounded-[3.2rem] aspect-[16/10] sm:h-[480px]">
                  {/* The generated premium image */}
                  <img 
                    src="/premium/business_pro_hero.png" 
                    alt="Business Pro Financial Intelligence" 
                    className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-1000 group-hover:scale-110"
                  />
                  
                  {/* Dynamic overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-transparent" />
                  
                  {/* Floating Content */}
                  <div className="absolute inset-x-0 bottom-0 p-12 z-20">
                    <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 backdrop-blur-md mb-6 anim-f1">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
                      <span className="text-[10px] font-black text-blue-300 uppercase tracking-widest">Institutional Architecture</span>
                    </div>
                    
                    <h2 className="text-6xl font-black text-white tracking-tighter mb-4 leading-tight anim-f2">
                      Business <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">Pro</span>
                    </h2>
                    <p className="text-xl text-slate-300 font-medium max-w-lg leading-relaxed anim-f3">
                      The gold standard for high-volume entities and automated financial workflows.
                    </p>
                  </div>

                  {/* Glassmorphic accent cards */}
                  <div className="absolute top-10 right-10 z-10 hidden sm:block">
                    <div className="card-float rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10 p-6 shadow-2xl">
                       <div className="flex items-center gap-4 mb-6">
                         <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl shadow-lg shadow-blue-500/30">💎</div>
                         <div>
                           <div className="h-2.5 w-24 rounded-full bg-white/30 mb-2" />
                           <div className="h-2 w-16 rounded-full bg-white/10" />
                         </div>
                       </div>
                       <div className="space-y-3">
                         <div className="h-1.5 w-full rounded-full bg-white/10" />
                         <div className="h-1.5 w-5/6 rounded-full bg-white/10" />
                       </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* What's included */}
              <div className="rounded-[3rem] border border-slate-200/40 bg-white/70 p-10 backdrop-blur-xl shadow-xl">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-600 mb-8">Premium Capabilities</p>
                <div className="grid gap-6 sm:grid-cols-2">
                  {PLAN_FEATURES.map((f, i) => (
                    <div
                      key={f.label}
                      className="flex items-center gap-4 rounded-[1.5rem] bg-[#f8faff] px-6 py-4 border border-slate-100 transition hover:bg-white hover:border-blue-100 hover:shadow-md"
                      style={{ animation: `slide-up-fade 0.4s ${0.5 + i * 0.07}s ease both` }}
                    >
                      <span className="text-2xl">{f.icon}</span>
                      <span className="text-sm font-black text-slate-700 tracking-tight">{f.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT PANEL ─ payment form ── */}
            <div className="anim-right lg:sticky lg:top-8">
              <div className="relative overflow-hidden rounded-[3rem] border border-white/80 bg-white shadow-2xl shadow-blue-900/5 backdrop-blur-2xl">
                <div className="p-10">
                  {/* Order summary */}
                  <div className="anim-f1 mb-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">Investment Summary</p>
                    <div className="rounded-[2rem] bg-[#1a1f2e] p-8 text-white relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4">
                         <div className="bg-blue-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full">ANNUAL BUNDLE</div>
                      </div>
                      <h3 className="text-3xl font-black mb-1">Business Pro</h3>
                      <p className="text-slate-500 text-xs font-medium">Billed annually at ₹2,388/year</p>
                      
                      <div className="mt-8 flex items-baseline gap-2">
                        <span className="text-5xl font-black text-white">₹199</span>
                        <span className="text-slate-500 font-bold">/month</span>
                      </div>

                      <div className="mt-8 pt-8 border-t border-white/5 space-y-3">
                         {["Unlimited connections", "Advanced forecasting", "Priority 24/7 support"].map(f => (
                           <div key={f} className="flex items-center gap-3">
                             <div className="h-4 w-4 rounded-full bg-blue-500/20 flex items-center justify-center text-[10px] text-blue-400">✓</div>
                             <span className="text-xs font-bold text-slate-400">{f}</span>
                           </div>
                         ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing breakdown */}
                  <div className="anim-f2 mb-10 space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Plan Amount</span>
                      <span className="font-black text-slate-900">₹199.00</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Service Fee</span>
                      <span className="font-black text-slate-900 text-emerald-600">FREE</span>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-black text-slate-900 text-lg">Total Due</span>
                      <span className="text-3xl font-black text-blue-600">₹199.00</span>
                    </div>
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="mb-8 rounded-2xl border border-rose-100 bg-rose-50 px-6 py-4 text-xs font-bold text-rose-600 text-center uppercase tracking-widest">
                      {error}
                    </div>
                  )}

                  {/* Pay button */}
                  <div className="anim-f3">
                    <button
                      onClick={handlePayment}
                      disabled={isBusy}
                      className="shimmer-btn group relative h-20 w-full overflow-hidden rounded-full bg-blue-600 text-sm font-black uppercase tracking-[0.2em] text-white shadow-xl shadow-blue-600/20 transition hover:shadow-blue-600/40 hover:-translate-y-1 active:scale-[0.98] disabled:opacity-60"
                    >
                      {isBusy ? (
                        <span className="flex items-center justify-center gap-4">
                          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4"/>
                            <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                          </svg>
                          Securing Connection...
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-4">
                          Complete Upgrade
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="white" strokeWidth="3">
                            <path d="M5 12h14m-7-7 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Trust badges & Guarantee */}
                  <div className="anim-f4 mt-10 space-y-6">
                    <div className="flex flex-wrap items-center justify-center gap-6">
                      {TRUST_ITEMS.map((t) => (
                        <span key={t.label} className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          <span className="text-base grayscale opacity-50 group-hover:grayscale-0 transition-all">{t.icon}</span>
                          {t.label}
                        </span>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 px-6 py-4 flex items-start gap-3">
                      <span className="text-2xl shrink-0">🛡️</span>
                      <div>
                        <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Money-back Guarantee</p>
                        <p className="text-[10px] text-emerald-700 mt-0.5 leading-relaxed font-medium">
                          Not satisfied? Get a full refund within 7 days, no questions asked.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-slate-200/40 bg-white/40 backdrop-blur-xl mt-10">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} UNITRAPAY — SECURE CHECKOUT GATEWAY</p>
            <div className="flex items-center gap-6">
              {["Privacy", "Terms", "Support"].map((link) => (
                <a key={link} href="#" className="no-underline hover:text-blue-600 transition-colors">{link}</a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
