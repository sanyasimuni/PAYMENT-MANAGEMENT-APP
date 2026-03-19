"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// ─── Types ─────────────────────────────────────────────────────────────────
type AccountType = "bank" | "upi" | "wallet" | "card" | "investment";

type Account = {
  id: string;
  name: string;
  provider: string;
  type: AccountType;
  number: string;         // masked
  balancePaise: number;
  currency: string;
  color: string;          // gradient classes
  icon: string;           // emoji
  status: "active" | "syncing" | "error";
  lastSynced: string;     // ISO
  creditLimit?: number;   // cards only (paise)
  upiId?: string;
};

type AccountEvent = {
  accountId: string;
  newBalance: number;
  delta: number;
  merchant: string;
  time: string;
};

// ─── Static account data ───────────────────────────────────────────────────
const BASE_ACCOUNTS: Account[] = [
  {
    id: "hdfc_savings",
    name: "HDFC Savings",
    provider: "HDFC Bank",
    type: "bank",
    number: "•••• •••• 4821",
    balancePaise: 8_45_234_00,
    currency: "INR",
    color: "from-red-600 to-rose-500",
    icon: "🏦",
    status: "active",
    lastSynced: new Date().toISOString(),
  },
  {
    id: "sbi_current",
    name: "SBI Current",
    provider: "State Bank of India",
    type: "bank",
    number: "•••• •••• 7732",
    balancePaise: 3_20_000_00,
    currency: "INR",
    color: "from-blue-700 to-blue-500",
    icon: "🏛️",
    status: "active",
    lastSynced: new Date().toISOString(),
  },
  {
    id: "icici_savings",
    name: "ICICI Savings",
    provider: "ICICI Bank",
    type: "bank",
    number: "•••• •••• 3391",
    balancePaise: 5_67_890_00,
    currency: "INR",
    color: "from-orange-600 to-amber-500",
    icon: "🏦",
    status: "active",
    lastSynced: new Date().toISOString(),
  },
  {
    id: "phonepe_upi",
    name: "PhonePe",
    provider: "PhonePe",
    type: "upi",
    number: "user@ybl",
    balancePaise: 12_450_00,
    currency: "INR",
    color: "from-purple-700 to-purple-500",
    icon: "📱",
    status: "active",
    lastSynced: new Date().toISOString(),
    upiId: "user@ybl",
  },
  {
    id: "gpay_upi",
    name: "Google Pay",
    provider: "Google Pay",
    type: "upi",
    number: "user@okicici",
    balancePaise: 8_200_00,
    currency: "INR",
    color: "from-blue-600 to-cyan-500",
    icon: "💳",
    status: "active",
    lastSynced: new Date().toISOString(),
    upiId: "user@okicici",
  },
  {
    id: "paytm_wallet",
    name: "Paytm Wallet",
    provider: "Paytm",
    type: "wallet",
    number: "+91 98765 43210",
    balancePaise: 5_670_00,
    currency: "INR",
    color: "from-sky-600 to-sky-400",
    icon: "👜",
    status: "active",
    lastSynced: new Date().toISOString(),
  },
  {
    id: "amazon_pay",
    name: "Amazon Pay",
    provider: "Amazon",
    type: "wallet",
    number: "user@amazon.in",
    balancePaise: 2_340_00,
    currency: "INR",
    color: "from-amber-500 to-orange-400",
    icon: "🛒",
    status: "active",
    lastSynced: new Date().toISOString(),
  },
  {
    id: "hdfc_card",
    name: "HDFC Regalia",
    provider: "HDFC Bank",
    type: "card",
    number: "•••• •••• •••• 4521",
    balancePaise: -1_23_400_00,   // outstanding (negative)
    currency: "INR",
    color: "from-slate-800 to-slate-600",
    icon: "💳",
    status: "active",
    lastSynced: new Date().toISOString(),
    creditLimit: 5_00_000_00,
  },
  {
    id: "axis_card",
    name: "Axis Ace Credit",
    provider: "Axis Bank",
    type: "card",
    number: "•••• •••• •••• 8832",
    balancePaise: -67_800_00,
    currency: "INR",
    color: "from-rose-700 to-rose-500",
    icon: "💳",
    status: "active",
    lastSynced: new Date().toISOString(),
    creditLimit: 2_00_000_00,
  },
  {
    id: "zerodha",
    name: "Zerodha Portfolio",
    provider: "Zerodha",
    type: "investment",
    number: "ZRD••••87",
    balancePaise: 45_67_890_00,
    currency: "INR",
    color: "from-teal-600 to-emerald-500",
    icon: "📈",
    status: "active",
    lastSynced: new Date().toISOString(),
  },
];

