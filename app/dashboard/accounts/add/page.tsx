"use client";
export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";

// ─── Types ──────────────────────────────────────────────────────────────────
type AccountType = "bank" | "upi" | "wallet" | "card" | "investment";

type Step = "type" | "details" | "verify" | "done";

const ACCOUNT_TYPES: { type: AccountType; label: string; icon: string; desc: string; color: string; providers: string[] }[] = [
  {
    type: "bank",
    label: "Bank Account",
    icon: "🏦",
    desc: "Link savings, current or salary account",
    color: "from-blue-600 to-blue-400",
    providers: ["HDFC Bank", "SBI", "ICICI Bank", "Axis Bank", "Kotak Bank", "PNB", "Bank of Baroda", "Canara Bank", "IndusInd", "Yes Bank"],
  },
  {
    type: "upi",
    label: "UPI / Payment App",
    icon: "📱",
    desc: "PhonePe, Google Pay, BHIM, Paytm UPI",
    color: "from-purple-600 to-purple-400",
    providers: ["PhonePe", "Google Pay", "BHIM UPI", "Paytm UPI", "Amazon Pay UPI", "iMobile (ICICI)", "YONO SBI", "MobiKwik UPI"],
  },
  {
    type: "wallet",
    label: "Digital Wallet",
    icon: "👜",
    desc: "Paytm wallet, Amazon Pay, JusPay etc.",
    color: "from-sky-600 to-cyan-400",
    providers: ["Paytm Wallet", "Amazon Pay Wallet", "MobiKwik", "Freecharge", "Airtel Money", "Jio Money"],
  },
  {
    type: "card",
    label: "Credit / Debit Card",
    icon: "💳",
    desc: "Track credit card spends and due dates",
    color: "from-slate-800 to-slate-600",
    providers: ["HDFC Credit Card", "SBI Credit Card", "ICICI Credit Card", "Axis Credit Card", "Kotak Credit Card", "AMEX", "Citi Card", "IndusInd Credit Card"],
  },
  {
    type: "investment",
    label: "Investment Account",
    icon: "📈",
    desc: "Zerodha, Groww, Upstox, mutual funds",
    color: "from-teal-600 to-emerald-400",
    providers: ["Zerodha", "Groww", "Upstox", "Angel One", "ICICI Direct", "HDFC Securities", "Kuvera", "INDmoney"],
  },
];

