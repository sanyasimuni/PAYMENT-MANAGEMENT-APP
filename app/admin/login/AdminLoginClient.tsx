"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/Logo";
import FormField from "@/components/FormField";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 6h16v12H4z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 11V8a5 5 0 0 1 10 0v3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11h12v10H6z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AdminLoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <>
      <style>{`
        @keyframes orb-drift-1 {
          0%, 100% { transform: translate(0,0) scale(1); }
          33%       { transform: translate(40px,-30px) scale(1.08); }
          66%       { transform: translate(-20px,20px) scale(0.95); }
        }
        @keyframes orb-drift-2 {
          0%, 100% { transform: translate(0,0) scale(1); }
          33%       { transform: translate(-30px,40px) scale(1.05); }
          66%       { transform: translate(25px,-25px) scale(0.97); }
        }
        @keyframes orb-drift-3 {
          0%, 100% { transform: translate(0,0) scale(1); }
          50%       { transform: translate(-20px,-35px) scale(1.1); }
        }
        @keyframes slide-up-fade {
          from { opacity:0; transform:translateY(24px); }
          to   { opacity:1; transform:translateY(0);   }
        }
        @keyframes logo-pop {
          0%  { opacity:0; transform:scale(0.7); }
          70% { transform:scale(1.06); }
          100%{ opacity:1; transform:scale(1); }
        }
        @keyframes shield-pulse {
          0%, 100% { transform: translateY(0) scale(1); filter: drop-shadow(0 0 18px rgba(99,102,241,0.35)); }
          50%       { transform: translateY(-8px) scale(1.03); filter: drop-shadow(0 0 28px rgba(99,102,241,0.55)); }
        }
        @keyframes scan-line {
          0%   { opacity: 0; transform: translateY(-100%); }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { opacity: 0; transform: translateY(100%); }
        }
        .orb-1 { animation: orb-drift-1 14s ease-in-out infinite; }
        .orb-2 { animation: orb-drift-2 18s ease-in-out infinite; }
        .orb-3 { animation: orb-drift-3 11s ease-in-out infinite; }
        .anim-logo   { animation: logo-pop      0.5s cubic-bezier(.34,1.56,.64,1) both; }
        .anim-nav    { animation: slide-up-fade 0.5s 0.10s ease both; }
        .anim-shield { animation: slide-up-fade 0.6s 0.15s ease both; }
        .anim-badge  { animation: slide-up-fade 0.5s 0.22s ease both; }
        .anim-title  { animation: slide-up-fade 0.5s 0.29s ease both; }
        .anim-sub    { animation: slide-up-fade 0.5s 0.36s ease both; }
        .anim-card   { animation: slide-up-fade 0.6s 0.42s ease both; }
        .anim-f1     { animation: slide-up-fade 0.5s 0.52s ease both; }
        .anim-f2     { animation: slide-up-fade 0.5s 0.60s ease both; }
        .anim-f3     { animation: slide-up-fade 0.5s 0.68s ease both; }
        .anim-f4     { animation: slide-up-fade 0.5s 0.76s ease both; }
        .shield-float { animation: shield-pulse 4s ease-in-out infinite; }
        .scan-line    { animation: scan-line 3s 1.2s ease-in-out infinite; }
      `}</style>

      <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950">

        {/* Animated orbs — dark theme */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="orb-1 absolute -top-32 -left-32 h-[540px] w-[540px] rounded-full bg-indigo-600/10 blur-[110px]" />
          <div className="orb-2 absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[120px]" />
          <div className="orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-violet-500/8 blur-[100px]" />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "40px 40px"
          }} />
        </div>

        {/* Header */}
        <header className="relative z-10 border-b border-white/5 bg-white/5 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="anim-logo inline-flex items-center gap-3 no-underline">
              <Logo className="h-9 w-9" />
              <span className="text-sm font-semibold text-white/90">UNITRAPAY</span>
            </Link>
            <Link
              href="/"
              className="anim-nav inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white/70 no-underline backdrop-blur-sm transition hover:bg-white/10 hover:text-white"
            >
              ← Back to Site
            </Link>
          </div>
        </header>

        {/* Main */}
        <main className="relative z-10 flex min-h-[calc(100dvh-73px)] items-start justify-center px-4 py-12 sm:px-6 lg:px-8">
          <div className="w-full max-w-md">

            {/* Shield illustration */}
            <div className="anim-shield mb-8 flex justify-center">
              <div className="relative">
                {/* Outer glow ring */}
                <div className="absolute inset-0 scale-125 rounded-full bg-indigo-500/20 blur-2xl" />
                {/* Shield container */}
                <div className="shield-float relative z-10 flex h-28 w-28 items-center justify-center">
                  {/* Scan line effect */}
                  <div className="scan-line absolute inset-0 z-20 overflow-hidden rounded-full">
                    <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-indigo-400/80 to-transparent" />
                  </div>
                  <svg viewBox="0 0 80 80" className="h-28 w-28" fill="none">
                    {/* Shield body */}
                    <path
                      d="M40 6 L68 18 L68 38 C68 55 55 67 40 74 C25 67 12 55 12 38 L12 18 Z"
                      fill="url(#shield-grad)"
                      stroke="rgba(129,140,248,0.6)"
                      strokeWidth="1.5"
                    />
                    {/* Inner shield highlight */}
                    <path
                      d="M40 14 L62 24 L62 40 C62 53 51 63 40 68 C29 63 18 53 18 40 L18 24 Z"
                      fill="url(#shield-inner)"
                      opacity="0.5"
                    />
                    {/* Lock icon centered in shield */}
                    <rect x="30" y="40" width="20" height="15" rx="3" fill="white" fillOpacity="0.95"/>
                    <path d="M34 40V35.5a6 6 0 0 1 12 0V40" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                    <circle cx="40" cy="47" r="2" fill="#6366f1"/>
                    {/* Stars / sparkles */}
                    <circle cx="20" cy="20" r="1.5" fill="rgba(167,139,250,0.8)"/>
                    <circle cx="60" cy="15" r="1" fill="rgba(129,140,248,0.6)"/>
                    <circle cx="65" cy="55" r="1.5" fill="rgba(167,139,250,0.5)"/>
                    <defs>
                      <linearGradient id="shield-grad" x1="12" y1="6" x2="68" y2="74" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#4f46e5"/>
                        <stop offset="100%" stopColor="#3730a3"/>
                      </linearGradient>
                      <linearGradient id="shield-inner" x1="18" y1="14" x2="62" y2="68" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="white" stopOpacity="0.3"/>
                        <stop offset="100%" stopColor="white" stopOpacity="0"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8 text-center">
              <p className="anim-badge inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">
                <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
                Restricted Access
              </p>
              <h1 className="anim-title mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">
                Admin <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Portal</span>
              </h1>
              <p className="anim-sub mt-3 text-base text-slate-400 font-medium">
                Authorized personnel only. All access is logged.
              </p>
            </div>

            {/* Card */}
            <div className="anim-card relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl">
              {/* Gradient accent bar */}
              <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-400" />

              {/* Error alert */}
              {error === "unauthorized" && (
                <div className="mb-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-5 py-4 text-sm font-medium text-amber-300">
                  ⚠️ You must log in with an admin account.
                </div>
              )}

              <form
                className="grid gap-5"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setMessage(null);
                  if (!e.currentTarget.reportValidity()) return;
                  const formData = new FormData(e.currentTarget);
                  const email = String(formData.get("email") ?? "");
                  const password = String(formData.get("password") ?? "");
                  setIsBusy(true);
                  try {
                    const res = await fetch("/api/auth/login", {
                      method: "POST",
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify({ email, password }),
                    });
                    const json = await res.json().catch(() => ({}));
                    if (!res.ok) { setMessage(json?.error ?? "Login failed."); return; }
                    router.push("/admin");
                    router.refresh();
                  } finally {
                    setIsBusy(false);
                  }
                }}
              >
                <div className="anim-f1">
                  <FormField
                    label="Admin Email"
                    name="email"
                    type="email"
                    placeholder="admin@company.com"
                    autoComplete="email"
                    required
                    disabled={isBusy}
                    icon={<MailIcon />}
                  />
                </div>

                <div className="anim-f2">
                  <FormField
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    disabled={isBusy}
                    icon={<LockIcon />}
                  />
                </div>

                {message && (
                  <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 px-5 py-4 text-xs font-bold text-rose-400 text-center">
                    {message}
                  </div>
                )}

                {/* Submit */}
                <div className="anim-f3 mt-1">
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="group relative h-14 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-xs font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-indigo-500/30 transition hover:shadow-indigo-500/50 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
                  >
                    <span className="relative z-10">
                      {isBusy ? "Authenticating…" : "Access Admin Panel"}
                    </span>
                    <div className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-500 group-hover:translate-x-[100%]" />
                  </button>
                </div>

                {/* Footer links */}
                <div className="anim-f4 mt-2 flex flex-col gap-3 text-center">
                  <p className="text-[10px] font-medium text-slate-500 leading-relaxed">
                    Need to bootstrap an admin? Use{" "}
                    <code className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-indigo-400">
                      /api/admin/bootstrap
                    </code>
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-white/5" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/20">or</span>
                    <div className="h-px flex-1 bg-white/5" />
                  </div>
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-indigo-400 no-underline transition hover:text-indigo-300"
                  >
                    Go to User Login →
                  </Link>
                </div>
              </form>
            </div>

            {/* Security notice */}
            <div className="mt-8 flex items-center justify-center gap-6 opacity-40">
              {["🔒 End-to-End Encrypted", "📋 Full Audit Trail", "🛡️ Role-Based Access"].map((b) => (
                <span key={b} className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{b}</span>
              ))}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-white/5 bg-white/3 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 text-sm text-slate-600 sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} UNITRAPAY — Admin</p>
            <p className="text-xs text-slate-600">Access restricted to authorized accounts</p>
          </div>
        </footer>
      </div>
    </>
  );
}
