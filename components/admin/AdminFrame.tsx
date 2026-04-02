"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import LogoutButton from "@/components/LogoutButton";
import Logo from "@/components/Logo";

type AdminSummary = {
  name: string;
  email: string;
};

function IconDashboard() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h7v7H4z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 4h7v7h-7z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 13h7v7H4z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 13h7v7h-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUsers() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21a7 7 0 1 0-14 0" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M23 21a7 7 0 0 0-6-6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 3a4 4 0 0 1 0 8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSubs() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16v10H4z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 11h6" strokeLinecap="round" />
    </svg>
  );
}

function IconLogs() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 6h16" strokeLinecap="round" />
      <path d="M4 12h16" strokeLinecap="round" />
      <path d="M4 18h10" strokeLinecap="round" />
    </svg>
  );
}

function IconPlug() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 7V3" strokeLinecap="round" />
      <path d="M15 7V3" strokeLinecap="round" />
      <path d="M12 12v9" strokeLinecap="round" />
      <path d="M7 7h10v5a5 5 0 0 1-10 0V7Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconChart() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 20V10" strokeLinecap="round" />
      <path d="M10 20V4" strokeLinecap="round" />
      <path d="M16 20v-7" strokeLinecap="round" />
      <path d="M22 20V8" strokeLinecap="round" />
    </svg>
  );
}

function IconMessages() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
}

export default function AdminFrame({ admin, children }: { admin: AdminSummary; children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const items = useMemo(
    () => [
      { href: "/admin", label: "Dashboard", icon: <IconDashboard /> },
      { href: "/admin/users", label: "User Management", icon: <IconUsers /> },
      { href: "/admin/subscriptions", label: "Subscriptions", icon: <IconSubs /> },
      { href: "/admin/logs", label: "System Logs", icon: <IconLogs /> },
      { href: "/admin/integrations", label: "Integrations", icon: <IconPlug /> },
      { href: "/admin/revenue", label: "Revenue Analytics", icon: <IconChart /> },
      { href: "/admin/support", label: "Support Inbox", icon: <IconMessages /> }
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
          active ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-100"
        ].join(" ")}
      >
        <span className={active ? "text-blue-700" : "text-slate-500 group-hover:text-slate-700"}>{icon}</span>
        {label}
      </Link>
    );
  }

  const sidebar = (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="p-5">
        <div className="flex items-center gap-3">
          <Logo className="h-10 w-10" />
          <div>
            <p className="text-sm font-semibold text-slate-900">UNITRAPAY Manager</p>
            <p className="text-xs text-slate-500">SaaS Admin</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 pb-3">
        <div className="space-y-1">
          {items.map((i) => (
            <NavLink key={i.href} href={i.href} label={i.label} icon={i.icon} />
          ))}
        </div>
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
            {getInitials(admin.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{admin.name}</p>
            <p className="truncate text-xs text-slate-500">{admin.email}</p>
          </div>
        </div>
        <div className="mt-3">
          <LogoutButton />
        </div>
      </div>
    </aside>
  );

  return (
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

              <p className="text-lg font-semibold text-slate-900 hidden">Admin Panel</p>

              <div className="ml-auto flex items-center gap-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-800">
                  {getInitials(admin.name)}
                </div>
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
  );
}

