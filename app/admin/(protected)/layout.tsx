import AdminFrame from "@/components/admin/AdminFrame";
import { requireAdmin } from "@/lib/admin";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminFrame admin={{ name: admin.name, email: admin.email }}>{children}</AdminFrame>;
}
