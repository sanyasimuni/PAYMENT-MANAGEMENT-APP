import { redirect } from "next/navigation";
import DashboardFrame from "@/components/dashboard/DashboardFrame";
import { getCurrentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  return (
    <DashboardFrame user={{ id: user.id, name: user.name, email: user.email, plan: user.plan, avatarUrl: user.avatarUrl }}>
      {children}
    </DashboardFrame>
  );
}

