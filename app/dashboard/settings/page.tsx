import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
import ProfilePage from "./ProfilePage";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata = {
  title: "Profile & Security"
};

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/settings");

  // Only query columns that the current Prisma client knows about.
  // avatarUrl / twoFaEnabled are new columns — we pass safe defaults here
  // and the client component will manage them via API calls after user interaction.
  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, name: true, email: true, phone: true, age: true, plan: true, createdAt: true },
  });
  if (!dbUser) redirect("/login");

  return (
    <ProfilePage
      user={{
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        phone: dbUser.phone ?? null,
        age: dbUser.age ?? null,
        avatarUrl: null,     // loaded via API after avatar upload
        twoFaEnabled: false, // toggled via API; will refresh after toggle
        plan: dbUser.plan,
        joinedAtIso: dbUser.createdAt.toISOString(),
      }}
    />
  );
}
