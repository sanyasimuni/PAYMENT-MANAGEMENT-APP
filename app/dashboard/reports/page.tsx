import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ReportsClient from "./ReportsClient";

export const metadata = {
  title: "Reports | UnitraPay"
};

export default async function ReportsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/reports");

  return <ReportsClient plan={user.plan} />;
}

