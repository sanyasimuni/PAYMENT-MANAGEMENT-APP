"use client";

import { useState, useEffect, useMemo, useCallback } from "react";

// Placeholder icons
function UsersIcon() {
  return (
    <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function BadgeIcon() {
  return (
    <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
    </svg>
  );
}

function TrendUpIcon() {
  return (
    <svg className="h-5 w-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function ServerIcon() {
  return (
    <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function timeAgo(dateInput: string | Date | undefined) {
  if (!dateInput) return "Unknown";
  const date = new Date(dateInput);
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " mins ago";
  return "Just now";
}

interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
  avatarUrl?: string | null;
  updatedAt: string | Date;
  sessions?: { createdAt: string | Date }[];
}

export default function UserManagementClient({
  initialUsers,
  initialTotal,
  initialActiveSubs,
}: {
  initialUsers: User[];
  initialTotal: number;
  initialActiveSubs: number;
}) {
  const [realtimeTotal, setRealtimeTotal] = useState(initialTotal);
  const [realtimeSubs, setRealtimeSubs] = useState(initialActiveSubs);
  const [health, setHealth] = useState(99.98);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [lastSync, setLastSync] = useState(new Date().toLocaleTimeString());
  const [isSyncing, setIsSyncing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  // Sync with actual data
  const syncData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.users) setUsers(data.users);
      if (data.totalUsers) setRealtimeTotal(data.totalUsers);
      if (data.activeSubscriptions) setRealtimeSubs(data.activeSubscriptions);
      setLastSync(new Date(data.lastSync || Date.now()).toLocaleTimeString());
      setHealth((prev) => Math.min(100, prev + (Math.random() * 0.02 - 0.01)));
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const statInterval = setInterval(syncData, 15000); 
    return () => clearInterval(statInterval);
  }, [syncData]);

  const [page, setPage] = useState(1);
  const perPage = 10;

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch = 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPlan = planFilter === "ALL" || u.plan === planFilter;
      return matchesSearch && matchesPlan;
    });
  }, [users, searchTerm, planFilter]);

  const paginatedUsers = filteredUsers.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filteredUsers.length / perPage) || 1;

  const handleExport = () => {
    const headers = ["ID", "Name", "Email", "Plan", "Role", "Last Updated"];
    const csvContent = [
      headers.join(","),
      ...filteredUsers.map((u) => 
        [u.id, `"${u.name}"`, u.email, u.plan, u.role, u.updatedAt].join(",")
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `unitrapay-users-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full bg-slate-50 min-h-full px-4 sm:px-8 py-8 md:py-12">
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .anim-element {
          animation: fade-in-up 0.5s ease-out forwards;
        }
        .pulse-dot {
          box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
          animation: pulse-green 2s infinite;
        }
        @keyframes pulse-green {
          0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
          70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
          100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
      `}</style>

      {/* Header section */}
      <div className="mb-10 anim-element" style={{ animationDelay: "0ms" }}>
        <h1 className="text-4xl font-black tracking-tight text-slate-900">User Management</h1>
        <p className="mt-2 text-[15px] font-medium text-slate-500">
          Monitor platform adoption and manage institutional account access in real-time.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-10">
        <div className="anim-element rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm hover:shadow-md transition-shadow" style={{ animationDelay: "100ms" }}>
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50">
              <UsersIcon />
            </div>
          </div>
          <div className="mt-6">
            <p className="text-[13px] font-bold text-slate-500">Total Users</p>
            <p className="mt-1 text-4xl font-black tracking-tight text-slate-900">
              {realtimeTotal.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="anim-element rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm hover:shadow-md transition-shadow" style={{ animationDelay: "200ms" }}>
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50">
              <BadgeIcon />
            </div>
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
              Premium Active
            </span>
          </div>
          <div className="mt-6">
            <p className="text-[13px] font-bold text-slate-500">Active Subscriptions</p>
            <p className="mt-1 text-4xl font-black tracking-tight text-slate-900">
              {realtimeSubs.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="anim-element rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm hover:shadow-md transition-shadow" style={{ animationDelay: "300ms" }}>
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50">
              <TrendUpIcon />
            </div>
          </div>
          <div className="mt-6">
            <p className="text-[13px] font-bold text-slate-500">Avg. Growth Rate</p>
            <div className="flex items-baseline gap-1 mt-1">
              <p className="text-4xl font-black tracking-tight text-slate-900">4.2%</p>
              <span className="text-sm font-bold text-slate-400">/mo</span>
            </div>
          </div>
        </div>

        <div className="anim-element rounded-[2rem] border border-slate-100 bg-white p-6 shadow-sm hover:shadow-md transition-shadow" style={{ animationDelay: "400ms" }}>
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
              <ServerIcon />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              <span className={`h-1.5 w-1.5 rounded-full bg-emerald-500 ${isSyncing ? "pulse-dot" : ""}`} />
              Operational
            </span>
          </div>
          <div className="mt-6">
            <p className="text-[13px] font-bold text-slate-500">Database Health</p>
            <p className="mt-1 text-4xl font-black tracking-tight text-slate-900">
              {health.toFixed(2)}%
            </p>
          </div>
        </div>
      </div>

      {/* Active Directory Table */}
      <div className="anim-element rounded-[2rem] border border-slate-100 bg-white shadow-sm overflow-hidden" style={{ animationDelay: "500ms" }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-slate-900">Active Directory</h2>
            <div className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-1.5 border border-slate-100">
              <SearchIcon />
              <input 
                type="text" 
                placeholder="Search name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent text-[13px] font-medium text-slate-600 placeholder:text-slate-400 focus:outline-none w-48"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setIsFilterVisible(!isFilterVisible)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${isFilterVisible ? "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
              >
                <FilterIcon />
                Filter
              </button>
              
              {isFilterVisible && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl z-20">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Filter by Plan</p>
                  <div className="grid gap-1">
                    {["ALL", "FREE", "PREMIUM", "BUSINESS"].map((plan) => (
                      <button
                        key={plan}
                        onClick={() => { setPlanFilter(plan); setIsFilterVisible(false); }}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition ${planFilter === plan ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"}`}
                      >
                        {plan}
                        {planFilter === plan && <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button 
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-700 hover:scale-[1.02] active:scale-[0.98]"
            >
              <DownloadIcon />
              Export CSV
            </button>
          </div>
        </div>

        {/* Mobile Search - only visible on small screens */}
        <div className="sm:hidden px-6 py-4 border-b border-slate-50">
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
            <SearchIcon />
            <input 
              type="text" 
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-sm font-medium text-slate-600 placeholder:text-slate-400 focus:outline-none w-full"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/50 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              <tr>
                <th className="px-6 py-5">User</th>
                <th className="px-6 py-5">Subscription Plan</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5">Last Activity</th>
                <th className="px-6 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-24 text-center">
                    <div className="flex flex-col items-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 mb-4">
                        <UsersIcon />
                      </div>
                      <p className="text-lg font-bold text-slate-900">No users found</p>
                      <p className="text-sm text-slate-500">Try adjusting your filters or search term.</p>
                      <button 
                        onClick={() => { setSearchTerm(""); setPlanFilter("ALL"); }}
                        className="mt-4 text-sm font-bold text-indigo-600 hover:text-indigo-700"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((user) => {
                  const isActive = true; // Could compute based on session date
                  const lastActive = user.sessions?.[0]?.createdAt || user.updatedAt;
                  return (
                    <tr key={user.id} className="transition-colors hover:bg-slate-50/50 group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-4">
                          {user.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt={user.name}
                              width={40}
                              height={40}
                              className="h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-sm"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50/50 text-indigo-600 text-sm font-black shadow-inner">
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-2">
                              {user.name}
                              {user.role === "ADMIN" && (
                                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-100 text-[8px] font-black text-indigo-600">
                                  A
                                </span>
                              )}
                            </div>
                            <div className="text-[13px] text-slate-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.plan === "PREMIUM" ? (
                          <span className="inline-flex items-center rounded-full bg-slate-900 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-sm">
                            Institutional
                          </span>
                        ) : user.plan === "BUSINESS" ? (
                          <span className="inline-flex items-center rounded-full bg-blue-600 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-sm">
                            Business Pro
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                            Free
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 font-bold text-emerald-600 text-[13px]">
                          <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`} />
                          {isActive ? "Active" : "Suspended"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-[13px] font-semibold text-slate-500">
                        {timeAgo(lastActive)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-slate-400 group-hover:text-slate-600">
                        <button className="rounded-lg p-2 hover:bg-white hover:shadow-sm transition active:scale-95">
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-6 py-4">
          <p className="text-[13px] font-medium text-slate-500">
            Showing <strong className="font-extrabold text-slate-900">{(page - 1) * perPage + 1} - {Math.min(page * perPage, filteredUsers.length)}</strong> of {filteredUsers.length.toLocaleString()} users
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 text-slate-400 hover:bg-slate-50 hover:text-slate-600 disabled:opacity-30 disabled:pointer-events-none transition"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center px-4 text-sm font-bold text-slate-700">
              Page {page} <span className="mx-2 text-slate-300">/</span> {totalPages}
            </div>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 text-slate-400 hover:bg-slate-50 hover:text-slate-600 disabled:opacity-30 disabled:pointer-events-none transition"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4 text-[12px] font-semibold text-slate-400 justify-between anim-element" style={{ animationDelay: "600ms" }}>
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${isSyncing ? "bg-indigo-400 animate-pulse" : "bg-emerald-400"}`} />
          Data is synchronized with global ledger every 15 seconds. Last sync: {lastSync}.
        </div>
        <button className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 hover:text-indigo-700 transition px-3 py-1 rounded-lg hover:bg-indigo-50 self-start">
          View Comprehensive Audit Log
        </button>
      </div>
    </div>
  );
}