// ─── Step: Choose type ───────────────────────────────────────────────────────
function StepChooseType({ onSelect }: { onSelect: (t: AccountType) => void }) {
  return (
    <div className="space-y-4">
      <div className="text-center pb-2">
        <h2 className="text-xl font-bold text-slate-900">What would you like to add?</h2>
        <p className="mt-1 text-sm text-slate-500">Choose an account type to get started</p>
      </div>
      <div className="grid gap-3">
        {ACCOUNT_TYPES.map(t => (
          <button key={t.type} onClick={() => onSelect(t.type)}
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-blue-300 hover:shadow-md transition-all">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${t.color} text-2xl shadow`}>
              {t.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-900">{t.label}</p>
              <p className="text-sm text-slate-500">{t.desc}</p>
            </div>
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-300 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Step: Enter details ─────────────────────────────────────────────────────
function StepDetails({
  accountType,
  onBack,
  onNext,
}: {
  accountType: AccountType;
  onBack: () => void;
  onNext: (data: Record<string, string>) => void;
}) {
  const conf = ACCOUNT_TYPES.find(t => t.type === accountType)!;
  const [provider, setProvider] = useState(conf.providers[0]);
  const [nickname, setNickname] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [creditLimit, setCreditLimit] = useState("");

  const identifierLabel =
    accountType === "bank" ? "Account Number"
    : accountType === "upi" ? "UPI ID (e.g. user@ybl)"
    : accountType === "wallet" ? "Registered Mobile / Email"
    : accountType === "card" ? "Last 4 digits of card"
    : "Demat / Account ID";

  const identifierPlaceholder =
    accountType === "bank" ? "Enter account number"
    : accountType === "upi" ? "yourname@okicici"
    : accountType === "wallet" ? "+91 98765 43210"
    : accountType === "card" ? "4 digit suffix"
    : "ZRD......";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onNext({ provider, nickname: nickname || provider, identifier, ifsc, creditLimit });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-3 pb-2">
        <button type="button" onClick={onBack} className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18 9 12l6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${conf.color} text-xl`}>{conf.icon}</div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Add {conf.label}</h2>
          <p className="text-xs text-slate-500">Fill in the account details</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Provider */}
        <div className="grid gap-1.5">
          <label className="text-sm font-semibold text-slate-800">Provider / Bank</label>
          <select value={provider} onChange={e => setProvider(e.target.value)}
            className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100">
            {conf.providers.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {/* Nickname */}
        <div className="grid gap-1.5">
          <label className="text-sm font-semibold text-slate-800">Nickname (optional)</label>
          <input value={nickname} onChange={e => setNickname(e.target.value)} placeholder={`My ${conf.label}`}
            className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
        </div>

        {/* Identifier */}
        <div className="grid gap-1.5">
          <label className="text-sm font-semibold text-slate-800">{identifierLabel}</label>
          <input value={identifier} onChange={e => setIdentifier(e.target.value)} placeholder={identifierPlaceholder} required
            className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
        </div>

        {/* IFSC for bank */}
        {accountType === "bank" && (
          <div className="grid gap-1.5">
            <label className="text-sm font-semibold text-slate-800">IFSC Code</label>
            <input value={ifsc} onChange={e => setIfsc(e.target.value.toUpperCase())} placeholder="HDFC0001234" maxLength={11}
              className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
          </div>
        )}

        {/* Credit limit for card */}
        {accountType === "card" && (
          <div className="grid gap-1.5">
            <label className="text-sm font-semibold text-slate-800">Credit Limit (₹)</label>
            <input type="number" value={creditLimit} onChange={e => setCreditLimit(e.target.value)} placeholder="e.g. 500000"
              className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
          </div>
        )}
      </div>

      <button type="submit"
        className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow hover:bg-blue-500 transition-colors">
        Continue →
      </button>
    </form>
  );
}

// ─── Step: Verify (simulated) ────────────────────────────────────────────────
function StepVerify({
  accountType,
  data,
  onDone,
}: {
  accountType: AccountType;
  data: Record<string, string>;
  onDone: () => void;
}) {
  const conf = ACCOUNT_TYPES.find(t => t.type === accountType)!;
  const [phase, setPhase] = useState<"connecting" | "verifying" | "confirmed" | "failed">("connecting");
  const [log, setLog] = useState<string[]>([]);

  // Simulate async verification flow
  useState(() => {
    const steps = [
      { delay: 600,  msg: `🔗 Connecting to ${data.provider}…`,   phase: "connecting" as const },
      { delay: 1400, msg: `🔒 Establishing secure channel (TLS 1.3)`, phase: "connecting" as const },
      { delay: 2200, msg: `📡 Fetching account metadata…`,          phase: "verifying" as const },
      { delay: 3100, msg: `✅ Account verified successfully`,        phase: "confirmed" as const },
      { delay: 3500, msg: `💾 Saving to your profile…`,             phase: "confirmed" as const },
    ];

    steps.forEach(s => {
      setTimeout(() => {
        setLog(prev => [...prev, s.msg]);
        setPhase(s.phase);
        if (s.phase === "confirmed" && s.delay === 3500) {
          setTimeout(onDone, 500);
        }
      }, s.delay);
    });
  });

  return (
    <div className="space-y-6">
      <div className="text-center pb-2">
        <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${conf.color} text-3xl shadow-lg`}>
          {conf.icon}
        </div>
        <h2 className="text-xl font-bold text-slate-900">Verifying Account</h2>
        <p className="mt-1 text-sm text-slate-500">{data.nickname || data.provider}</p>
      </div>

      {/* Terminal-style log */}
      <div className="rounded-2xl bg-slate-900 p-4 font-mono text-xs space-y-2 min-h-36">
        {log.map((line, i) => (
          <div key={i} className="text-emerald-400 animate-fade-in">{line}</div>
        ))}
        {phase !== "confirmed" && (
          <div className="flex items-center gap-2 text-slate-500">
            <span className="inline-block h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span>Processing…</span>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-500">
          <span>{phase === "confirmed" ? "Verification complete" : "Verifying…"}</span>
          <span>{phase === "connecting" ? "30%" : phase === "verifying" ? "70%" : "100%"}</span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div className={`h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-700 ${phase === "connecting" ? "w-[30%]" : phase === "verifying" ? "w-[70%]" : "w-full"}`} />
        </div>
      </div>
    </div>
  );
}

// ─── Step: Done ───────────────────────────────────────────────────────────────
function StepDone({ data, accountType, onAddAnother, onGoBack }: {
  data: Record<string, string>;
  accountType: AccountType;
  onAddAnother: () => void;
  onGoBack: () => void;
}) {
  const conf = ACCOUNT_TYPES.find(t => t.type === accountType)!;

  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-green-500 shadow-lg shadow-emerald-500/30 animate-bounce">
        <svg viewBox="0 0 24 24" className="h-10 w-10 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-slate-900">Account Added! 🎉</h2>
        <p className="mt-2 text-slate-500 text-sm">Your account is now live and syncing in real time.</p>
      </div>

      {/* Account summary */}
      <div className={`rounded-2xl bg-gradient-to-br ${conf.color} p-5 text-white text-left shadow`}>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">{conf.icon}</span>
          <div>
            <p className="font-bold text-lg">{data.nickname || data.provider}</p>
            <p className="text-sm text-white/70">{conf.label}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 border-t border-white/20 pt-4">
          <div>
            <p className="text-xs text-white/60">Provider</p>
            <p className="text-sm font-semibold">{data.provider}</p>
          </div>
          {data.identifier && (
            <div>
              <p className="text-xs text-white/60">Identifier</p>
              <p className="text-sm font-semibold font-mono">{data.identifier.length > 12 ? data.identifier.slice(-4).padStart(data.identifier.length, "•") : data.identifier}</p>
            </div>
          )}
          <div>
            <p className="text-xs text-white/60">Status</p>
            <p className="text-sm font-semibold text-emerald-300">🟢 Active</p>
          </div>
          <div>
            <p className="text-xs text-white/60">Balance</p>
            <p className="text-sm font-semibold">Syncing…</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button onClick={onGoBack}
          className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow hover:bg-blue-500 transition-colors">
          View All Accounts →
        </button>
        <button onClick={onAddAnother}
          className="inline-flex h-12 w-full items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors">
          + Add Another Account
        </button>
      </div>
    </div>
  );
}

// ─── Progress indicator ───────────────────────────────────────────────────────
function ProgressBar({ step }: { step: Step }) {
  const steps: Step[] = ["type", "details", "verify", "done"];
  const current = steps.indexOf(step);
  const labels = ["Choose Type", "Details", "Verify", "Done"];

  return (
    <div className="flex items-center gap-2 mb-6">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all ${
              done ? "bg-emerald-500 text-white" : active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"
            }`}>
              {done ? "✓" : i + 1}
            </div>
            <span className={`text-xs font-semibold hidden sm:block ${active ? "text-slate-900" : "text-slate-400"}`}>{labels[i]}</span>
            {i < steps.length - 1 && (
              <div className={`h-0.5 flex-1 rounded-full transition-all ${done ? "bg-emerald-400" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function AddAccountPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("type");
  const [accountType, setAccountType] = useState<AccountType>("bank");
  const [formData, setFormData] = useState<Record<string, string>>({});

  function handleTypeSelect(t: AccountType) {
    setAccountType(t);
    setStep("details");
  }

  function handleDetailsNext(data: Record<string, string>) {
    setFormData(data);
    setStep("verify");
  }

  function handleVerified() {
    setStep("done");
  }

  function handleAddAnother() {
    setStep("type");
    setFormData({});
  }

  function goToAccounts() {
    router.push("/dashboard/accounts");
  }

  return (
    <div className="mx-auto max-w-lg space-y-0">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={goToAccounts}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18 9 12l6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Add Account</h1>
          <p className="text-sm text-slate-500">Connect a new account to track in real time</p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <ProgressBar step={step} />

        {step === "type" && <StepChooseType onSelect={handleTypeSelect} />}
        {step === "details" && (
          <StepDetails
            accountType={accountType}
            onBack={() => setStep("type")}
            onNext={handleDetailsNext}
          />
        )}
        {step === "verify" && (
          <StepVerify
            accountType={accountType}
            data={formData}
            onDone={handleVerified}
          />
        )}
        {step === "done" && (
          <StepDone
            data={formData}
            accountType={accountType}
            onAddAnother={handleAddAnother}
            onGoBack={goToAccounts}
          />
        )}
      </div>

      {/* Security note */}
      {step !== "done" && (
        <p className="mt-4 text-center text-xs text-slate-400">
          🔒 Bank-level 256-bit encryption · Read-only access · No credentials stored
        </p>
      )}
    </div>
  );
}
