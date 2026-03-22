import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export async function getCurrentAdmin() {
  const user = await getCurrentUser();
  if (!user) return null;
  if (user.role !== "ADMIN") return null;
  return user;
}


export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login?error=unauthorized");
  return admin;
}

