import { Suspense } from "react";
import LoginClient from "@/app/login/LoginClient";
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Log In"
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-slate-50" />}>
      <LoginClient />
    </Suspense>
  );
}

