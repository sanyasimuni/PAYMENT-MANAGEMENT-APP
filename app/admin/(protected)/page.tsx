import { prisma } from "@/lib/db";
import RealtimeAdminDashboard from "@/components/admin/RealtimeAdminDashboard";

export const metadata = {
  title: "Admin Dashboard | UNITRAPAY",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const totalUsers = await prisma.user.count();
  const activeSubscriptions = await prisma.user.count({ where: { plan: "PREMIUM" } });
  
  // Simple MRR calculation based on dummy $50/mo or standard INR equivalent. 
  // We'll present it in INR in the dashboard so let's say 1999 INR per sub.
  const mrr = activeSubscriptions * 1999;

  const recent = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { name: true, email: true, plan: true, createdAt: true }
  });

  const adminData = {
    totalUsers,
    activeSubscriptions,
    mrr,
    recent,
  };

  return <RealtimeAdminDashboard initialData={adminData} />;
}
