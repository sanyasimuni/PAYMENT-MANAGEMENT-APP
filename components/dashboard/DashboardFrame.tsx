"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import { NotificationProvider } from "@/components/NotificationProvider";
import { NotificationBell } from "@/components/NotificationBell";
import Logo from "@/components/Logo";


type UserSummary = {
  id: string;
  name: string;
  email: string;
  plan: "FREE" | "PREMIUM";
  avatarUrl?: string | null;
};

function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h7v7H4z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 4h7v7h-7z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 13h7v7H4z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 13h7v7h-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCard() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16v10H4z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 11h6" strokeLinecap="round" />
    </svg>
  );
}

function IconArrows() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 7h10v10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 17 17 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSend() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="m22 2-7 20-4-9-9-4Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 2 11 13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconReceive() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="7 10 12 15 17 10" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" x2="12" y1="15" y2="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


function IconPie() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 1 1-9-9v9Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 12h-9V3a9 9 0 0 1 9 9Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconBars() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 20V10" strokeLinecap="round" />
      <path d="M10 20V4" strokeLinecap="round" />
      <path d="M16 20v-7" strokeLinecap="round" />
      <path d="M22 20V8" strokeLinecap="round" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.4 15a7.7 7.7 0 0 0 .1-2l2-1.2-2-3.5-2.3.7a7.7 7.7 0 0 0-1.7-1l-.3-2.4h-4l-.3 2.4a7.7 7.7 0 0 0-1.7 1l-2.3-.7-2 3.5 2 1.2a7.7 7.7 0 0 0 0 2l-2 1.2 2 3.5 2.3-.7c.5.4 1.1.7 1.7 1l.3 2.4h4l.3-2.4c.6-.3 1.2-.6 1.7-1l2.3.7 2-3.5-2-1.2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMessage() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M21 14a4 4 0 0 1-4 4H8l-5 3V6a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconQuestion() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function IconUpgrade() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M12 2v20" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m17 7-5-5-5 5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 20v-8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.1" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 21 16.7 16.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconLogout() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="16 17 21 12 16 7" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="21" x2="9" y1="12" y2="12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
}

function UpgradeCard() {
  return (
    <div className="mx-4 mb-6 rounded-[2rem] bg-indigo-50 p-6 text-center ring-1 ring-indigo-100/50">
      <div className="inline-block rounded-lg bg-white px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600 shadow-sm">
        PRO FEATURE
      </div>
      <p className="mt-4 text-xs font-bold leading-relaxed text-slate-600">
        Unlock advanced multi-gateway streaming data.
      </p>
      <Link
        href="/choose-plan"
        className="mt-5 flex h-11 w-full items-center justify-center rounded-2xl bg-indigo-600 text-[11px] font-black uppercase tracking-widest text-white no-underline shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98]"
      >
        Upgrade Plan
      </Link>
    </div>
  );
}

export default function DashboardFrame({ user, children }: { user: UserSummary; children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = useMemo(
    () => [
      { href: "/dashboard", label: "Dashboard", icon: <IconGrid /> },
      { href: "/dashboard/send", label: "Send Money", icon: <IconSend /> },
      { href: "/dashboard/receive", label: "Receive Money", icon: <IconReceive /> },
      { href: "/dashboard/accounts", label: "Accounts", icon: <IconCard /> },
      { href: "/dashboard/transactions", label: "Transactions", icon: <IconArrows /> },
      { href: "/dashboard/budgets", label: "Budgets", icon: <IconPie /> },
      { href: "/dashboard/reports", label: "Reports", icon: <IconBars /> },
      { href: "/dashboard/settings", label: "Settings", icon: <IconSettings /> }
    ],

    []
  );

  function NavLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
    const active = pathname === href;
    return (
      <Link
        href={href}
        onClick={() => setIsMobileOpen(false)}
        className={[
          "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold no-underline transition",
          active ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-slate-100"
        ].join(" ")}
      >
        <span className={active ? "text-white" : "text-slate-500 group-hover:text-slate-700"}>{icon}</span>
        {label}
      </Link>
    );
  }

  const sidebar = (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="p-7 border-b border-slate-100/50">
        <Link href="/dashboard" className="no-underline">
          <Logo />
        </Link>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/settings" className="group relative shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-11 w-11 rounded-2xl object-cover shadow-md ring-2 ring-white transition group-hover:scale-110 group-active:scale-95"
              />
            ) : (
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition group-hover:scale-110 group-active:scale-95">
                {getInitials(user.name)}
              </div>
            )}
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 shadow-sm" />
          </Link>
          <div className="min-w-0">
            <h4 className="truncate text-sm font-bold text-slate-900">{user.name}</h4>
            <p className="mt-0.5 text-[9px] font-black uppercase tracking-[0.1em] text-blue-600">
              {user.plan === "PREMIUM" ? "Premium Member" : "Free Member"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 pb-6">
        <div className="space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} icon={item.icon} />
          ))}
        </div>
      </nav>

      {user.plan !== "PREMIUM" && <UpgradeCard />}

      <div className="space-y-1 border-t border-slate-100 p-4">
        <Link
          href="/dashboard/support"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 no-underline transition hover:bg-slate-100 hover:text-slate-900"
        >
          <IconQuestion />
          Support
        </Link>
        <div className="flex items-center gap-3 rounded-xl px-4 py-1 text-sm font-semibold text-slate-500 no-underline transition hover:bg-slate-100 hover:text-slate-900">
           <IconLogout />
           <LogoutButton />
        </div>
      </div>
    </aside>
  );

  return (
    <NotificationProvider userId={user.id}>
      <div className="min-h-dvh bg-slate-50">
        <div className="flex min-h-dvh">
          <div className="hidden lg:block">{sidebar}</div>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
              <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(true)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
                  aria-label="Open menu"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 6h16" strokeLinecap="round" />
                    <path d="M4 12h16" strokeLinecap="round" />
                    <path d="M4 18h16" strokeLinecap="round" />
                  </svg>
                </button>

                {/* Unified Dashboard removed at user request */}

                <div className="ml-auto hidden max-w-xl flex-1 items-center md:flex">
                  <div className="relative w-full">
                    <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                      <IconSearch />
                    </div>
                    <input
                      placeholder="Search data..."
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="ml-auto flex items-center gap-2 md:ml-3">
                  <NotificationBell />
                  <button
                    type="button"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    aria-label="Messages"
                  >
                    <IconMessage />
                  </button>
                  <Link
                    href="/dashboard/settings"
                    className="group relative ml-1 inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white shadow-md transition hover:scale-110 active:scale-95"
                  >
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-400 to-orange-500 text-sm font-black text-white">
                        {getInitials(user.name)}
                      </div>
                    )}
                  </Link>
                </div>
              </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
          </div>
        </div>

        {isMobileOpen ? (
          <div className="fixed inset-0 z-30 lg:hidden">
            <div className="absolute inset-0 bg-slate-900/30" onClick={() => setIsMobileOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-80 max-w-[85vw] shadow-xl">{sidebar}</div>
          </div>
        ) : null}
      </div>
    </NotificationProvider>
  );
}

