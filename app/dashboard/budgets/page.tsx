import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
import { getCurrentUser } from "@/lib/auth";
import BudgetsClient from "./BudgetsClient";

export const metadata = {
  title: "Budgets | UnitraPay"
};

export default async function BudgetsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/budgets");

  return <BudgetsClient plan={user.plan} />;
}

