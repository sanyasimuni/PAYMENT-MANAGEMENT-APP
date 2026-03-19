"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={isBusy}
      onClick={async () => {
        setIsBusy(true);
        try {
          await fetch("/api/auth/logout", { method: "POST" });
          router.push("/");
          router.refresh();
        } finally {
          setIsBusy(false);
        }
      }}
      className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 no-underline hover:bg-slate-50 disabled:opacity-60"
    >
      Log out
    </button>
  );
}
