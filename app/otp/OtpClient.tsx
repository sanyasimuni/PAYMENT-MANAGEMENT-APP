"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import {
  Mail,
  Smartphone,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Zap
} from "lucide-react";

const OTP_LENGTH = 6;
const EXPIRY_SECONDS = 300; // 5 minutes
const RESEND_COOLDOWN = 30;  // 30s cooldown before they can resend

export default function OtpClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const identifier = searchParams.get("identifier") ?? "";
  const returnTo = searchParams.get("next") ?? "/dashboard";
  const channel = identifier.includes("@") ? "email" : "sms";

  // OTP digit state
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // UI state
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "verifying" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  // Countdown timer
  const [timeLeft, setTimeLeft] = useState(EXPIRY_SECONDS);
  const [resendCooldown, setResendCooldown] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const cooldownRef = useRef<NodeJS.Timeout | null>(null);

  // ── Countdown ─────────────────────────────────────────────────────────
  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeLeft(EXPIRY_SECONDS);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const startResendCooldown = useCallback(() => {
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    setResendCooldown(RESEND_COOLDOWN);
    cooldownRef.current = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // ── Send OTP ───────────────────────────────────────────────────────────
  const sendOtp = useCallback(async () => {
    if (!identifier) return;
    setStatus("sending");
    setError(null);
    setDebugOtp(null);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error ?? "Could not send OTP. Please try again.");
        setStatus("error");
        return;
      }
      if (json?.debugOtp) setDebugOtp(String(json.debugOtp));
      setStatus("sent");
      startCountdown();
      startResendCooldown();
      // Focus first input
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch {
      setError("Network error. Please check your connection.");
      setStatus("error");
    }
  }, [identifier, startCountdown, startResendCooldown]);

  // Auto-send on mount if identifier present
  useEffect(() => {
    if (identifier) sendOtp();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Verify OTP ─────────────────────────────────────────────────────────
  const verifyOtp = useCallback(async (code: string) => {
    setStatus("verifying");
    setError(null);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier, otp: code })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error ?? "Invalid OTP. Please try again.");
        setStatus("sent");
        // Shake & clear
        setDigits(Array(OTP_LENGTH).fill(""));
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
        return;
      }
      setStatus("success");
      if (timerRef.current) clearInterval(timerRef.current);
      setTimeout(() => {
        router.push(returnTo);
        router.refresh();
      }, 1500);
    } catch {
      setError("Network error. Please try again.");
      setStatus("sent");
    }
  }, [identifier, returnTo, router]);

  // ── Digit input handlers ───────────────────────────────────────────────
  const handleDigitChange = (idx: number, val: string) => {
    const char = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = char;
    setDigits(next);
    if (char && idx < OTP_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
    // Auto-verify when all filled
    if (char && next.every(d => d !== "")) {
      verifyOtp(next.join(""));
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = "";
        setDigits(next);
      } else if (idx > 0) {
        inputRefs.current[idx - 1]?.focus();
      }
    }
    if (e.key === "ArrowLeft" && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === "ArrowRight" && idx < OTP_LENGTH - 1) inputRefs.current[idx + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((c, i) => { next[i] = c; });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
    if (pasted.length === OTP_LENGTH) verifyOtp(pasted);
  };

  // ── Timer formatting ───────────────────────────────────────────────────
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const timerPercent = (timeLeft / EXPIRY_SECONDS) * 100;
  const timerColor = timeLeft > 120 ? "#22c55e" : timeLeft > 60 ? "#f59e0b" : "#ef4444";

  const isExpired = timeLeft === 0;
  const isBusy = status === "sending" || status === "verifying";
  const filled = digits.filter(d => d !== "").length;

  // ── Redirect if no identifier ──────────────────────────────────────────
  if (!identifier) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500 mb-4">No identifier provided.</p>
          <Link href="/login" className="text-blue-600 font-bold">← Back to Login</Link>
        </div>
      </div>
    );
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
        @keyframes slide-up {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-8px); }
          40%       { transform: translateX(8px); }
          60%       { transform: translateX(-6px); }
          80%       { transform: translateX(6px); }
        }
        @keyframes digit-pop {
          0%  { transform: scale(1); }
          40% { transform: scale(1.18); }
          100%{ transform: scale(1); }
        }
        @keyframes success-bloom {
          0%   { opacity:0; transform:scale(0.5); }
          70%  { transform:scale(1.1); }
          100% { opacity:1; transform:scale(1); }
        }
        @keyframes pulse-ring {
          0%   { transform:scale(1); opacity:0.6; }
          100% { transform:scale(1.6); opacity:0; }
        }
        .orb-1 { animation: orb-drift-1 14s ease-in-out infinite; }
        .orb-2 { animation: orb-drift-2 18s ease-in-out infinite; }
        .slide-up { animation: slide-up 0.5s ease both; }
        .slide-up-1 { animation: slide-up 0.5s 0.05s ease both; }
        .slide-up-2 { animation: slide-up 0.5s 0.12s ease both; }
        .slide-up-3 { animation: slide-up 0.5s 0.20s ease both; }
        .slide-up-4 { animation: slide-up 0.5s 0.28s ease both; }
        .slide-up-5 { animation: slide-up 0.5s 0.36s ease both; }
        .slide-up-6 { animation: slide-up 0.5s 0.44s ease both; }
        .digit-shake { animation: shake 0.4s ease; }
        .digit-filled { animation: digit-pop 0.2s ease; }
        .success-bloom { animation: success-bloom 0.5s cubic-bezier(.34,1.56,.64,1) both; }
        .pulse-ring {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          border: 2px solid #22c55e;
          animation: pulse-ring 1.5s ease-out infinite;
        }
        .digit-input {
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s, transform 0.15s;
        }
        .digit-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
          transform: scale(1.06);
          outline: none;
        }
        .digit-input.filled {
          border-color: #6366f1;
          background: #f0f1ff;
        }
        .digit-input.error {
          border-color: #ef4444;
          background: #fff5f5;
          animation: shake 0.4s ease;
        }
      `}</style>

      <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/40">

        {/* Orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="orb-1 absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-blue-400/10 blur-[120px]" />
          <div className="orb-2 absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-400/10 blur-[120px]" />
        </div>

        {/* Header */}
        <header className="relative z-10 border-b border-slate-200/60 bg-white/60 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="inline-flex items-center gap-3 no-underline">
              <Logo className="h-9 w-9" />
              <span className="text-sm font-semibold text-slate-900">UNITRAPAY</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 no-underline backdrop-blur-sm transition hover:bg-slate-50"
            >
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </div>
        </header>

        {/* Main */}
        <main className="relative z-10 flex min-h-[calc(100dvh-73px)] items-center justify-center px-4 py-12 sm:px-6">
          <div className="w-full max-w-md">

            {/* ── SUCCESS STATE ── */}
            {status === "success" ? (
              <div className="flex flex-col items-center gap-6 text-center">
                <div className="relative success-bloom">
                  <div className="pulse-ring" />
                  <div className="relative h-24 w-24 rounded-full bg-emerald-500 flex items-center justify-center shadow-2xl shadow-emerald-500/40">
                    <CheckCircle2 size={48} className="text-white" strokeWidth={2.5} />
                  </div>
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">Verified!</h2>
                  <p className="mt-2 text-slate-500 font-medium">Identity confirmed. Redirecting to your dashboard…</p>
                </div>
                <div className="h-1.5 w-48 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full animate-[grow_1.5s_ease_forwards]" style={{width:"100%",animation:"none",transition:"width 1.5s linear",animationFillMode:"forwards"}} />
                </div>
              </div>
            ) : (
              <>
                {/* Badge */}
                <div className="slide-up mb-6 flex justify-center">
                  <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                    {channel === "email" ? "Email Verification" : "SMS Verification"}
                  </span>
                </div>

                {/* Heading */}
                <div className="slide-up-1 mb-8 text-center">
                  <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                    Enter Your{" "}
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      Code
                    </span>
                  </h1>
                  <p className="mt-3 text-base text-slate-500 font-medium">
                    {status === "sending"
                      ? "Dispatching your secure OTP…"
                      : `A 6-digit code was sent to`}
                  </p>

                  {/* Channel indicator */}
                  {status !== "sending" && (
                    <div className="slide-up-2 mt-3 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 shadow-sm">
                      {channel === "email"
                        ? <Mail size={16} className="text-blue-500" />
                        : <Smartphone size={16} className="text-indigo-500" />}
                      <span className="text-sm font-bold text-slate-800 tracking-tight">{identifier}</span>
                    </div>
                  )}
                </div>

                {/* Card */}
                <div className="slide-up-3 relative overflow-hidden rounded-3xl border border-white/80 bg-white/80 p-8 shadow-2xl shadow-blue-900/8 backdrop-blur-2xl">
                  {/* Top accent */}
                  <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-400" />

                  {/* Sending spinner */}
                  {status === "sending" && (
                    <div className="flex flex-col items-center gap-4 py-8">
                      <div className="relative">
                        <div className="h-14 w-14 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
                        <Zap size={18} className="absolute inset-0 m-auto text-blue-600" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dispatching OTP via {channel === "email" ? "Gmail SMTP" : "SMS Gateway"}…</p>
                    </div>
                  )}

                  {/* OTP inputs */}
                  {(status === "sent" || status === "verifying" || status === "error") && (
                    <>
                      <p className="mb-5 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Enter 6-Digit Code</p>

                      <div className="flex items-center justify-center gap-3 mb-6" onPaste={handlePaste}>
                        {digits.map((d, i) => (
                          <input
                            key={i}
                            ref={el => { inputRefs.current[i] = el; }}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={d}
                            disabled={isBusy || isExpired}
                            onChange={e => handleDigitChange(i, e.target.value)}
                            onKeyDown={e => handleKeyDown(i, e)}
                            className={[
                              "digit-input h-14 w-12 rounded-2xl border-2 bg-slate-50 text-center text-xl font-black text-slate-900 caret-transparent",
                              d ? "filled" : "",
                              error ? "error" : ""
                            ].join(" ")}
                          />
                        ))}
                      </div>

                      {/* Progress dots */}
                      <div className="flex justify-center gap-2 mb-6">
                        {Array(OTP_LENGTH).fill(null).map((_, i) => (
                          <span
                            key={i}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              i < filled ? "w-4 bg-indigo-500" : "w-1.5 bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>

                      {/* Error */}
                      {error && (
                        <div className="slide-up mb-4 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                          <AlertCircle size={15} className="shrink-0" />
                          {error}
                        </div>
                      )}

                      {/* Verifying indicator */}
                      {status === "verifying" && (
                        <div className="mb-4 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest text-blue-600">
                          <div className="h-4 w-4 rounded-full border-2 border-blue-200 border-t-blue-600 animate-spin" />
                          Verifying with server…
                        </div>
                      )}

                      {/* Verify button */}
                      <button
                        type="button"
                        disabled={isBusy || filled < OTP_LENGTH || isExpired}
                        onClick={() => verifyOtp(digits.join(""))}
                        className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-500/30 transition hover:shadow-blue-500/50 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <ShieldCheck size={16} />
                        {isBusy ? "Verifying…" : "Verify & Sign In"}
                      </button>
                    </>
                  )}

                  {/* Debug OTP box */}
                  {debugOtp && (
                    <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-center">
                      <p className="text-[9px] font-black uppercase tracking-widest text-amber-600 mb-1">Debug Mode — Dev OTP</p>
                      <p className="font-mono text-2xl font-black tracking-[0.4em] text-amber-900">{debugOtp}</p>
                    </div>
                  )}
                </div>

                {/* Timer + Resend */}
                <div className="slide-up-4 mt-6">

                  {/* Timer ring */}
                  {(status === "sent" || status === "verifying") && (
                    <div className="flex flex-col items-center gap-3 mb-4">
                      <div className="relative flex h-20 w-20 items-center justify-center">
                        {/* SVG countdown ring */}
                        <svg className="-rotate-90 absolute inset-0" viewBox="0 0 80 80">
                          <circle cx="40" cy="40" r="36" fill="none" stroke="#e2e8f0" strokeWidth="6" />
                          <circle
                            cx="40" cy="40" r="36"
                            fill="none"
                            stroke={timerColor}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 36}`}
                            strokeDashoffset={`${2 * Math.PI * 36 * (1 - timerPercent / 100)}`}
                            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s ease" }}
                          />
                        </svg>
                        <div className="relative z-10 flex flex-col items-center">
                          <Clock size={12} style={{ color: timerColor }} />
                          <span className="text-sm font-black tabular-nums" style={{ color: timerColor }}>
                            {formatTime(timeLeft)}
                          </span>
                        </div>
                      </div>

                      {isExpired ? (
                        <p className="text-sm font-bold text-rose-500">OTP expired. Please request a new one.</p>
                      ) : (
                        <p className="text-[11px] font-medium text-slate-400">Code expires in {formatTime(timeLeft)}</p>
                      )}
                    </div>
                  )}

                  {/* Resend button */}
                  <div className="flex flex-col items-center gap-3">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || status === "sending"}
                      onClick={sendOtp}
                      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-3 text-xs font-black uppercase tracking-widest text-slate-600 transition hover:bg-slate-100 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <RefreshCw size={13} className={status === "sending" ? "animate-spin" : ""} />
                      {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend Code"}
                    </button>

                    {/* Channel info */}
                    <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      <span className={`flex items-center gap-1.5 ${channel === "email" ? "text-blue-500" : ""}`}>
                        <Mail size={11} /> Email
                      </span>
                      <span className="h-3 w-px bg-slate-200" />
                      <span className={`flex items-center gap-1.5 ${channel === "sms" ? "text-indigo-500" : ""}`}>
                        <Smartphone size={11} /> SMS
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer link */}
                <div className="slide-up-5 mt-8 text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 no-underline transition hover:text-blue-600"
                  >
                    <ArrowLeft size={14} />
                    Use a different sign-in method
                  </Link>
                </div>
              </>
            )}

          </div>
        </main>
      </div>
    </>
  );
}