// ─── SSE for live balance updates ──────────────────────────────────────────
function useRealtimeAccounts() {
  const [accounts, setAccounts] = useState<Account[]>(BASE_ACCOUNTS);
  const [events, setEvents] = useState<AccountEvent[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Simulate real-time balance changes locally (no separate SSE needed)
    setConnected(true);
    const interval = setInterval(() => {
      const randomId = BASE_ACCOUNTS[Math.floor(Math.random() * BASE_ACCOUNTS.length)].id;
      const delta = (Math.random() > 0.4 ? -1 : 1) * Math.floor(Math.random() * 15000) * 100;
      const merchants = ["Swiggy", "Amazon", "Ola", "Zomato", "Flipkart", "GPay Transfer", "Salary", "Netflix", "Airtel", "ATM Withdraw"];
      const merchant = merchants[Math.floor(Math.random() * merchants.length)];

      setAccounts(prev => prev.map(a => {
        if (a.id !== randomId) return a;
        return { ...a, balancePaise: a.balancePaise + delta, lastSynced: new Date().toISOString(), status: "active" };
      }));

      setEvents(prev => [{
        accountId: randomId,
        newBalance: 0,
        delta,
        merchant,
        time: new Date().toISOString(),
      }, ...prev].slice(0, 8));
    }, 4000);

    return () => { clearInterval(interval); setConnected(false); };
  }, []);

  return { accounts, events, connected };
}

// ─── Helpers ───────────────────────────────────────────────────────────────
function inr(paise: number, showSign = false) {
  const abs = Math.abs(paise) / 100;
  const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(abs);
  if (!showSign) return fmt;
  return (paise >= 0 ? "+" : "−") + fmt;
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 5) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

const TYPE_LABELS: Record<AccountType, string> = {
  bank: "Bank Account",
  upi: "UPI",
  wallet: "Wallet",
  card: "Credit Card",
  investment: "Investment",
};

const TYPE_FILTER_OPTIONS = ["All", "Bank", "UPI", "Wallet", "Card", "Investment"] as const;

// ─── Live Clock ─────────────────────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="font-mono text-xs tabular-nums text-slate-400">{time}</span>;
}

// ─── Animated number ────────────────────────────────────────────────────────
function AnimNum({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current === value) return;
    const start = prev.current, end = value;
    const t0 = Date.now();
    const frame = () => {
      const p = Math.min((Date.now() - t0) / 500, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + (end - start) * e));
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    prev.current = value;
  }, [value]);
  return <>{new Intl.NumberFormat("en-IN").format(Math.abs(display / 100))}</>;
}

