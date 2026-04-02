import { prisma } from "@/lib/db";
import UserManagementClient from "./UserManagementClient";

export const metadata = {
  title: "Admin · Users",
};

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    include: {
      sessions: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalUsers = users.length;
  const activeSubscriptions = users.filter((u) => u.plan !== "FREE").length;

  return (
    <UserManagementClient
      initialUsers={users}
      initialTotal={totalUsers}
      initialActiveSubs={activeSubscriptions}
    />
  );
}
