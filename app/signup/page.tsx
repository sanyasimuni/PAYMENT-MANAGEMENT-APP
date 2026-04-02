"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import FormField from "@/components/FormField";
import Logo from "@/components/Logo";

type SelectedPlan = "FREE" | "PREMIUM";

const COUNTRY_CODES = [
  { code: "IN", flag: "🇮🇳", name: "India", dial: "+91" },
  { code: "US", flag: "🇺🇸", name: "United States", dial: "+1" },
  { code: "GB", flag: "🇬🇧", name: "United Kingdom", dial: "+44" },
  { code: "AU", flag: "🇦🇺", name: "Australia", dial: "+61" },
  { code: "CA", flag: "🇨🇦", name: "Canada", dial: "+1" },
  { code: "SG", flag: "🇸🇬", name: "Singapore", dial: "+65" },
  { code: "AE", flag: "🇦🇪", name: "UAE", dial: "+971" },
  { code: "SA", flag: "🇸🇦", name: "Saudi Arabia", dial: "+966" },
  { code: "MY", flag: "🇲🇾", name: "Malaysia", dial: "+60" },
  { code: "PH", flag: "🇵🇭", name: "Philippines", dial: "+63" },
  { code: "PK", flag: "🇵🇰", name: "Pakistan", dial: "+92" },
  { code: "BD", flag: "🇧🇩", name: "Bangladesh", dial: "+880" },
  { code: "LK", flag: "🇱🇰", name: "Sri Lanka", dial: "+94" },
  { code: "NP", flag: "🇳🇵", name: "Nepal", dial: "+977" },
  { code: "DE", flag: "🇩🇪", name: "Germany", dial: "+49" },
  { code: "FR", flag: "🇫🇷", name: "France", dial: "+33" },
  { code: "IT", flag: "🇮🇹", name: "Italy", dial: "+39" },
  { code: "ES", flag: "🇪🇸", name: "Spain", dial: "+34" },
  { code: "BR", flag: "🇧🇷", name: "Brazil", dial: "+55" },
  { code: "ZA", flag: "🇿🇦", name: "South Africa", dial: "+27" },
  { code: "NG", flag: "🇳🇬", name: "Nigeria", dial: "+234" },
  { code: "KE", flag: "🇰🇪", name: "Kenya", dial: "+254" },
  { code: "JP", flag: "🇯🇵", name: "Japan", dial: "+81" },
  { code: "KR", flag: "🇰🇷", name: "South Korea", dial: "+82" },
  { code: "CN", flag: "🇨🇳", name: "China", dial: "+86" },
  { code: "ID", flag: "🇮🇩", name: "Indonesia", dial: "+62" },
  { code: "TH", flag: "🇹🇭", name: "Thailand", dial: "+66" },
  { code: "VN", flag: "🇻🇳", name: "Vietnam", dial: "+84" },
  { code: "MX", flag: "🇲🇽", name: "Mexico", dial: "+52" },
  { code: "AR", flag: "🇦🇷", name: "Argentina", dial: "+54" },
];

function detectCountryFromPhone(phone: string) {
  if (!phone) return null;
  const normalized = phone.replace(/\s|-/g, "");
  if (!normalized.startsWith("+")) return null;
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.dial.length - a.dial.length);
  return sorted.find((c) => normalized.startsWith(c.dial)) ?? null;
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21a8 8 0 1 0-16 0" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 2v4" strokeLinecap="round" />
      <path d="M16 2v4" strokeLinecap="round" />
      <path d="M3 10h18" strokeLinecap="round" />
      <path d="M5 6h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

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

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.67-.35-1.39-.35-2.09s.13-1.42.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12 4.53z" fill="#EA4335"/>
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
    </svg>
  );
}

