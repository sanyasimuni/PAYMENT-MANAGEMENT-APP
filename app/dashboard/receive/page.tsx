import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
import ReceiveMoneyClient from "./ReceiveMoneyClient";

export default async function ReceivePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <ReceiveMoneyClient user={{ id: user.id, email: user.email, plan: user.plan, balance: user.balance }} />;
}
