import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
import SendMoneyClient from "./SendMoneyClient";

export default async function SendPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <SendMoneyClient user={{ id: user.id, email: user.email, plan: user.plan, balance: user.balance }} />
    </>
  );
}
