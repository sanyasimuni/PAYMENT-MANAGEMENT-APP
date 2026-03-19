import { Suspense } from "react";
import AdminLoginClient from "@/app/admin/login/AdminLoginClient";

export const metadata = {
  title: "Admin · Login"
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-slate-50" />}>
      <AdminLoginClient />
    </Suspense>
  );
}

