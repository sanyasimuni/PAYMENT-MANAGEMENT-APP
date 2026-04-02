import { prisma } from "@/lib/db";
import SupportInboxClient from "@/app/admin/(protected)/support/SupportInboxClient";

export default async function AdminSupportPage() {
  const tickets = await prisma.supportTicket.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Support Inbox</h1>
        <p className="text-slate-500">Manage user queries and support tickets in real-time.</p>
      </div>

      <SupportInboxClient initialTickets={JSON.parse(JSON.stringify(tickets))} />
    </div>
  );
}
