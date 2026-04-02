"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import Reveal from "@/components/Reveal";

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 11V8a5 5 0 0 1 10 0v3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 11h12v10H6z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ResetPasswordPage() {
  const params = useParams<{ token?: string | string[] }>();
  const rawToken = params?.token;
  const token = Array.isArray(rawToken) ? rawToken[0] : rawToken ?? "";

  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");

  const requirements = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "Includes an uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Includes a number", ok: /[0-9]/.test(password) },
    { label: "Includes a special character", ok: /[^A-Za-z0-9]/.test(password) }
  ];

  return (
    <AuthShell rightActionHref="/login" rightActionLabel="Log In">
      <main className="mx-auto flex max-w-6xl justify-center px-4 py-14 sm:px-6 lg:px-8">
        <Reveal className="w-full max-w-lg">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-center text-3xl font-semibold tracking-tight text-slate-900">Reset Password</h1>
          <p className="mt-2 text-center text-sm text-slate-600">
            Please enter your new password below to secure your account.
          </p>

          <form
            className="mt-8 grid gap-5"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              if (!event.currentTarget.reportValidity()) return;

              if (!token) {
                setError("Invalid or expired reset link.");
                return;
              }

              const formData = new FormData(event.currentTarget);
              const nextPassword = String(formData.get("password") ?? "");
              const confirmPassword = String(formData.get("confirm_password") ?? "");
              if (nextPassword !== confirmPassword) {
                setError("Passwords do not match.");
                return;
              }

              setIsBusy(true);
              try {
                const res = await fetch("/api/auth/password/reset", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ token, password: nextPassword })
                });
                let json;
                try {
                  json = await res.json();
                } catch {
                  json = {};
                }
                if (!res.ok) {
                  setError(json?.error ?? "Reset failed.");
                  return;
                }
                router.push("/login?reset=success");
                router.refresh();
              } finally {
                setIsBusy(false);
              }
            }}
          >
            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              New Password
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  <LockIcon />
                </div>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isBusy}
                  placeholder="Enter new password"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-12 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 inline-flex items-center text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M12 15a3 3 0 1 0-3-3 3 3 0 0 0 3 3Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </label>

            <label className="grid gap-2 text-sm font-semibold text-slate-800">
              Confirm New Password
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  <LockIcon />
                </div>
                <input
                  name="confirm_password"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  disabled={isBusy}
                  placeholder="Re-enter new password"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-12 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute inset-y-0 right-3 inline-flex items-center text-slate-400 hover:text-slate-700"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path
                      d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M12 15a3 3 0 1 0-3-3 3 3 0 0 0 3 3Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </label>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold tracking-wide text-slate-500">PASSWORD REQUIREMENTS</p>
              <ul className="mt-3 space-y-2 text-sm">
                {requirements.map((req) => (
                  <li key={req.label} className="flex items-center gap-2">
                    <span
                      className={[
                        "inline-flex h-5 w-5 items-center justify-center rounded-full",
                        req.ok ? "bg-blue-600 text-white" : "border border-slate-300 text-slate-300"
                      ].join(" ")}
                    >
                      {req.ok ? (
                        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                          <path
                            fillRule="evenodd"
                            d="M16.704 5.29a1 1 0 0 1 0 1.414l-7.5 7.5a1 1 0 0 1-1.414 0l-3-3A1 1 0 1 1 6.204 9.79l2.293 2.293 6.793-6.793a1 1 0 0 1 1.414 0Z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-slate-300" />
                      )}
                    </span>
                    <span className={req.ok ? "text-blue-700" : "text-slate-600"}>{req.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {error ? (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="mt-1 inline-flex h-12 items-center justify-center rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-60"
              disabled={isBusy}
            >
              Reset Password
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            <Link
              className="inline-flex items-center gap-2 font-semibold text-blue-600 no-underline hover:text-blue-500"
              href="/login"
            >
              <span aria-hidden="true">←</span> Back to Login
            </Link>
          </p>
          </div>
        </Reveal>
      </main>
    </AuthShell>
  );
}
