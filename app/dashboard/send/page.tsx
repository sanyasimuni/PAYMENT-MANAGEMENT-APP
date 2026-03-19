import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import SendMoneyClient from "./SendMoneyClient";

export default async function SendPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <SendMoneyClient user={user} />;
}
