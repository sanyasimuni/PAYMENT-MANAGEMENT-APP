"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import FormField from "@/components/FormField";
import Logo from "@/components/Logo";

type Mode = "password" | "otp";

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

function HashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 9h16" strokeLinecap="round" />
      <path d="M4 15h16" strokeLinecap="round" />
      <path d="M10 3 8 21" strokeLinecap="round" />
      <path d="M16 3 14 21" strokeLinecap="round" />
    </svg>
  );
}

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = useMemo(() => searchParams.get("next") ?? "/dashboard", [searchParams]);
  const error = searchParams.get("error");
  const reset = searchParams.get("reset");
  const signup = searchParams.get("signup");

  const [mode, setMode] = useState<Mode>("password");
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  async function onPasswordSubmit(form: HTMLFormElement) {
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    setIsBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      let json;
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok) { setMessage(json?.error ?? "Login failed."); return; }
      router.push(returnTo);
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  }

  async function onOtpRequest(identifier: string) {
    setIsBusy(true);
    setMessage(null);
    setDebugOtp(null);
    try {
      const res = await fetch("/api/auth/otp/request", {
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
      if (!res.ok) { setMessage(json?.error ?? "Could not send OTP."); return; }
      if (json?.debugOtp) setDebugOtp(String(json.debugOtp));
      setMessage("OTP sent. (Demo mode shows OTP below when AUTH_DEBUG=true.)");
    } finally {
      setIsBusy(false);
    }
  }

  async function onOtpVerify(form: HTMLFormElement) {
    const formData = new FormData(form);
    const identifier = String(formData.get("identifier") ?? "");
    const otp = String(formData.get("otp") ?? "");
    setIsBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier, otp }),
      });
      let json;
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok) { setMessage(json?.error ?? "OTP verification failed."); return; }
      router.push(returnTo);
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  }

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
        .orb-1 { animation: orb-drift-1 14s ease-in-out infinite; }
        .orb-2 { animation: orb-drift-2 18s ease-in-out infinite; }
        .orb-3 { animation: orb-drift-3 11s ease-in-out infinite; }
        .anim-logo   { animation: logo-pop      0.5s cubic-bezier(.34,1.56,.64,1) both; }
        .anim-nav    { animation: slide-up-fade 0.5s 0.1s ease both; }
        .anim-badge  { animation: slide-up-fade 0.5s 0.15s ease both; }
        .anim-title  { animation: slide-up-fade 0.5s 0.22s ease both; }
        .anim-sub    { animation: slide-up-fade 0.5s 0.30s ease both; }
        .anim-card   { animation: slide-up-fade 0.6s 0.36s ease both; }
        .anim-f1     { animation: slide-up-fade 0.5s 0.44s ease both; }
        .anim-f2     { animation: slide-up-fade 0.5s 0.52s ease both; }
        .anim-f3     { animation: slide-up-fade 0.5s 0.60s ease both; }
        .anim-f4     { animation: slide-up-fade 0.5s 0.67s ease both; }
        .anim-f5     { animation: slide-up-fade 0.5s 0.74s ease both; }
        .mode-pill-active {
          background: white;
          box-shadow: 0 1px 4px rgba(0,0,0,0.08);
          color: #2563eb;
        }
        .field-fc { transition: border-color 0.2s, box-shadow 0.2s; }
        .field-fc:focus-within { border-color:#3b82f6; box-shadow:0 0 0 4px rgba(59,130,246,0.12); }
      `}</style>

      <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30">

        {/* Animated orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="orb-1 absolute -top-32 -left-32 h-[560px] w-[560px] rounded-full bg-blue-400/10 blur-[100px]" />
          <div className="orb-2 absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-400/10 blur-[110px]" />
          <div className="orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-blue-200/8 blur-[90px]" />
        </div>

        {/* Header */}
        <header className="relative z-10 border-b border-slate-200/60 bg-white/60 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="anim-logo inline-flex items-center gap-3 no-underline">
              <Logo className="h-9 w-9" />
              <span className="text-sm font-semibold text-slate-900">UNITRAPAY</span>
            </Link>
            <Link
              href={`/signup${returnTo ? `?next=${encodeURIComponent(returnTo)}` : ""}`}
              className="anim-nav inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 no-underline backdrop-blur-sm transition hover:bg-slate-50 hover:border-slate-300"
            >
              Create Account
            </Link>
          </div>
        </header>

        {/* Main */}
        <main className="relative z-10 flex min-h-[calc(100dvh-73px)] items-start justify-center px-4 py-12 sm:px-6 lg:px-8">
          <div className="w-full max-w-md">

            {/* Heading */}
            <div className="mb-8 text-center">
              <p className="anim-badge inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-600" />
                Secure Login
              </p>
              <h1 className="anim-title mt-5 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                Welcome <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Back</span>
              </h1>
              <p className="anim-sub mt-3 text-base text-slate-500 font-medium">
                Sign in to your UNITRAPAY dashboard.
              </p>
            </div>

            {/* Card */}
            <div className="anim-card relative overflow-hidden rounded-3xl border border-white/80 bg-white/80 p-8 shadow-2xl shadow-blue-900/8 backdrop-blur-2xl">
              {/* Gradient accent bar */}
              <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-400" />

              {/* Mode toggle */}
              <div className="anim-f1 mb-6 flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Sign-in method</p>
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-[10px] font-black uppercase tracking-widest text-slate-600">
                  <button
                    type="button"
                    onClick={() => setMode("password")}
                    className={["rounded-lg px-4 py-2 transition", mode === "password" ? "mode-pill-active" : "hover:bg-white/60"].join(" ")}
                  >
                    Password
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("otp")}
                    className={["rounded-lg px-4 py-2 transition", mode === "otp" ? "mode-pill-active" : "hover:bg-white/60"].join(" ")}
                  >
                    OTP
                  </button>
                </div>
              </div>

              {/* Alerts */}
              {error && (
                <p className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-medium text-amber-900">
                  {error === "google_not_configured"
                    ? "Google login is not configured yet (set GOOGLE_CLIENT_ID/SECRET)."
                    : "Login failed. Please try again."}
                </p>
              )}
              {reset === "success" && (
                <p className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900">
                  Password updated successfully. Please log in.
                </p>
              )}
              {signup === "success" && (
                <p className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900">
                  Registration successful! Please log in to your new account.
                </p>
              )}

              {/* Form */}
              <form
                className="grid gap-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!e.currentTarget.reportValidity()) return;
                  if (mode === "password") void onPasswordSubmit(e.currentTarget);
                  else void onOtpVerify(e.currentTarget);
                }}
              >
                <div className="anim-f2">
                  {mode === "password" ? (
                    <FormField
                      label="Email Address"
                      name="email"
                      type="email"
                      placeholder="name@company.com"
                      autoComplete="email"
                      required
                      disabled={isBusy}
                      icon={<MailIcon />}
                    />
                  ) : (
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
                  )}
                </div>

                <div className="anim-f3">
                  {mode === "password" ? (
                    <>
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
                      <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-500">
                        <label className="inline-flex items-center gap-2 cursor-pointer hover:text-slate-900 transition-colors">
                          <input
                            type="checkbox"
                            name="remember"
                            className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                            disabled={isBusy}
                          />
                          Remember me
                        </label>
                        <Link className="text-blue-600 no-underline hover:text-blue-500 transition-colors" href="/forgot-password">
                          Forgot password?
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <FormField
                        label="One-time Password"
                        name="otp"
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        autoComplete="one-time-code"
                        required
                        disabled={isBusy}
                        inputMode="numeric"
                        pattern="[0-9]{4,8}"
                        icon={<HashIcon />}
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          const input = document.querySelector<HTMLInputElement>('input[name="identifier"]');
                          if (!input?.reportValidity()) return;
                          void onOtpRequest(input.value);
                        }}
                        className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-xs font-black uppercase tracking-widest text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-60"
                      >
                        {isBusy ? "Sending…" : "Send OTP"}
                      </button>
                    </>
                  )}
                </div>

                {message && (
                  <div className="anim-f3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-xs font-medium text-slate-600">
                    {message}
                  </div>
                )}
                {debugOtp && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-xs font-bold text-emerald-900">
                    DEBUG OTP: <span className="font-mono text-base tracking-[0.2em]">{debugOtp}</span>
                  </div>
                )}

                {/* Submit */}
                <div className="anim-f4 mt-1">
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="group relative h-14 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-500/30 transition hover:shadow-blue-500/50 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
                  >
                    <span className="relative z-10">
                      {isBusy ? "Authenticating…" : "Sign In to Dashboard"}
                    </span>
                    <div className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-500 group-hover:translate-x-[100%]" />
                  </button>
                </div>

                {/* Divider */}
                <div className="anim-f5 flex items-center gap-4">
                  <div className="h-px flex-1 bg-slate-100" />
                  <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">or</span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                {/* Google */}
                <a
                  href={`/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`}
                  className="anim-f5 inline-flex h-13 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white/80 py-3 text-sm font-bold text-slate-800 no-underline shadow-sm backdrop-blur-sm transition hover:bg-slate-50 hover:scale-[1.01] active:scale-95"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Continue with Google
                </a>
                <a
                  href={`/api/auth/linkedin?returnTo=${encodeURIComponent(returnTo)}`}
                  className="anim-f5 inline-flex h-13 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-[#0077b5] py-3 text-sm font-bold text-white no-underline shadow-sm backdrop-blur-sm transition hover:opacity-90 hover:scale-[1.01] active:scale-95"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                  Continue with LinkedIn
                </a>

                <p className="text-center text-sm font-medium text-slate-500">
                  New to UNITRAPAY?{" "}
                  <Link
                    href={`/signup${returnTo ? `?next=${encodeURIComponent(returnTo)}` : ""}`}
                    className="font-bold text-blue-600 no-underline hover:text-blue-500 transition-colors"
                  >
                    Create Account
                  </Link>
                </p>
              </form>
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
