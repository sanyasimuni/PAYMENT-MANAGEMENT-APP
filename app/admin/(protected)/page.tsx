import { prisma } from "@/lib/db";
import Reveal from "@/components/Reveal";

function Stat({
  label,
  value,
  badge
}: {
  label: string;
  value: string;
  badge: { text: string; tone: "green" | "blue" };
}) {
  const badgeStyle = badge.tone === "green" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700";
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 21a8 8 0 0 0-16 0" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${badgeStyle}`}>{badge.text}</span>
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-600">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
    </div>
  );
}

export const metadata = {
  title: "Admin"
};

export default async function AdminDashboardPage() {
  const totalUsers = await prisma.user.count();
  const activeSubscriptions = await prisma.user.count({ where: { plan: "PREMIUM" } });
  const mrr = activeSubscriptions * 50;

  const recent = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 4,
    select: { name: true, email: true, plan: true, createdAt: true }
  });

  return (
    <div className="space-y-8">
      <Reveal>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Dashboard Overview</h1>
          <p className="mt-2 text-slate-600">Welcome back. Here&apos;s what&apos;s happening with your system today.</p>
        </div>
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-4">
        <Reveal>
          <Stat label="Total Users" value={totalUsers.toLocaleString()} badge={{ text: "+12%", tone: "green" }} />
        </Reveal>
        <Reveal delayMs={80}>
          <Stat
            label="Active Subscriptions"
            value={activeSubscriptions.toLocaleString()}
            badge={{ text: "+5%", tone: "green" }}
          />
        </Reveal>
        <Reveal delayMs={160}>
          <Stat label="MRR" value={`$${mrr.toLocaleString()}`} badge={{ text: "+8.2%", tone: "green" }} />
        </Reveal>
        <Reveal delayMs={240}>
          <Stat label="System Health" value="99.9%" badge={{ text: "Stable", tone: "blue" }} />
        </Reveal>
      </div>

      <Reveal>
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-semibold text-slate-900">User Management</p>
            <p className="mt-1 text-sm text-slate-500">Recent signups</p>
          </div>
          <div className="w-full max-w-md">
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 21 16.7 16.7" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <input
                placeholder="Search users by name, email, or status..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-[0.14em] text-slate-500">
              <tr>
                <th className="px-6 py-4">NAME</th>
                <th className="px-6 py-4">EMAIL</th>
                <th className="px-6 py-4">PLAN</th>
                <th className="px-6 py-4">STATUS</th>
                <th className="px-6 py-4">JOINED DATE</th>
                <th className="px-6 py-4">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {recent.map((u) => (
                <tr key={u.email} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                        {(u.name.split(" ")[0]?.[0] ?? "U").toUpperCase()}
                        {(u.name.split(" ")[1]?.[0] ?? "").toUpperCase()}
                      </span>
                      <span className="font-semibold text-slate-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <span
                      className={[
                        "rounded-full px-3 py-1 text-xs font-semibold",
                        u.plan === "PREMIUM" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700"
                      ].join(" ")}
                    >
                      {u.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-2 text-sm text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{u.createdAt.toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <button className="text-slate-500 hover:text-slate-900" aria-label="More actions" type="button">
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 6h.01" strokeLinecap="round" />
                        <path d="M12 12h.01" strokeLinecap="round" />
                        <path d="M12 18h.01" strokeLinecap="round" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-200 px-6 py-4 text-sm text-slate-600">
          <p>
            Showing {recent.length} of {totalUsers.toLocaleString()} users
          </p>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50">
              Previous
            </button>
            <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50">
              Next
            </button>
          </div>
        </div>
        </div>
      </Reveal>
    </div>
  );
}
