"use client";

import { useEffect, useRef, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
type UserProps = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  age: number | null;
  avatarUrl: string | null;
  twoFaEnabled: boolean;
  plan: string;
  joinedAtIso: string;
};

// ─── Toast ────────────────────────────────────────────────────────────────────
type Toast = { id: number; message: string; type: "success" | "error" | "info" };

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const add = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  };
  return { toasts, add };
}

function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className={`animate-slide-up flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-xl ${
          t.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" :
          t.type === "error" ? "border-rose-200 bg-rose-50 text-rose-800" :
          "border-blue-200 bg-blue-50 text-blue-800"
        }`}>
          <span>{t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── Section wrapper ─────────────────────────────────────────────────────────
function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-slate-100 px-6 py-4">
        <p className="font-bold text-slate-900">{title}</p>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

// ─── Field ───────────────────────────────────────────────────────────────────
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label className="text-sm font-semibold text-slate-800">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:opacity-60 transition";

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Uppercase", ok: /[A-Z]/.test(password) },
    { label: "Lowercase", ok: /[a-z]/.test(password) },
    { label: "Number", ok: /\d/.test(password) },
    { label: "Special char", ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const barColor = score <= 1 ? "bg-rose-500" : score <= 2 ? "bg-amber-500" : score <= 3 ? "bg-yellow-400" : score <= 4 ? "bg-blue-500" : "bg-emerald-500";
  const label = ["Very Weak", "Weak", "Fair", "Good", "Strong"][score - 1] ?? "";

  if (!password) return null;
  return (
    <div className="space-y-2 mt-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500">Strength</span>
        <span className={`font-semibold ${score >= 4 ? "text-emerald-600" : score >= 3 ? "text-blue-600" : "text-rose-600"}`}>{label}</span>
      </div>
      <div className="flex gap-1">
        {[1,2,3,4,5].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= score ? barColor : "bg-slate-200"}`} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {checks.map(c => (
          <span key={c.label} className={`text-xs font-medium ${c.ok ? "text-emerald-600" : "text-slate-400"}`}>
            {c.ok ? "✓" : "○"} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Avatar upload ────────────────────────────────────────────────────────────
function AvatarUploader({ initial, name, onUpdate }: { initial: string | null; name: string; onUpdate: (url: string) => void }) {
  const [preview, setPreview] = useState<string | null>(initial);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toasts, add } = useToast();

  function getInitials(n: string) {
    const parts = n.trim().split(/\s+/);
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  async function handleFile(file: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      add("Only JPEG, PNG, WebP, or GIF allowed", "error"); return;
    }
    if (file.size > 2 * 1024 * 1024) { add("File must be under 2 MB", "error"); return; }

    // Local preview
    const reader = new FileReader();
    reader.onload = e => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true); setProgress(10);
    const fd = new FormData(); fd.append("avatar", file);

    try {
      const res = await (async () => {
        // Fake progress
        const int = setInterval(() => setProgress(p => Math.min(p + 15, 80)), 300);
        const r = await fetch("/api/profile/avatar", { method: "POST", body: fd });
        clearInterval(int); setProgress(95);
        return r;
      })();
      const data = await res.json();
      if (!res.ok) { add(data.error ?? "Upload failed", "error"); return; }
      setProgress(100);
      onUpdate(data.avatarUrl);
      add("Profile photo updated!", "success");
    } catch {
      add("Upload failed. Try again.", "error");
    } finally {
      setTimeout(() => { setUploading(false); setProgress(0); }, 800);
    }
  }

  return (
    <>
      <Toasts toasts={toasts} />
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative group shrink-0">
          {preview ? (
            <img src={preview} alt="Avatar" className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg ring-2 ring-blue-100" />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-3xl font-bold text-white shadow-lg">
              {getInitials(name)}
            </div>
          )}
          <button onClick={() => fileRef.current?.click()}
            className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-white text-xs font-semibold">📷 Change</span>
          </button>
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/60">
              <div className="text-white text-xs font-bold">{progress}%</div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 sm:items-start">
          <div className="flex gap-2">
            <button onClick={() => fileRef.current?.click()} disabled={uploading}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 transition">
              📷 Upload Photo
            </button>
            {preview && (
              <button onClick={() => { setPreview(null); onUpdate(""); }} disabled={uploading}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition">
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400">JPG, PNG, WebP or GIF · Max 2 MB</p>
          {uploading && (
            <div className="w-40 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-blue-500 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>

        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      </div>
    </>
  );
}

// ─── Main Profile page ────────────────────────────────────────────────────────
export default function ProfilePage({ user: initial }: { user: UserProps }) {
  const { toasts, add } = useToast();

  const [user, setUser] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Edit profile
  const [name, setName] = useState(initial.name);
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [age, setAge] = useState(initial.age ? String(initial.age) : "");

  async function saveProfile() {
    if (!name.trim()) { add("Name is required", "error"); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/profile/update", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: name.trim(), phone: phone.trim() || null, age: age ? Number(age) : null }) });
      const data = await res.json();
      if (!res.ok) { add(data.error ?? "Save failed", "error"); return; }
      setUser(u => ({ ...u, name: data.user.name, phone: data.user.phone, age: data.user.age }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      add("Profile updated successfully!", "success");
    } catch {
      add("Network error. Please try again.", "error");
    } finally { setSaving(false); }
  }

  // Change password
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);

  async function changePassword() {
    if (newPwd !== confirmPwd) { add("Passwords do not match", "error"); return; }
    if (newPwd.length < 8) { add("Password must be at least 8 characters", "error"); return; }
    setPwdSaving(true);
    try {
      const res = await fetch("/api/profile/change-password", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ currentPassword: curPwd, newPassword: newPwd }) });
      const data = await res.json();
      if (!res.ok) { add(data.error ?? "Password change failed", "error"); return; }
      setCurPwd(""); setNewPwd(""); setConfirmPwd("");
      add("Password changed successfully!", "success");
    } finally { setPwdSaving(false); }
  }

  // 2FA
  const [twoFaLoading, setTwoFaLoading] = useState(false);
  const [totpUri, setTotpUri] = useState<string | null>(null);
  const [show2faModal, setShow2faModal] = useState(false);

  async function toggle2FA() {
    setTwoFaLoading(true);
    try {
      const enable = !user.twoFaEnabled;
      const res = await fetch("/api/profile/2fa", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ enable }) });
      const data = await res.json();
      if (!res.ok) { add(data.error ?? "Failed", "error"); return; }
      setUser(u => ({ ...u, twoFaEnabled: data.twoFaEnabled }));
      if (data.totpUri) { setTotpUri(data.totpUri); setShow2faModal(true); }
      add(data.twoFaEnabled ? "2FA enabled!" : "2FA disabled", data.twoFaEnabled ? "success" : "info");
    } finally { setTwoFaLoading(false); }
  }

  // Forgot password simulation
  const [fpEmail, setFpEmail] = useState(initial.email);
  const [fpSending, setFpSending] = useState(false);
  const [fpSent, setFpSent] = useState(false);
  const [fpCountdown, setFpCountdown] = useState(0);

  async function sendForgotPassword() {
    setFpSending(true);
    await new Promise(r => setTimeout(r, 1500)); // simulate API
    setFpSent(true); setFpSending(false); setFpCountdown(60);
    add(`Reset link sent to ${fpEmail}`, "success");
  }

  useEffect(() => {
    if (fpCountdown <= 0) return;
    const t = setTimeout(() => setFpCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [fpCountdown]);

  const joinDate = new Date(initial.joinedAtIso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <Toasts toasts={toasts} />

      {/* 2FA Modal */}
      {show2faModal && totpUri && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Scan with Authenticator</h3>
            <p className="text-sm text-slate-500 mb-4">Use Google Authenticator or Authy to scan this QR code.</p>
            {/* Fake QR - in production use a real QR library */}
            <div className="mx-auto w-40 h-40 rounded-xl border-2 border-slate-200 flex items-center justify-center bg-slate-50 mb-4">
              <div className="text-4xl">📱</div>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 mb-4">
              <p className="text-xs font-mono break-all text-slate-700">{totpUri}</p>
            </div>
            <button onClick={() => setShow2faModal(false)}
              className="w-full h-12 rounded-2xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-500">
              Done — 2FA Enabled ✓
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Profile & Security</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your account, security settings, and preferences.</p>
        </div>

        {/* Profile photo + identity */}
        <Section title="Profile Photo" subtitle="Your photo is shown across the app">
          <AvatarUploader
            initial={user.avatarUrl}
            name={user.name}
            onUpdate={url => setUser(u => ({ ...u, avatarUrl: url || null }))}
          />
        </Section>

        {/* Personal information */}
        <Section title="Personal Information" subtitle="Update your name, phone and age">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name">
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className={inputCls} />
            </Field>
            <Field label="Email Address">
              <input value={user.email} disabled className={`${inputCls} cursor-not-allowed`} />
            </Field>
            <Field label="Phone Number">
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" type="tel" className={inputCls} />
            </Field>
            <Field label="Age">
              <input value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 28" type="number" min={13} max={120} className={inputCls} />
            </Field>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>🗓</span> Member since {joinDate}
              <span className="ml-2 inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                {user.plan} Plan
              </span>
            </div>
            <button
              onClick={saveProfile}
              disabled={saving}
              className={`inline-flex h-11 items-center gap-2 rounded-xl px-6 text-sm font-bold text-white transition-all duration-300 disabled:opacity-60 ${
                saved
                  ? "bg-emerald-500 scale-[1.02] shadow-lg shadow-emerald-500/30"
                  : "bg-blue-600 hover:bg-blue-500 hover:shadow-md hover:shadow-blue-500/25 hover:scale-[1.01]"
              }`}
            >
              {saving ? (
                <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Saving…</>
              ) : saved ? (
                <><span>✓</span> Saved!</>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </Section>

        {/* Change Password */}
        <Section title="Change Password" subtitle="Update your login password">
          <div className="grid gap-4 max-w-md">
            <Field label="Current Password">
              <div className="relative">
                <input type={showCur ? "text" : "password"} value={curPwd} onChange={e => setCurPwd(e.target.value)}
                  placeholder="Your current password" className={inputCls} />
                <button type="button" onClick={() => setShowCur(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showCur ? "🙈" : "👁"}
                </button>
              </div>
            </Field>
            <Field label="New Password">
              <div className="relative">
                <input type={showNew ? "text" : "password"} value={newPwd} onChange={e => setNewPwd(e.target.value)}
                  placeholder="Min 8 characters" className={inputCls} />
                <button type="button" onClick={() => setShowNew(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showNew ? "🙈" : "👁"}
                </button>
              </div>
              <PasswordStrength password={newPwd} />
            </Field>
            <Field label="Confirm New Password">
              <input type="password" value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} placeholder="Repeat new password" className={`${inputCls} ${confirmPwd && confirmPwd !== newPwd ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : ""}`} />
              {confirmPwd && confirmPwd !== newPwd && <p className="text-xs text-rose-600 mt-1">Passwords do not match</p>}
              {confirmPwd && confirmPwd === newPwd && newPwd.length >= 8 && <p className="text-xs text-emerald-600 mt-1">✓ Passwords match</p>}
            </Field>
          </div>
          <div className="mt-5 pt-5 border-t border-slate-100">
            <button onClick={changePassword} disabled={!curPwd || !newPwd || !confirmPwd || newPwd !== confirmPwd || pwdSaving}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50 transition">
              {pwdSaving ? <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Updating…</> : "🔑 Update Password"}
            </button>
          </div>
        </Section>

        {/* Two-Factor Authentication */}
        <Section title="Two-Factor Authentication" subtitle="Add an extra layer of security to your account">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${user.twoFaEnabled ? "bg-emerald-100" : "bg-slate-100"}`}>
                🔐
              </div>
              <div>
                <p className="font-semibold text-slate-900">Authenticator App (TOTP)</p>
                <p className="text-sm text-slate-500">
                  {user.twoFaEnabled
                    ? "2FA is active — your account is protected"
                    : "Not enabled — your account uses only password"}
                </p>
              </div>
            </div>
            <button onClick={toggle2FA} disabled={twoFaLoading}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${user.twoFaEnabled ? "bg-emerald-500" : "bg-slate-200"} disabled:opacity-60`}>
              <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${user.twoFaEnabled ? "translate-x-6" : "translate-x-1"}`} />
            </button>
          </div>

          {user.twoFaEnabled && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-3">
              <span className="text-emerald-500 text-xl">✅</span>
              <div>
                <p className="text-sm font-semibold text-emerald-900">2FA is enabled</p>
                <p className="text-xs text-emerald-700">Use your authenticator app every time you log in.</p>
              </div>
            </div>
          )}

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold text-slate-700 mb-1">Supported apps</p>
            <div className="flex flex-wrap gap-2">
              {["Google Authenticator", "Microsoft Authenticator", "Authy", "1Password"].map(app => (
                <span key={app} className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs text-slate-600">{app}</span>
              ))}
            </div>
          </div>
        </Section>

        {/* Forgot / Reset Password */}
        <Section title="Forgot Password" subtitle="Send a password reset link to your email">
          <div className="max-w-md space-y-4">
            <Field label="Email Address">
              <input value={fpEmail} onChange={e => setFpEmail(e.target.value)} type="email" disabled={fpSent}
                className={`${inputCls} ${fpSent ? "cursor-not-allowed" : ""}`} />
            </Field>

            {fpSent ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📧</span>
                  <div>
                    <p className="font-semibold text-emerald-900 text-sm">Reset link sent!</p>
                    <p className="text-xs text-emerald-700">Check your inbox at <strong>{fpEmail}</strong></p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setFpSent(false); setFpCountdown(0); }} disabled={fpCountdown > 0}
                    className="text-xs font-semibold text-emerald-700 hover:underline disabled:opacity-40">
                    {fpCountdown > 0 ? `Resend in ${fpCountdown}s` : "Resend email"}
                  </button>
                  {fpCountdown > 0 && (
                    <div className="flex-1 h-1 rounded-full bg-emerald-200 overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-500 transition-all duration-1000" style={{ width: `${(fpCountdown / 60) * 100}%` }} />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <button onClick={sendForgotPassword} disabled={!fpEmail || fpSending}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50 transition">
                {fpSending ? (
                  <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Sending…</>
                ) : "📧 Send Reset Link"}
              </button>
            )}
          </div>
        </Section>

        {/* Danger zone */}
        <div className="rounded-2xl border border-rose-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-rose-100 px-6 py-4 bg-rose-50">
            <p className="font-bold text-rose-900">Danger Zone</p>
            <p className="text-sm text-rose-600 mt-0.5">Irreversible actions — proceed with caution</p>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-900">Delete Account</p>
                <p className="text-sm text-slate-500">Permanently delete your account and all associated data</p>
              </div>
              <button className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
