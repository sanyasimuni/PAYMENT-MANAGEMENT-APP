"use client";

export const dynamic = "force-dynamic";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const features = [
  { icon: "⚡", label: "Real-time fraud detection" },
  { icon: "📊", label: "Unlimited transaction history" },
  { icon: "🎯", label: "Priority 24/7 support" },
  { icon: "🎨", label: "Custom branding options" },
  { icon: "🔗", label: "Unlimited bank connections" },
  { icon: "📁", label: "CSV & PDF exports" },
];

export default function UpgradeSuccessPage() {
  const router = useRouter();
  const [count, setCount] = useState(5);

  // Countdown auto-redirect to dashboard
  useEffect(() => {
    if (count <= 0) {
      router.push("/dashboard");
      return;
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-6">
      {/* Glow effects */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-indigo-500/15 blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg">
        {/* Success card */}
        <div className="rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm p-8 shadow-2xl text-center">
          {/* Animated checkmark */}
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-emerald-500/30 animate-bounce">
            <svg
              className="h-10 w-10 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">
            You're now Pro! 🎉
          </h1>
          <p className="text-blue-200 mb-2">
            Your payment was successful. Welcome to the{" "}
            <span className="font-semibold text-white">Pro Professional</span> plan.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-4 py-1.5 mb-8">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-widest">
              Subscription Active
            </span>
          </div>

          {/* Features unlocked */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8 text-left">
            <p className="text-xs font-semibold tracking-widest text-blue-300 mb-4 uppercase">
              Features Unlocked
            </p>
            <div className="grid grid-cols-2 gap-2">
              {features.map((f) => (
                <div key={f.label} className="flex items-center gap-2 text-sm text-white/80">
                  <span className="text-base">{f.icon}</span>
                  <span>{f.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment summary */}
          <div className="flex justify-between items-center bg-white/5 rounded-xl px-5 py-3 mb-8 text-sm">
            <span className="text-white/60">Amount paid</span>
            <span className="font-bold text-white text-lg">₹199.00</span>
          </div>

          {/* Actions */}
          <Link
            href="/dashboard"
            className="inline-flex w-full items-center justify-center rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-base h-14 transition-all shadow-lg shadow-blue-600/30 mb-3"
          >
            Go to Dashboard →
          </Link>
          <p className="text-xs text-white/40">
            Auto-redirecting in{" "}
            <span className="font-semibold text-white/60">{count}s</span>
          </p>
        </div>

        {/* Order confirmation note */}
        <p className="mt-4 text-center text-xs text-white/30">
          A confirmation receipt will be sent to your registered email.
        </p>
      </div>
    </div>
  );
}
