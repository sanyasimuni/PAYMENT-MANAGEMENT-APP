"use client";

import { useState, useEffect } from "react";

// --- Types ---
type LogEntry = {
  id: string;
  timestamp: string;
  level: "INFO" | "ERROR" | "WARN" | "SUCCESS" | string;
  message: string;
  source: string;
};

// --- Mockup SVGs & Icons ---
function ChipIcon() {
  return (
    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    </div>
  );
}

function SpeedometerIcon() {
  return (
    <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
  );
}

function SessionsIcon() {
  return (
    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    </div>
  );
}

function AlertIcon() {
  return (
    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    </div>
  );
}

function SmallAlertIcon() {
  return (
    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}

function MapBackground() {
  return (
    <svg viewBox="0 0 800 400" className="absolute inset-0 w-full h-full opacity-30 pointer-events-none text-slate-500">
      {/* Abstract dotted world map points, highly simplified for demonstration */}
      <g fill="currentColor">
         {/* NA */}
         <circle cx="150" cy="120" r="3" /><circle cx="170" cy="130" r="3" /><circle cx="160" cy="150" r="3" /><circle cx="200" cy="140" r="3" />
         <circle cx="220" cy="160" r="3" /><circle cx="190" cy="180" r="3" /><circle cx="250" cy="150" r="3" /><circle cx="270" cy="190" r="3" />
         {/* SA */}
         <circle cx="240" cy="240" r="3" /><circle cx="260" cy="270" r="3" /><circle cx="280" cy="300" r="3" /><circle cx="290" cy="250" r="3" />
         {/* EU/AF */}
         <circle cx="400" cy="130" r="3" /><circle cx="430" cy="120" r="3" /><circle cx="450" cy="140" r="3" /><circle cx="420" cy="160" r="3" />
         <circle cx="410" cy="220" r="3" /><circle cx="430" cy="250" r="3" /><circle cx="460" cy="280" r="3" /><circle cx="470" cy="210" r="3" />
         <circle cx="490" cy="240" r="3" />
         {/* ASIA */}
         <circle cx="550" cy="140" r="3" /><circle cx="600" cy="130" r="3" /><circle cx="630" cy="160" r="3" /><circle cx="680" cy="150" r="3" />
         <circle cx="580" cy="180" r="3" /><circle cx="620" cy="200" r="3" /><circle cx="650" cy="220" r="3" />
         {/* OCE */}
         <circle cx="700" cy="300" r="3" /><circle cx="730" cy="320" r="3" /><circle cx="750" cy="290" r="3" />
      </g>
    </svg>
  );
}

// --- Formatters ---
const generateTimestamp = () => {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
};

// --- Component ---
export default function SystemLogsClient({ initialLogs }: { initialLogs: LogEntry[] }) {
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [latency, setLatency] = useState(14);
  const [sessions, setSessions] = useState(1284);
  const [isLive, setIsLive] = useState(true);
  const [maxLogs, setMaxLogs] = useState(50);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const handleLoadMore = () => {
     setIsLoadingMore(true);
     setTimeout(() => {
        const historicalBatch: LogEntry[] = Array.from({ length: 50 }).map((_, i) => {
           const levels = ["INFO", "ERROR", "WARN", "SUCCESS"];
           const sources = ["auth-service", "payment-gateway", "worker-node-03", "redis-cache", "database", "cron-job"];
           const messages = [
              "Connection timeout to upstream provider", 
              "User authentication verified via OIDC", 
              "Cache miss for product catalog", 
              "Reconciliation batch successful", 
              "Rate limit exceeded on endpoint",
              "Database deadlock detected and resolved automatically"
           ];
           
           // Generate a slightly older timestamp
           const date = new Date(Date.now() - (i + 1) * 5 * 60000); 
           const ts = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}.${date.getMilliseconds().toString().padStart(3, '0')}`;
           
           return {
              id: `hist-${Date.now()}-${i}`,
              timestamp: ts,
              level: levels[Math.floor(Math.random() * levels.length)],
              source: sources[Math.floor(Math.random() * sources.length)],
              message: messages[Math.floor(Math.random() * messages.length)],
           };
        });
        
        setMaxLogs(prev => prev + 50);
        setLogs(prev => [...prev, ...historicalBatch]);
        setIsLoadingMore(false);
     }, 1200);
  };

  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // Fluctuate metrics
      setLatency(12 + Math.floor(Math.random() * 5));
      setSessions((prev) => prev + (Math.random() > 0.5 ? 1 : -1));

      // Occasional new logs
      if (Math.random() > 0.6) {
        const mockEvents = [
          { level: "INFO", message: "Cache invalidated for region 'us-west-2'", source: "redis-cluster" },
          { level: "SUCCESS", message: "Billing cycle completed for 1,420 users", source: "stripe-webhook" },
          { level: "WARN", message: "High memory utilization (85%) detected", source: "worker-node-02" },
          { level: "INFO", message: "New WebSocket connection established", source: "wss-gateway" },
          { level: "ERROR", message: "Failed to parse webhook payload signature", source: "api-ingress" },
          { level: "INFO", message: "TLS certificate renewed automatically", source: "cert-manager" },
        ];
        const event = mockEvents[Math.floor(Math.random() * mockEvents.length)];
        const newLog = {
          id: Date.now().toString(),
          timestamp: generateTimestamp(),
          level: event.level,
          message: event.message,
          source: event.source,
        };
        setLogs((prev) => [newLog, ...prev].slice(0, maxLogs)); 
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [isLive]);

  return (
    <div className="min-h-dvh bg-slate-50 px-4 sm:px-8 py-6 pb-20 font-sans">
      <style>{`
        @keyframes slide-down {
          0% { opacity: 0; transform: translateY(-10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .anim-log-row { animation: slide-down 0.4s ease-out forwards; }
        
        @keyframes radar-pulse {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(3.5); opacity: 0; }
        }
        .radar-ring { animation: radar-pulse 3s cubic-bezier(0.2, 0.8, 0.4, 1) infinite; }
        .radar-ring-2 { animation: radar-pulse 3s cubic-bezier(0.2, 0.8, 0.4, 1) infinite 1.5s; }
      `}</style>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">System Logs</h1>
          <p className="mt-1 text-[13px] font-medium text-slate-500">
            Real-time infrastructure orchestration and security event monitoring.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center rounded-full bg-slate-200/50 p-1 border border-slate-200/50 transition-colors">
          <button onClick={() => setIsLive(true)} className={`rounded-full px-5 py-2 text-xs font-bold transition ${isLive ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Live View</button>
          <button onClick={() => setIsLive(false)} className={`rounded-full px-5 py-2 text-xs font-bold transition ${!isLive ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Historical</button>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        
        {/* Node Status */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <ChipIcon />
            <span className="text-[9px] font-black uppercase tracking-widest text-blue-600">Node Status</span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">99.9%</div>
          <div className="mt-2 text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            Operational
          </div>
        </div>

        {/* API Latency */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <SpeedometerIcon />
            <span className="text-[9px] font-black uppercase tracking-widest text-indigo-600">API Latency</span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">{latency}ms</div>
          <div className="mt-2 text-[10px] font-bold text-slate-500">Global Average (P95)</div>
        </div>

        {/* Sessions */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <SessionsIcon />
            <span className="text-[9px] font-black uppercase tracking-widest text-blue-600">Sessions</span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">{sessions.toLocaleString()}</div>
          <div className="mt-2 text-[10px] font-bold text-slate-500">+12% from last hour</div>
        </div>

        {/* Error Rate */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <AlertIcon />
            <span className="text-[9px] font-black uppercase tracking-widest text-red-600">Error Rate</span>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">0.02%</div>
          <div className="mt-2 text-[10px] font-bold text-slate-500">Within Threshold</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Log Area */}
        <div className="lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between xl:mr-2 mb-4">
            <div className="flex items-center gap-3">
               <h2 className="text-lg font-bold text-slate-900">
                  {isLive ? "Real-Time Event Stream" : "Historical Event Search"}
               </h2>
               {!isLive && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-slate-500">
                     <span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> PAUSED
                  </span>
               )}
            </div>
            
            <div className="mt-3 sm:mt-0 flex flex-wrap items-center gap-3">
               {!isLive && (
                  <div className="relative">
                     <input type="text" placeholder="Search past logs..." className="w-48 bg-white border border-slate-200 rounded-full py-1.5 pl-8 pr-3 text-[10px] font-bold text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-sm transition" />
                     <svg className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>
               )}
               <div className="flex items-center rounded-full bg-slate-200/50 p-1">
                 <button className="rounded-full bg-slate-100 shadow-sm px-4 py-1.5 text-[10px] font-bold text-slate-700 transition">All Events</button>
                 <button className="rounded-full text-slate-500 px-4 py-1.5 text-[10px] font-bold hover:text-slate-700 transition">Security Only</button>
               </div>
            </div>
          </div>
          
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-bold whitespace-nowrap">
                <thead className="bg-slate-50/50 text-[9px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 w-32">Timestamp</th>
                    <th className="px-4 py-4 w-24">Level</th>
                    <th className="px-4 py-4 w-full">Event / Message</th>
                    <th className="px-6 py-4 text-right">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {logs.map((log) => (
                    <tr key={log.id} className="transition-colors hover:bg-slate-50 anim-log-row">
                      <td className="px-6 py-4 font-mono text-[11px] text-slate-500 tracking-tight">
                        {log.timestamp}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase shadow-sm
                          ${log.level === 'INFO' ? 'bg-blue-100 text-blue-700' : ''}
                          ${log.level === 'ERROR' ? 'bg-red-600 text-white' : ''}
                          ${log.level === 'WARN' ? 'bg-amber-100 text-amber-700' : ''}
                          ${log.level === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' : ''}
                        `}>
                          {log.level}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-normal text-[13px] text-slate-700 truncate tracking-tight">
                        {log.message}
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-[10px] text-slate-400">
                        {log.source}
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                     <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-slate-400">Waiting for logs...</td>
                     </tr>
                  )}
                </tbody>
              </table>
            </div>
            {/* Load more */}
            <div className="p-4 bg-slate-50/50 text-center border-t border-slate-100 mt-auto">
               <button onClick={handleLoadMore} disabled={isLoadingMore} className="text-[11px] font-black text-blue-600 hover:text-blue-700 tracking-tight transition flex items-center justify-center w-full gap-2 disabled:opacity-50 disabled:cursor-wait">
                 {isLoadingMore ? (
                    <><svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Loading historical logs...</>
                 ) : (
                    <>Load 50 more entries <span className="text-xl leading-none -mt-1">&#711;</span></>
                 )}
               </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-1 flex flex-col gap-6 pt-2 xl:pt-1">
          
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Threat Detection</h2>
            <div className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md">
               <SmallAlertIcon />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 relative overflow-hidden">
             
             {/* Blocked IP Alert */}
             <div className="flex items-start gap-4 mb-6 relative z-10">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/20">
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                   </svg>
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">192.168.1.104</h4>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5">Brute force attempt blocked</p>
                  <p className="text-[9px] font-black uppercase text-red-600 tracking-widest mt-1.5">Immediate Block</p>
                </div>
             </div>

             {/* Live Intrusion Map */}
             <div className="bg-[#0b1120] rounded-2xl h-36 relative overflow-hidden flex items-center justify-center shadow-inner mt-4 mb-6 z-10 w-full group cursor-crosshair">
                <MapBackground />
                <div className="absolute inset-0 bg-blue-900/10 mix-blend-overlay"></div>
                <div className="absolute right-[45%] top-[40%] flex items-center justify-center">
                   {/* Radar pulsing effect */}
                   {isLive && (
                     <>
                        <div className="absolute w-6 h-6 bg-red-500 rounded-full radar-ring"></div>
                        <div className="absolute w-6 h-6 bg-red-500 rounded-full radar-ring-2"></div>
                     </>
                   )}
                   <div className="w-2.5 h-2.5 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,1)] relative z-10 transition-opacity"></div>
                </div>
                <div className="absolute bottom-3 text-[9px] font-black uppercase tracking-widest text-[#94a3b8] group-hover:text-red-400 transition-colors z-10">
                  Live Intrusion Alert
                </div>
             </div>

             {/* Bottom threat metrics */}
             <div className="flex items-center gap-3 relative z-10">
                <div className="flex-1 bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Blocked IPs</p>
                  <p className="text-xl font-black text-slate-900 mt-1">142</p>
                </div>
                <div className="flex-1 bg-slate-50 rounded-2xl p-4 text-center border border-slate-100">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Threat Level</p>
                  <p className="text-xl font-black text-emerald-600 mt-1">Low</p>
                </div>
             </div>
          </div>

          <div className="flex items-center justify-between mt-2">
            <h2 className="text-lg font-bold text-slate-900">Deployment History</h2>
            <button className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-blue-600 hover:bg-blue-50 transition border border-slate-100 shadow-sm">
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
             <div className="pl-2 border-l-2 border-slate-100 space-y-6">
               
               <div className="relative pl-4">
                 <div className="absolute -left-[19px] top-1">
                    <div className="w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full"></div>
                 </div>
                 <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="text-[13px] font-bold text-slate-900">v2.4.0-Stable</h4>
                      <p className="text-[11px] font-medium text-slate-500 mt-1">Reconciliation engine patch</p>
                    </div>
                    <span className="text-[9px] font-black shrink-0 text-slate-400">2h ago</span>
                 </div>
               </div>

               <div className="relative pl-4">
                 <div className="absolute -left-[19px] top-1">
                    <div className="w-3.5 h-3.5 bg-slate-100 border-2 border-slate-300 rounded-full"></div>
                 </div>
                 <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="text-[13px] font-bold text-slate-600">v2.3.9-Stable</h4>
                      <p className="text-[11px] font-medium text-slate-400 mt-1">OIDC security improvements</p>
                    </div>
                    <span className="text-[9px] font-black shrink-0 text-slate-400">1d ago</span>
                 </div>
               </div>

               <div className="relative pl-4">
                 <div className="absolute -left-[19px] top-1">
                    <div className="w-3.5 h-3.5 bg-red-100 border-2 border-red-500 rounded-full"></div>
                 </div>
                 <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="text-[13px] font-bold text-slate-600">v2.3.8-Rollback</h4>
                      <p className="text-[11px] font-bold text-red-600 mt-1">Schema migration failed</p>
                    </div>
                    <span className="text-[9px] font-black shrink-0 text-slate-400">3d ago</span>
                 </div>
               </div>

             </div>

             <button className="w-full mt-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] py-2.5 rounded-xl transition">
               Manage All Clusters
             </button>
          </div>

        </div>
      </div>
    </div>
  );
}
