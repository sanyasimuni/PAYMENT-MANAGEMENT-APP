"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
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

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M19 12H5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m12 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-16 w-16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 4 12 14.01l-3-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ForgotPasswordPage() {
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [debugResetUrl, setDebugResetUrl] = useState<string | null>(null);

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
        @keyframes lock-float {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50%       { transform: translateY(-10px) rotate(2deg); }
        }
        @keyframes success-pop {
          0%   { opacity:0; transform: scale(0.6); }
          70%  { transform: scale(1.08); }
          100% { opacity:1; transform: scale(1); }
        }
        .orb-1 { animation: orb-drift-1 14s ease-in-out infinite; }
        .orb-2 { animation: orb-drift-2 18s ease-in-out infinite; }
        .orb-3 { animation: orb-drift-3 11s ease-in-out infinite; }
        .anim-logo  { animation: logo-pop      0.5s cubic-bezier(.34,1.56,.64,1) both; }
        .anim-nav   { animation: slide-up-fade 0.5s 0.1s ease both; }
        .anim-illus { animation: slide-up-fade 0.6s 0.15s ease both; }
        .anim-badge { animation: slide-up-fade 0.5s 0.20s ease both; }
        .anim-title { animation: slide-up-fade 0.5s 0.27s ease both; }
        .anim-sub   { animation: slide-up-fade 0.5s 0.34s ease both; }
        .anim-card  { animation: slide-up-fade 0.6s 0.40s ease both; }
        .anim-f1    { animation: slide-up-fade 0.5s 0.50s ease both; }
        .anim-f2    { animation: slide-up-fade 0.5s 0.58s ease both; }
        .anim-f3    { animation: slide-up-fade 0.5s 0.66s ease both; }
        .lock-float { animation: lock-float 4s ease-in-out infinite; }
        .success-pop { animation: success-pop 0.5s cubic-bezier(.34,1.56,.64,1) both; }
      `}</style>

      <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30">

        {/* Animated orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="orb-1 absolute -top-32 -left-32 h-[520px] w-[520px] rounded-full bg-blue-400/10 blur-[100px]" />
          <div className="orb-2 absolute -bottom-40 -right-40 h-[580px] w-[580px] rounded-full bg-indigo-400/10 blur-[110px]" />
          <div className="orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[380px] rounded-full bg-blue-200/8 blur-[90px]" />
        </div>

        {/* Header */}
        <header className="relative z-10 border-b border-slate-200/60 bg-white/60 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="anim-logo inline-flex items-center gap-3 no-underline">
              <Logo className="h-9 w-9" />
              <span className="text-sm font-semibold text-slate-900">UNITRAPAY</span>
            </Link>
            <Link
              href="/signup"
              className="anim-nav inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 no-underline backdrop-blur-sm transition hover:bg-slate-50 hover:border-slate-300"
            >
              Create Account
            </Link>
          </div>
        </header>

        {/* Main */}
        <main className="relative z-10 flex min-h-[calc(100dvh-73px)] items-start justify-center px-4 py-12 sm:px-6 lg:px-8">
          <div className="w-full max-w-md">

            {/* Illustration */}
            <div className="anim-illus mb-8 flex justify-center">
              <div className="relative">
                {/* Glow ring */}
                <div className="absolute inset-0 rounded-full bg-blue-400/20 blur-2xl scale-125" />
                <div className="lock-float relative z-10 flex h-28 w-28 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-500 to-indigo-600 shadow-2xl shadow-blue-500/40">
                  {/* Lock SVG */}
                  <svg viewBox="0 0 48 48" className="h-14 w-14" fill="none">
                    <rect x="8" y="22" width="32" height="22" rx="5" fill="white" fillOpacity="0.95"/>
                    <path d="M16 22V16a8 8 0 0 1 16 0v6" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="24" cy="33" r="3.5" fill="#3b82f6"/>
                    <line x1="24" y1="36.5" x2="24" y2="40" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8 text-center">
              <p className="anim-badge inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-600" />
                Account Recovery
              </p>
              <h1 className="anim-title mt-5 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                Forgot <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Password?</span>
              </h1>
              <p className="anim-sub mt-3 text-base text-slate-500 font-medium">
                Enter your email and we'll send you a secure reset link.
              </p>
            </div>

            {/* Card */}
            <div className="anim-card relative overflow-hidden rounded-3xl border border-white/80 bg-white/80 p-8 shadow-2xl shadow-blue-900/8 backdrop-blur-2xl">
              {/* Gradient accent bar */}
              <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-400" />

              {sent ? (
                /* Success state */
                <div className="flex flex-col items-center gap-5 py-4 text-center">
                  <div className="success-pop text-emerald-500">
                    <CheckCircleIcon />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900">Check Your Email</h2>
                    <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                      If an account exists, a password reset link has been sent. Check your inbox (and spam folder).
                    </p>
                  </div>
                  {debugResetUrl && (
                    <div className="w-full rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-left text-xs font-bold text-emerald-900">
                      <p className="mb-1 text-[10px] uppercase tracking-widest">Debug Reset Link</p>
                      <a className="break-all font-mono text-emerald-700 underline decoration-emerald-300" href={debugResetUrl}>
                        {debugResetUrl}
                      </a>
                    </div>
                  )}
                  <Link
                    href="/login"
                    className="mt-2 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-3 text-xs font-black uppercase tracking-widest text-slate-700 no-underline transition hover:bg-slate-100 hover:scale-[1.02]"
                  >
                    <ArrowLeftIcon />
                    Back to Login
                  </Link>
                </div>
              ) : (
                /* Form state */
                <form
                  className="grid gap-5"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    if (!form.reportValidity()) return;
                    const formData = new FormData(form);
                    const identifier = String(formData.get("identifier") ?? "");
                    setIsBusy(true);
                    setMessage(null);
                    setDebugResetUrl(null);
                    try {
                      const res = await fetch("/api/auth/password/forgot", {
                        method: "POST",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ identifier }),
                      });
                      let json;
                      try {
                        json = await res.json();
                      } catch {
                        json = {};
                      }
                      if (json?.debugResetUrl) setDebugResetUrl(String(json.debugResetUrl));
                      setMessage("If the account exists, a reset link was sent.");
                      setSent(true);
                      form.reset();
                    } finally {
                      setIsBusy(false);
                    }
                  }}
                >
                  <div className="anim-f1">
                    <FormField
                      label="Email or Phone"
                      name="identifier"
                      type="text"
                      placeholder="name@company.com or +91…"
                      autoComplete="username"
                      required
                      disabled={isBusy}
                      icon={<MailIcon />}
                    />
                  </div>

                  <div className="anim-f2 mt-1">
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="group relative h-14 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-500/30 transition hover:shadow-blue-500/50 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
                    >
                      <span className="relative z-10">
                        {isBusy ? "Sending Reset Link…" : "Send Reset Link"}
                      </span>
                      <div className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-500 group-hover:translate-x-[100%]" />
                    </button>
                  </div>

                  {message && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-xs font-medium text-slate-600 text-center">
                      {message}
                    </div>
                  )}

                  <div className="anim-f3 flex items-center justify-center">
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 no-underline transition hover:text-blue-600"
                    >
                      <ArrowLeftIcon />
                      Back to Login
                    </Link>
                  </div>
                </form>
              )}
            </div>

            {/* Trust badges */}
            <div className="mt-8 flex items-center justify-center gap-6 opacity-50">
              {["🔒 256-bit SSL", "🛡️ GDPR Ready", "⚡ 99.99% Uptime"].map((b) => (
                <span key={b} className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{b}</span>
              ))}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 border-t border-slate-200/60 bg-white/40 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 text-sm text-slate-400 sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} UNITRAPAY</p>
            <div className="flex items-center gap-4 text-xs">
              {["Help Center", "Twitter", "GitHub"].map((link) => (
                <a key={link} href="#" className="no-underline hover:text-slate-700 transition-colors">{link}</a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