// ─── Account Card ───────────────────────────────────────────────────────────
function AccountCard({ account, event }: { account: Account; event?: AccountEvent }) {
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    if (!event) return;
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 1500);
    return () => clearTimeout(t);
  }, [event]);

  const isCard = account.type === "card";
  const isInvestment = account.type === "investment";
  const used = isCard && account.creditLimit ? Math.abs(account.balancePaise) : 0;
  const limit = account.creditLimit ?? 1;
  const usedPct = isCard ? Math.min(100, Math.round((used / limit) * 100)) : 0;

  return (
    <div className={`relative overflow-hidden rounded-2xl border transition-all duration-500 ${flash ? "border-blue-400 shadow-lg shadow-blue-100" : "border-slate-200 shadow-sm"} bg-white`}>
      {/* Gradient top bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${account.color}`} />

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${account.color} text-xl shadow`}>
              {account.icon}
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm">{account.name}</p>
              <p className="text-xs text-slate-400">{account.provider}</p>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              account.status === "active" ? "bg-emerald-50 text-emerald-700" :
              account.status === "syncing" ? "bg-blue-50 text-blue-700" : "bg-rose-50 text-rose-700"
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full ${
                account.status === "active" ? "bg-emerald-500 animate-pulse" :
                account.status === "syncing" ? "bg-blue-500 animate-spin" : "bg-rose-500"
              }`} />
              {account.status === "active" ? "Live" : account.status}
            </span>
          </div>
        </div>

        {/* Balance */}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            {isCard ? "Outstanding Balance" : isInvestment ? "Portfolio Value" : "Available Balance"}
          </p>
          <p className={`mt-1 text-3xl font-bold tabular-nums ${isCard ? "text-rose-600" : isInvestment ? "text-teal-600" : "text-slate-900"}`}>
            ₹<AnimNum value={account.balancePaise} />
          </p>

          {/* Card usage bar */}
          {isCard && account.creditLimit && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                <span>Used {usedPct}% of limit</span>
                <span>Limit: {inr(account.creditLimit)}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${usedPct > 80 ? "bg-rose-500" : usedPct > 50 ? "bg-amber-500" : "bg-emerald-500"}`}
                  style={{ width: `${usedPct}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Account number / UPI ID */}
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs font-mono text-slate-400">{account.upiId ?? account.number}</p>
          <p className="text-xs text-slate-400">Synced {timeAgo(account.lastSynced)}</p>
        </div>

        {/* Live event flash */}
        {flash && event && (
          <div className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold border ${
            event.delta > 0 ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"
          }`}>
            <span>{event.delta > 0 ? "↑" : "↓"}</span>
            <span>{inr(event.delta, true)} — {event.merchant}</span>
            <span className="ml-auto text-slate-400 font-normal">just now</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function AccountsRealtime() {
  const { accounts, events, connected } = useRealtimeAccounts();
  const [filter, setFilter] = useState<typeof TYPE_FILTER_OPTIONS[number]>("All");

  const filtered = accounts.filter(a => {
    if (filter === "All") return true;
    return a.type === filter.toLowerCase();
  });

  // Totals
  const bankTotal = accounts.filter(a => a.type === "bank").reduce((s, a) => s + a.balancePaise, 0);
  const walletTotal = accounts.filter(a => a.type === "wallet" || a.type === "upi").reduce((s, a) => s + a.balancePaise, 0);
  const cardOutstanding = accounts.filter(a => a.type === "card").reduce((s, a) => s + Math.abs(a.balancePaise), 0);
  const investTotal = accounts.filter(a => a.type === "investment").reduce((s, a) => s + a.balancePaise, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Accounts</h1>
          <p className="mt-1 text-sm text-slate-500">All your banks, UPI apps, wallets, cards &amp; investments — live.</p>
        </div>
        <div className="flex items-center gap-3">
          <LiveClock />
          <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${connected ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-50 text-slate-500"}`}>
            <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
            {connected ? "Syncing Live" : "Connecting…"}
          </div>
          <Link href="/dashboard/accounts/add"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-blue-600 bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 no-underline">
            + Add Account
          </Link>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Bank Balances", value: bankTotal, color: "text-slate-900", icon: "🏦" },
          { label: "Wallets & UPI", value: walletTotal, color: "text-sky-700", icon: "📱" },
          { label: "Card Outstanding", value: -cardOutstanding, color: "text-rose-700", icon: "💳" },
          { label: "Investments", value: investTotal, color: "text-teal-700", icon: "📈" },
        ].map(c => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">{c.icon}</span>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{c.label}</p>
            </div>
            <p className={`text-2xl font-bold tabular-nums ${c.color}`}>{inr(c.value)}</p>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-slate-400">Updating live</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TYPE_FILTER_OPTIONS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all ${filter === f ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>
            {f}
            <span className="ml-1.5 opacity-60">
              {f === "All" ? accounts.length : accounts.filter(a => a.type === f.toLowerCase()).length}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Account grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map(account => (
            <AccountCard
              key={account.id}
              account={account}
              event={events.find(e => e.accountId === account.id)}
            />
          ))}
        </div>

        {/* Right: Activity feed */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              <p className="text-sm font-semibold text-slate-900">Live Account Activity</p>
            </div>
            <div className="divide-y divide-slate-50 max-h-[420px] overflow-y-auto">
              {events.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-blue-500" />
                  Waiting for activity…
                </div>
              ) : events.map((ev, i) => {
                const acc = accounts.find(a => a.id === ev.accountId);
                return (
                  <div key={i} className="flex items-center gap-3 px-4 py-3">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${acc?.color ?? "from-slate-200 to-slate-300"} text-sm`}>
                      {acc?.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900">{ev.merchant}</p>
                      <p className="text-xs text-slate-400">{acc?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs font-bold tabular-nums ${ev.delta > 0 ? "text-emerald-600" : "text-rose-600"}`}>
                        {ev.delta > 0 ? "+" : "−"}₹{Math.abs(ev.delta / 100).toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-slate-400">{timeAgo(ev.time)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Net worth card */}
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-700 p-5 shadow-sm text-white">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Total Net Worth</p>
            <p className="text-4xl font-bold tabular-nums">
              ₹<AnimNum value={bankTotal + walletTotal + investTotal - cardOutstanding} />
            </p>
            <p className="mt-2 text-xs text-slate-400">Banks + Wallets + Investments − Cards</p>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
              <div>
                <p className="text-xs text-slate-400">Assets</p>
                <p className="text-sm font-bold text-emerald-400">{inr(bankTotal + walletTotal + investTotal)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Liabilities</p>
                <p className="text-sm font-bold text-rose-400">{inr(cardOutstanding)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
