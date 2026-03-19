"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type AccountSettingsUser = {
  name: string;
  email: string;
  phone: string | null;
  age: number | null;
  joinedAtIso: string;
};

type LinkedAccount = {
  id: string;
  provider: string;
  createdAtIso: string;
};

type Props = {
  user: AccountSettingsUser;
  linkedAccounts: LinkedAccount[];
};

function IconPin() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 3v3" strokeLinecap="round" />
      <path d="M16 3v3" strokeLinecap="round" />
      <path d="M4 6h16" strokeLinecap="round" />
      <path d="M6 6v14h12V6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconLock() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 11V8a5 5 0 0 1 10 0v3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11h12v10H6z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M12 22s8-4 8-10V6l-8-3-8 3v6c0 6 8 10 8 10Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9 12l2 2 4-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconEyeOff() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M3 3l18 18"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.6 10.6A2 2 0 0 0 12 14a2 2 0 0 0 1.4-.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.9 5.1A11 11 0 0 1 12 5c6.6 0 10 7 10 7a18.4 18.4 0 0 1-2.2 3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 6.2C3.9 8 2 12 2 12s3.4 7 10 7c1 0 2-.1 3-.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase();
}

function formatMonthYear(iso: string) {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(date);
}

function formatDate(iso: string) {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function providerLabel(provider: string) {
  const normalized = provider.trim().toLowerCase();
  if (normalized === "google") return "Google";
  return provider.slice(0, 1).toUpperCase() + provider.slice(1);
}

function Pill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
      <span className="text-slate-500">{icon}</span>
      <span>{label}</span>
    </span>
  );
}

function Switch({
  checked,
  onCheckedChange,
  labelledBy
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  labelledBy: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={() => onCheckedChange(!checked)}
      className={[
        "relative inline-flex h-7 w-12 items-center rounded-full border transition-colors",
        checked ? "border-orange-600 bg-orange-600" : "border-slate-200 bg-slate-200"
      ].join(" ")}
    >
      <span
        className={[
          "inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-6" : "translate-x-1"
        ].join(" ")}
      />
    </button>
  );
}

