import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import ReceiveMoneyClient from "./ReceiveMoneyClient";

export default async function ReceivePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <ReceiveMoneyClient user={user} />;
}
