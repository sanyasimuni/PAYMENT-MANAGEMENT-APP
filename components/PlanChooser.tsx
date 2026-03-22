"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";

type BillingConfig = { stripeEnabled: boolean; devMode: boolean };

export default function PlanChooser({ currentPlan }: { currentPlan: "FREE" | "PREMIUM" }) {
  const [config, setConfig] = useState<BillingConfig | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const premiumDisabled = useMemo(() => currentPlan === "PREMIUM", [currentPlan]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/billing/config")
      .then((r) => r.json())
      .then((json) => {
        if (!mounted) return;
        setConfig({ stripeEnabled: Boolean(json?.stripeEnabled), devMode: Boolean(json?.devMode) });
      })
      .catch(() => {
        if (!mounted) return;
        setConfig({ stripeEnabled: false, devMode: false });
      });
    return () => { mounted = false; };
  }, []);

  async function upgrade() {
    setIsBusy(true);
    setError(null);
    try {
      if (config?.stripeEnabled) {
        const res = await fetch("/api/billing/checkout", { method: "POST" });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json?.url) {
          setError(json?.error ?? "Could not start checkout.");
          return;
        }
        window.location.href = String(json.url);
        return;
      }
      window.location.href = "/checkout?plan=business";
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="mt-12">
      <div className="grid gap-8 lg:grid-cols-2 lg:max-w-5xl lg:mx-auto">
        {/* Free Plan */}
        <Reveal from="left">
          <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-sm flex flex-col h-full hover:shadow-xl transition-shadow duration-500">
            <div className="mb-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">ESSENTIALS</p>
              <h3 className="text-4xl font-black text-slate-900 mb-4">Free Plan</h3>
              <p className="text-slate-500 font-medium line-clamp-2">Perfect for individuals starting their financial tracking journey.</p>
            </div>
            
            <div className="mb-12">
              <div className="flex items-baseline">
                <span className="text-6xl font-black text-slate-900">$0</span>
                <span className="ml-2 text-slate-400 font-bold">/month</span>
              </div>
            </div>

            <ul className="space-y-6 mb-12 flex-1">
              {[
                "1 Bank account",
                "1 UPI connection",
                "100 transactions/month",
                "Basic analytics"
              ].map((point) => (
                <li key={point} className="flex items-center gap-4 text-slate-600 font-medium">
                  <div className="bg-blue-600 rounded-full p-1 border-2 border-blue-600">
                    <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  {point}
                </li>
              ))}
            </ul>

            <Link 
              href="/dashboard"
              className="w-full py-5 rounded-full border-2 border-slate-100 text-slate-500 font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-colors text-center"
            >
              {currentPlan === "FREE" ? "Current Plan" : "Go to Dashboard"}
            </Link>
          </div>
        </Reveal>

        {/* Business Pro */}
        <Reveal from="right" delayMs={100}>
          <div className="bg-[#1a1f2e] rounded-[3rem] p-12 shadow-2xl flex flex-col h-full relative overflow-hidden group">
            <div className="absolute top-8 right-8">
              <div className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-blue-500/20">
                <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                MOST ADVANCED
              </div>
            </div>

            <div className="mb-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">INSTITUTIONAL</p>
              <h3 className="text-4xl font-black text-white mb-4">Business Pro</h3>
              <p className="text-slate-400 font-medium line-clamp-2">The gold standard for high-volume entities and automated workflows.</p>
            </div>
            
            <div className="mb-12">
              <div className="flex items-baseline text-white">
                <span className="text-6xl font-black">₹199</span>
                <span className="ml-2 text-slate-500 font-bold">/month</span>
              </div>
            </div>

            <ul className="space-y-6 mb-12 flex-1 text-slate-300">
              {[
                "Unlimited connections",
                "Payment gateway integration",
                "Bulk CSV exports",
                "Advanced analytics & Forecasting",
                "Custom business reports"
              ].map((point) => (
                <li key={point} className="flex items-center gap-4 font-medium">
                  <div className="bg-[#2a3447] rounded-full p-1">
                    <svg viewBox="0 0 24 24" className="h-3 w-3 text-blue-400" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  {point}
                </li>
              ))}
            </ul>

            <button
              onClick={() => void upgrade()}
              disabled={isBusy || premiumDisabled}
              className="w-full py-5 rounded-full bg-blue-600 text-white font-black text-sm uppercase tracking-widest hover:bg-blue-500 transition-all text-center shadow-lg shadow-blue-600/30 disabled:opacity-50 disabled:grayscale"
            >
              {premiumDisabled ? "System Active 💎" : isBusy ? "Initializing..." : "Upgrade Now"}
            </button>
            {error && <p className="mt-4 text-center text-xs font-bold text-rose-400 uppercase tracking-widest">{error}</p>}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