type BillingConfig = { stripeEnabled: boolean; devMode: boolean };

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("next") ?? "/dashboard";

  const [selectedPlan] = useState<SelectedPlan>("FREE");
  const [config, setConfig] = useState<BillingConfig | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [otpProof, setOtpProof] = useState<string | null>(null);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);

  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);
  const [phoneLocal, setPhoneLocal] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  const fullPhone = selectedCountry.dial + phoneLocal.replace(/^0+/, "");

  function handlePhoneInput(value: string) {
    if (value.startsWith("+")) {
      const detected = detectCountryFromPhone(value);
      if (detected) {
        setSelectedCountry(detected);
        setPhoneLocal(value.slice(detected.dial.length));
        return;
      }
    }
    setPhoneLocal(value);
  }

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(e.target as Node)) {
        setShowCountryDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filteredCountries = COUNTRY_CODES.filter(
    (c) =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.dial.includes(countrySearch)
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const r = await fetch("/api/billing/config");
        const json = await r.json();
        if (!mounted) return;
        setConfig({ stripeEnabled: Boolean(json?.stripeEnabled), devMode: Boolean(json?.devMode) });
      } catch {
        if (!mounted) return;
        setConfig({ stripeEnabled: false, devMode: false });
      }
    })();
    return () => { mounted = false; };
  }, []);

  async function createAccount(form: HTMLFormElement) {
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "");
    const age = Number(formData.get("age") ?? "");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirm_password") ?? "");
    const phone = fullPhone;

    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    if (!Number.isFinite(age) || age < 13 || age > 120) { setError("Please enter a valid age (13–120)."); return; }
    if (!phoneLocal.trim()) { setError("Please enter your phone number."); return; }

    setIsBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, age, email, phone, password, confirmPassword, otpProof }),
      });
      let json;
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok) { setError(json?.error ?? "Signup failed."); return; }

      if (selectedPlan === "FREE") {
        router.push(returnTo === "/dashboard" ? "/login?signup=success" : returnTo);
        router.refresh();
        return;
      }

      if (config?.stripeEnabled) {
        const checkout = await fetch("/api/billing/checkout", { method: "POST" });
        let checkoutJson;
        try {
          checkoutJson = await checkout.json();
        } catch {
          checkoutJson = {};
        }
        if (!checkout.ok || !checkoutJson?.url) {
          setError(checkoutJson?.error ?? "Could not start checkout.");
          router.push("/choose-plan");
          router.refresh();
          return;
        }
        window.location.href = String(checkoutJson.url);
        return;
      }

      if (config?.devMode && selectedPlan === "PREMIUM") {
        router.push("/purchase-subscription");
        router.refresh();
        return;
      }

      if (config?.devMode) {
        await fetch("/api/billing/dev-upgrade", { method: "POST" });
        router.push("/login?signup=success");
        router.refresh();
        return;
      }

      router.push("/choose-plan");
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  }

  async function sendOtp() {
    const emailInput = document.querySelector<HTMLInputElement>('input[name="email"]');
    const emailVal = emailInput?.value?.trim() ?? "";
    if (!emailVal) { setOtpMessage("Please enter your email address first."); return; }
    setOtpBusy(true);
    setOtpMessage(null);
    setOtpProof(null);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: emailVal, purpose: "signup" }),
      });
      let json;
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok) { setOtpMessage(String(json?.error ?? "Could not send OTP.")); return; }
      setOtpMessage(`OTP sent to ${emailVal}. Check your inbox.`);
    } finally {
      setOtpBusy(false);
    }
  }

  async function verifyOtp() {
    if (!otp.trim()) return;
    const emailInput = document.querySelector<HTMLInputElement>('input[name="email"]');
    const emailVal = emailInput?.value?.trim() ?? "";
    if (!emailVal) { setOtpMessage("Enter your email address above first."); return; }
    setOtpBusy(true);
    setOtpMessage(null);
    try {
      const res = await fetch("/api/auth/otp/verify-signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: emailVal, otp }),
      });
      let json;
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok) { setOtpMessage(String(json?.error ?? "OTP verification failed.")); return; }
      setOtpProof(String(json?.proof ?? ""));
      setOtpMessage("Email verified successfully! ✅");
    } finally {
      setOtpBusy(false);
    }
  }

  return (
    <>
      <style>{`
        @keyframes orb-drift-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(40px, -30px) scale(1.08); }
          66%       { transform: translate(-20px, 20px) scale(0.95); }
        }
        @keyframes orb-drift-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(-30px, 40px) scale(1.05); }
          66%       { transform: translate(25px, -25px) scale(0.97); }
        }
        @keyframes orb-drift-3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%       { transform: translate(-20px, -35px) scale(1.1); }
        }
        @keyframes slide-up-fade {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        @keyframes logo-pop {
          0%   { opacity: 0; transform: scale(0.7); }
          70%  { transform: scale(1.06); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes badge-slide {
          from { opacity: 0; transform: translateY(-10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .orb-1 { animation: orb-drift-1 14s ease-in-out infinite; }
        .orb-2 { animation: orb-drift-2 18s ease-in-out infinite; }
        .orb-3 { animation: orb-drift-3 11s ease-in-out infinite; }
        .anim-logo  { animation: logo-pop    0.5s cubic-bezier(.34,1.56,.64,1) both; }
        .anim-badge { animation: badge-slide 0.55s 0.15s ease both; }
        .anim-title { animation: slide-up-fade 0.55s 0.2s ease both; }
        .anim-sub   { animation: slide-up-fade 0.55s 0.3s ease both; }
        .anim-card  { animation: slide-up-fade 0.65s 0.35s ease both; }
        .anim-f1 { animation: slide-up-fade 0.5s 0.42s ease both; }
        .anim-f2 { animation: slide-up-fade 0.5s 0.50s ease both; }
        .anim-f3 { animation: slide-up-fade 0.5s 0.57s ease both; }
        .anim-f4 { animation: slide-up-fade 0.5s 0.63s ease both; }
        .anim-f5 { animation: slide-up-fade 0.5s 0.70s ease both; }
        .anim-f6 { animation: slide-up-fade 0.5s 0.77s ease both; }
        .anim-f7 { animation: slide-up-fade 0.5s 0.84s ease both; }
        .anim-f8 { animation: slide-up-fade 0.5s 0.91s ease both; }
        .anim-f9 { animation: slide-up-fade 0.5s 0.98s ease both; }
        .field-focus {
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .field-focus:focus-within {
          border-color: #3b82f6;
          box-shadow: 0 0 0 4px rgba(59,130,246,0.12);
        }
      `}</style>

      <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
        {/* Animated background orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="orb-1 absolute -top-32 -left-32 h-[560px] w-[560px] rounded-full bg-blue-400/10 blur-[100px]" />
          <div className="orb-2 absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-400/10 blur-[110px]" />
          <div className="orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full bg-blue-300/8 blur-[90px]" />
        </div>

        {/* Header */}
        <header className="relative z-10 border-b border-slate-200/60 bg-white/60 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/" className="inline-flex items-center gap-3 no-underline anim-logo">
              <Logo className="h-10" />
            </Link>
            <Link
              href="/login"
              className="anim-badge inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 no-underline backdrop-blur-sm transition hover:bg-slate-50 hover:border-slate-300"
            >
              Log In
            </Link>
          </div>
        </header>

        {/* Main content */}
        <main className="relative z-10 flex min-h-[calc(100dvh-73px)] items-start justify-center px-4 py-12 sm:px-6 lg:px-8">
          <div className="w-full max-w-2xl">

            {/* Page heading */}
            <div className="mb-10 text-center">
              <p className="anim-badge inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-600" />
                Create Your Account
              </p>
              <h1 className="anim-title mt-5 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                Start for <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Free</span>
              </h1>
              <p className="anim-sub mt-3 text-base text-slate-500 font-medium">
                Join thousands of businesses managing finances smarter.
              </p>
            </div>

            {/* Form card */}
            <div className="anim-card relative overflow-hidden rounded-3xl border border-white/80 bg-white/80 p-8 shadow-2xl shadow-blue-900/8 backdrop-blur-2xl sm:p-10">
              {/* Top accent line */}
              <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-3xl bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-400" />

              <form
                className="grid gap-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  setError(null);
                  if (!e.currentTarget.reportValidity()) return;
                  void createAccount(e.currentTarget);
                }}
              >
                {/* Full Name */}
                <div className="anim-f1">
                  <FormField
                    label="Full Name"
                    name="name"
                    placeholder="What should we call you?"
                    autoComplete="name"
                    required
                    disabled={isBusy}
                    icon={<UserIcon />}
                  />
                </div>

                {/* Age + Phone */}
                <div className="anim-f2 grid gap-5 sm:grid-cols-2">
                  <FormField
                    label="Age"
                    name="age"
                    type="number"
                    placeholder="Your age"
                    required
                    disabled={isBusy}
                    min={13}
                    max={120}
                    icon={<CalendarIcon />}
                  />

                  <div className="grid gap-2">
                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Phone</label>
                    <div className="flex gap-2">
                      <div className="relative" ref={countryDropdownRef}>
                        <button
                          type="button"
                          onClick={() => { setShowCountryDropdown((v) => !v); setCountrySearch(""); }}
                          disabled={isBusy}
                          className="field-focus flex h-12 items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-slate-100"
                        >
                          <span>{selectedCountry.flag}</span>
                          <span className="text-slate-500">{selectedCountry.dial}</span>
                        </button>
                        {showCountryDropdown && (
                          <div className="absolute top-full left-0 z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-xl shadow-2xl overflow-hidden" style={{ animation: "slide-up-fade 0.18s ease both" }}>
                            <div className="p-3 border-b border-slate-100">
                              <input
                                autoFocus
                                value={countrySearch}
                                onChange={(e) => setCountrySearch(e.target.value)}
                                placeholder="Search..."
                                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-blue-400"
                              />
                            </div>
                            <ul className="max-h-60 overflow-y-auto">
                              {filteredCountries.map((c) => (
                                <li key={c.code}>
                                  <button
                                    type="button"
                                    onClick={() => { setSelectedCountry(c); setShowCountryDropdown(false); }}
                                    className="flex w-full items-center gap-3 px-4 py-3 text-xs font-bold hover:bg-blue-50 transition"
                                  >
                                    <span className="text-base">{c.flag}</span>
                                    <span className="flex-1 text-left text-slate-700">{c.name}</span>
                                    <span className="text-slate-400">{c.dial}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      <input
                        type="tel"
                        value={phoneLocal}
                        onChange={(e) => handlePhoneInput(e.target.value)}
                        placeholder="Phone number"
                        required
                        disabled={isBusy}
                        className="field-focus h-12 flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-slate-900 font-bold placeholder:text-slate-300 shadow-sm outline-none transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Email — moved above OTP so user fills it before requesting code */}
                <div className="anim-f3">
                  <FormField
                    label="Email Address"
                    name="email"
                    type="email"
                    placeholder="corporate@domain.com"
                    required
                    disabled={isBusy}
                    icon={<MailIcon />}
                  />
                </div>

                {/* OTP / MFA */}
                <div className="anim-f4 rounded-2xl bg-slate-50 px-6 py-5 border border-slate-200/60">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-700">Email Verification (OTP)</p>
                      <p className="text-[9px] text-slate-400 font-medium mt-0.5">Enter your email above, then request a code</p>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy || otpBusy}
                      onClick={sendOtp}
                      className="px-4 py-1.5 rounded-full bg-blue-600 text-[10px] font-black uppercase tracking-widest text-white hover:bg-blue-500 transition shadow-md shadow-blue-500/20 disabled:opacity-50 shrink-0"
                    >
                      {otpBusy ? "Sending…" : "Send OTP"}
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <input
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 6-digit code from email"
                      inputMode="numeric"
                      maxLength={6}
                      className="field-focus h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold placeholder:text-slate-300 outline-none transition tracking-widest"
                    />
                    <button
                      type="button"
                      onClick={verifyOtp}
                      disabled={isBusy || otpBusy || !otp.trim() || otp.length < 6}
                      className="h-11 px-6 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest transition hover:bg-slate-800 disabled:opacity-50"
                    >
                      Verify
                    </button>
                  </div>
                  {otpMessage && (
                    <p className={`mt-3 text-[10px] font-bold uppercase tracking-tight text-center ${
                      otpProof ? "text-emerald-600" : otpMessage.toLowerCase().includes("could not") || otpMessage.toLowerCase().includes("invalid") || otpMessage.toLowerCase().includes("expired") || otpMessage.toLowerCase().includes("failed") ? "text-rose-600" : "text-blue-600"
                    }`}>
                      {otpMessage}
                    </p>
                  )}
                  {otpProof && (
                    <div className="mt-2 flex items-center justify-center gap-2 text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-black uppercase tracking-widest">Email Verified — Ready to Create Account</span>
                    </div>
                  )}
                </div>

                {/* Passwords */}
                <div className="anim-f5 grid gap-5 sm:grid-cols-2">
                  <FormField
                    label="Set Password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    minLength={8}
                    disabled={isBusy}
                    icon={<LockIcon />}
                  />
                  <FormField
                    label="Repeat Password"
                    name="confirm_password"
                    type="password"
                    placeholder="••••••••"
                    required
                    disabled={isBusy}
                    icon={<LockIcon />}
                  />
                </div>

                {/* Error */}
                {error && (
                  <div className="anim-f6 rounded-2xl bg-rose-50 border border-rose-100 px-5 py-4 text-xs font-bold text-rose-600 text-center">
                    {error}
                  </div>
                )}

                {/* Submit */}
                <div className="anim-f7 mt-2 flex flex-col gap-4">
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="group relative h-14 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-blue-500/30 transition hover:shadow-blue-500/50 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
                  >
                    <span className="relative z-10">
                      {isBusy ? "Creating Account…" : "Create My Account"}
                    </span>
                    <div className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-500 group-hover:translate-x-[100%]" />
                  </button>

                  <p className="text-center text-[10px] font-medium text-slate-400 leading-loose">
                    By signing up, you agree to our{" "}
                    <span className="cursor-pointer text-slate-600 hover:text-blue-600 transition-colors">Terms of Service</span>
                    {" & "}
                    <span className="cursor-pointer text-slate-600 hover:text-blue-600 transition-colors">Privacy Policy</span>
                  </p>

                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">or</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>

                  <div className="anim-f8 grid grid-cols-2 gap-4">
                    <Link
                      href={`/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`}
                      className="flex items-center justify-center gap-2 h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:border-slate-300 no-underline"
                    >
                      <GoogleIcon />
                      Google
                    </Link>
                    <Link
                      href={`/api/auth/linkedin?returnTo=${encodeURIComponent(returnTo)}`}
                      className="flex items-center justify-center gap-2 h-12 rounded-xl border border-[#0077b5] bg-[#0077b5] px-4 text-sm font-bold text-white shadow-sm transition hover:opacity-90 no-underline"
                    >
                      <LinkedInIcon />
                      LinkedIn
                    </Link>
                  </div>

                  <p className="anim-f9 text-center text-sm font-medium text-slate-500">
                    Already have an account?{" "}
                    <Link
                      href={`/login${returnTo ? `?next=${encodeURIComponent(returnTo)}` : ""}`}
                      className="font-bold text-blue-600 no-underline hover:text-blue-500 transition-colors"
                    >
                      Log In
                    </Link>
                  </p>
                </div>
              </form>
            </div>

            {/* Trust badges */}
            <div className="mt-8 flex items-center justify-center gap-6 opacity-50">
              {["🔒 256-bit SSL", "🛡️ GDPR Ready", "⚡ 99.99% Uptime"].map((badge) => (
                <span key={badge} className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {badge}
                </span>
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
                <a key={link} href="#" className="no-underline hover:text-slate-700 transition-colors">
                  {link}
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