export default function AccountSettings({ user: initialUser, linkedAccounts }: Props) {
  const [user, setUser] = useState<AccountSettingsUser>(initialUser);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState(initialUser.name);
  const [editPhone, setEditPhone] = useState(initialUser.phone ?? "");
  const [editAge, setEditAge] = useState(initialUser.age ? String(initialUser.age) : "");
  const [location, setLocation] = useState<string>("Not set");
  const [editLocation, setEditLocation] = useState<string>("Not set");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  const notificationKeyPrefix = "pm.accountSettings.";

  useEffect(() => {
    const keys = {
      emailAlerts: `${notificationKeyPrefix}emailAlerts`,
      pushNotifications: `${notificationKeyPrefix}pushNotifications`,
      marketing: `${notificationKeyPrefix}marketing`,
      location: `${notificationKeyPrefix}location`
    };

    const storedEmail = window.localStorage.getItem(keys.emailAlerts);
    const storedPush = window.localStorage.getItem(keys.pushNotifications);
    const storedMarketing = window.localStorage.getItem(keys.marketing);
    const storedLocation = window.localStorage.getItem(keys.location);

    if (storedEmail !== null) setEmailAlerts(storedEmail === "1");
    if (storedPush !== null) setPushNotifications(storedPush === "1");
    if (storedMarketing !== null) setMarketing(storedMarketing === "1");
    if (storedLocation !== null && storedLocation.trim()) setLocation(storedLocation);

    setPreferencesLoaded(true);
  }, []);

  useEffect(() => {
    if (!preferencesLoaded) return;
    window.localStorage.setItem(`${notificationKeyPrefix}emailAlerts`, emailAlerts ? "1" : "0");
  }, [emailAlerts, preferencesLoaded]);

  useEffect(() => {
    if (!preferencesLoaded) return;
    window.localStorage.setItem(`${notificationKeyPrefix}pushNotifications`, pushNotifications ? "1" : "0");
  }, [pushNotifications, preferencesLoaded]);

  useEffect(() => {
    if (!preferencesLoaded) return;
    window.localStorage.setItem(`${notificationKeyPrefix}marketing`, marketing ? "1" : "0");
  }, [marketing, preferencesLoaded]);

  useEffect(() => {
    if (!preferencesLoaded) return;
    window.localStorage.setItem(`${notificationKeyPrefix}location`, location);
  }, [location, preferencesLoaded]);

  useEffect(() => {
    if (!isEditOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsEditOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditOpen]);

  const linkedAccountsLabel = useMemo(() => {
    if (linkedAccounts.length === 0) return "No linked accounts yet";
    if (linkedAccounts.length === 1) return "1 linked account";
    return `${linkedAccounts.length} linked accounts`;
  }, [linkedAccounts.length]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Account Settings</h1>
        <p className="mt-2 text-slate-600">Manage your profile, security, and integration preferences.</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-5">
          <h2 className="text-base font-semibold text-slate-900">Profile Details</h2>
          <button
            type="button"
            onClick={() => {
              setEditName(user.name);
              setEditPhone(user.phone ?? "");
              setEditAge(user.age ? String(user.age) : "");
              setEditLocation(location);
              setSaveError(null);
              setIsEditOpen(true);
            }}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-orange-500"
          >
            Edit Profile
          </button>
        </div>

        <div className="px-6 py-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-100 to-orange-100 text-2xl font-semibold text-orange-700">
                {getInitials(user.name)}
              </div>
              <button
                type="button"
                title="Avatar upload coming soon"
                className="absolute bottom-1 right-1 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 7h16v10H4z" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M9 11l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <div className="min-w-0">
              <p className="text-lg font-semibold text-slate-900">{user.name}</p>
              <p className="truncate text-sm text-slate-600">{user.email}</p>
              <p className="mt-1 text-sm text-slate-600">{user.phone ? user.phone : "Phone not set"}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Pill icon={<IconPin />} label={location} />
                <Pill icon={<IconCalendar />} label={`Joined ${formatMonthYear(user.joinedAtIso)}`} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">Security &amp; Access</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-700">
                <IconLock />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">Password</p>
                <p className="mt-1 text-sm text-slate-600">Update your password regularly to stay secure.</p>
                <Link
                  href="/forgot-password"
                  className="mt-4 inline-flex text-sm font-semibold text-orange-700 no-underline hover:text-orange-600"
                >
                  Change Password
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <IconShield />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">Two-Factor Auth</p>
                <p className="mt-1 text-sm text-slate-600">Secure your account with an extra layer of safety.</p>
                <button
                  type="button"
                  disabled
                  className="mt-4 inline-flex text-sm font-semibold text-emerald-700 opacity-60"
                  title="Coming soon"
                >
                  Enable 2FA
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">Linked Accounts</h2>
            <p className="text-sm text-slate-500">{linkedAccountsLabel}</p>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {linkedAccounts.length === 0 ? (
            <div className="px-6 py-6 text-sm text-slate-600">No linked accounts yet. Linking new providers is coming soon.</div>
          ) : (
            linkedAccounts.map((account) => (
              <div key={account.id} className="flex items-center gap-4 px-6 py-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-700">
                  {providerLabel(account.provider).slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{providerLabel(account.provider)} Account</p>
                  <p className="text-xs text-slate-500">Connected · {formatDate(account.createdAtIso)}</p>
                </div>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  title="Manage link (coming soon)"
                  aria-label="Manage linked account"
                >
                  <IconEyeOff />
                </button>
              </div>
            ))
          )}

          <div className="px-6 py-5">
            <button
              type="button"
              disabled
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm font-semibold text-slate-600 opacity-70"
              title="Coming soon"
            >
              <span className="text-lg leading-none">+</span>
              Add New Account
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-base font-semibold text-slate-900">Notification Preferences</h2>
        </div>

        <div className="divide-y divide-slate-200 px-6">
          <div className="flex items-center gap-4 py-5">
            <div className="min-w-0 flex-1">
              <p id="email-alerts" className="text-sm font-semibold text-slate-900">
                Email Alerts
              </p>
              <p className="mt-1 text-sm text-slate-600">Receive weekly summaries and account activity.</p>
            </div>
            <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} labelledBy="email-alerts" />
          </div>

          <div className="flex items-center gap-4 py-5">
            <div className="min-w-0 flex-1">
              <p id="push-notifs" className="text-sm font-semibold text-slate-900">
                Push Notifications
              </p>
              <p className="mt-1 text-sm text-slate-600">Get notified about large transactions and suspicious activity.</p>
            </div>
            <Switch checked={pushNotifications} onCheckedChange={setPushNotifications} labelledBy="push-notifs" />
          </div>

          <div className="flex items-center gap-4 py-5">
            <div className="min-w-0 flex-1">
              <p id="marketing-comms" className="text-sm font-semibold text-slate-900">
                Marketing Communications
              </p>
              <p className="mt-1 text-sm text-slate-600">Hear about new features and financial tips.</p>
            </div>
            <Switch checked={marketing} onCheckedChange={setMarketing} labelledBy="marketing-comms" />
          </div>
        </div>
      </section>

      {isEditOpen ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4 py-10">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setIsEditOpen(false)} />
          <div role="dialog" aria-modal="true" className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <p className="text-base font-semibold text-slate-900">Edit Profile</p>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12" strokeLinecap="round" />
                  <path d="M18 6 6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <form
              className="space-y-4 px-6 py-6"
              onSubmit={async (event) => {
                event.preventDefault();
                if (isSaving) return;
                if (!event.currentTarget.reportValidity()) return;

                setIsSaving(true);
                setSaveError(null);
                try {
                  const res = await fetch("/api/user/profile", {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                      name: editName,
                      phone: editPhone,
                      age: editAge
                    })
                  });

                  const json = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setSaveError(String(json?.error ?? "Failed to update profile."));
                    return;
                  }

                  setUser((prev) => ({
                    ...prev,
                    name: String(json?.user?.name ?? prev.name),
                    phone: (json?.user?.phone as string | null | undefined) ?? prev.phone,
                    age: (json?.user?.age as number | null | undefined) ?? prev.age
                  }));
                  setLocation(editLocation.trim() ? editLocation.trim() : "Not set");
                  setIsEditOpen(false);
                } catch {
                  setSaveError("Failed to update profile.");
                } finally {
                  setIsSaving(false);
                }
              }}
            >
              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700" htmlFor="phone">
                  Phone (optional)
                </label>
                <input
                  id="phone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="+1 555 0100"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700" htmlFor="location">
                  Location (optional)
                </label>
                <input
                  id="location"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="San Francisco, CA"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-semibold text-slate-700" htmlFor="age">
                  Age (optional)
                </label>
                <input
                  id="age"
                  inputMode="numeric"
                  value={editAge}
                  onChange={(e) => setEditAge(e.target.value)}
                  placeholder="28"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                />
              </div>

              {saveError ? (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{saveError}</p>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-orange-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-orange-500 disabled:opacity-60"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
