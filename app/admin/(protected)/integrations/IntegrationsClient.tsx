"use client";

import { useState, useEffect } from "react";

// --- Types ---
type ConnectionLog = {
  id: string;
  timestamp: string;
  level: string;
  title: string;
  message: string;
  color: string;
  dot: string;
};

// --- Formatters ---
const generateTimestamp = () => {
  const now = new Date();
  return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
};

// --- Mockup SVGs & Icons ---
function BuildingIcon() {
  return (
    <svg className="w-5 h-5 text-blue-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
       <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1v2H9V7zm0 4h1v2H9v-2zm0 4h1v2H9v-2zm-3-4h1v2H6v-2zm0 4h1v2H6v-2zm0-8h1v2H6V7zm6 0h1v2h-1V7zm0 4h1v2h-1v-2zm0 4h1v2h-1v-2zm3-4h1v2h-1v-2zm0 4h1v2h-1v-2zm0-8h1v2h-1V7z" />
    </svg>
  );
}

function BankBuildingIcon() {
  return (
     <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 shrink-0 text-blue-900 shadow-sm">
       <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
         <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10h16v11H4V10zM8 14v4M12 14v4M16 14v4" />
       </svg>
     </div>
  );
}

function ServerStackIcon() {
  return (
     <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 shrink-0 text-blue-700 shadow-sm">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
     </div>
  );
}

function WalletIcon() {
  return (
     <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 text-white shadow-sm">
       <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
         <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
       </svg>
     </div>
  );
}

function NetworkIcon() {
   return (
      <svg className="w-5 h-5 text-blue-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
      </svg>
   );
}

function ApiIcon() {
   return (
      <svg className="w-5 h-5 text-blue-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
   );
}


// --- Component ---
export default function IntegrationsClient({ initialLogs }: { initialLogs: ConnectionLog[] }) {
  const [logs, setLogs] = useState<ConnectionLog[]>(initialLogs);
  const [latency, setLatency] = useState(38);
  const [bars, setBars] = useState([30, 45, 60, 40, 70, 45, 30]);

  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [testSuccess, setTestSuccess] = useState(false);

  const handleOpen = (id: string) => {
     setActiveModal(id);
     setIsTesting(false);
     setTestSuccess(false);
  };

  const handleTest = () => {
     setIsTesting(true);
     setTestSuccess(false);
     setTimeout(() => {
        setIsTesting(false);
        setTestSuccess(true);
     }, 1500);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate Latency slightly
      setLatency(35 + Math.floor(Math.random() * 8));
      
      // Shuffle bars
      setBars(prev => {
         const newBars = [...prev.slice(1), 30 + Math.floor(Math.random() * 50)];
         return newBars;
      });

      // Inject new events randomly into sidebar
      if (Math.random() > 0.6) {
        const events = [
           { level: "WEBHOOK", title: "Stripe Event", message: "charge.updated: id_ch_99xR", color: "text-blue-600", dot: "bg-blue-500" },
           { level: "HANDSHAKE", title: "Amazon Pay", message: "200 OK: init sequence clear", color: "text-emerald-600", dot: "bg-emerald-500" },
           { level: "PING", title: "HDFC Bank", message: "Latency: 28ms | Status: Healthy", color: "text-emerald-600", dot: "bg-emerald-500" },
           { level: "RETRY", title: "Razorpay", message: "Timeout: attempting reconnect", color: "text-amber-600", dot: "bg-amber-500" },
           { level: "AUDIT", title: "Node Manager", message: "Uptime verified across gateways", color: "text-indigo-600", dot: "bg-indigo-500" },
        ];
        const evt = events[Math.floor(Math.random() * events.length)];
        
        setLogs(prev => [
           { id: Date.now().toString(), timestamp: generateTimestamp(), ...evt },
           ...prev
        ].slice(0, 10)); // Keep top 10 logs
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-dvh bg-slate-50 px-4 sm:px-8 py-6 pb-20 font-sans">
      <style>{`
        @keyframes fade-slide {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .anim-log { animation: fade-slide 0.3s ease-out forwards; }
        
        .timeline-line::before {
           content: '';
           position: absolute;
           left: 17px;
           top: 30px;
           bottom: -20px;
           width: 2px;
           background-color: #f1f5f9;
           z-index: 0;
        }
        .timeline-item:last-child .timeline-line::before {
           display: none;
        }
      `}</style>

      <div className="flex flex-col lg:flex-row gap-8">
         <div className="flex-1">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between mb-8">
            <div>
               <h1 className="text-3xl font-black text-slate-900 tracking-tight">Integrations</h1>
               <p className="mt-1 text-sm font-medium text-slate-500">
                  Manage your financial ecosystem and connectivity webhooks
               </p>
            </div>
            <div className="mt-4 md:mt-0">
               <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-black uppercase tracking-widest text-emerald-600 shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" /> ALL SYSTEMS OPERATIONAL
               </span>
            </div>
            </div>

            {/* Top Cards Array */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
               
               {/* API Uptime */}
               <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-8">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-4">API Uptime</h3>
                  <div className="flex items-baseline gap-2 text-blue-800">
                     <span className="text-4xl font-black tracking-tight">99.98%</span>
                     <span className="text-[10px] font-black text-emerald-500 flex items-center gap-1"><svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg> 0.0</span>
                  </div>
                  <div className="mt-6 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                     <div className="h-full bg-blue-800 rounded-full" style={{ width: '99.98%' }}></div>
                  </div>
               </div>

               {/* Avg Latency */}
               <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-8">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-4">Avg. Latency</h3>
                  <div className="flex items-baseline gap-2 mb-2">
                     <span className="text-4xl font-black tracking-tight text-slate-900">{latency}</span><span className="text-xl font-bold text-slate-800">ms</span>
                     <span className="text-[11px] font-bold text-slate-400 tracking-wide ml-1">Optimal</span>
                  </div>
                  <div className="flex items-end h-8 gap-1.5 mt-2">
                     {bars.map((h, i) => (
                        <div key={i} className={`w-full rounded-t-sm transition-all duration-300 ${i === 4 ? 'bg-blue-800' : 'bg-blue-200/60'}`} style={{ height: `${h}%` }}></div>
                     ))}
                  </div>
               </div>

               {/* Active Webhooks */}
               <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-8">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-600 mb-4">Active Webhooks</h3>
                  <div className="flex items-baseline gap-2 mb-4">
                     <span className="text-4xl font-black tracking-tight text-slate-900">12</span>
                     <span className="text-sm font-medium text-slate-400 tracking-wide">Endpoints</span>
                  </div>
                  <div className="flex items-center -space-x-2 mt-4">
                     <div className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[8px] font-black text-slate-500 z-10">W1</div>
                     <div className="w-6 h-6 rounded-full bg-slate-300 border-2 border-white flex items-center justify-center text-[8px] font-black text-slate-600 z-20">W2</div>
                     <div className="w-6 h-6 rounded-full bg-slate-400 border-2 border-white flex items-center justify-center text-[8px] font-black text-white z-30">W3</div>
                     <div className="w-6 h-6 rounded-full bg-blue-800 border-2 border-white flex items-center justify-center text-[8px] font-black text-white z-40">+9</div>
                  </div>
               </div>
            </div>

            {/* Bank Connections Section */}
            <div className="mb-6 flex items-center gap-3">
               <BuildingIcon />
               <h2 className="text-xl font-bold text-slate-900 tracking-tight">Bank Connections</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
               {/* ICICI */}
               <div className="bg-slate-50 rounded-[2rem] border border-slate-100 p-6 flex flex-col justify-between hover:bg-white hover:border-slate-200 hover:shadow-sm transition cursor-pointer">
                  <div>
                     <div className="flex items-start justify-between mb-6">
                        <BankBuildingIcon />
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-emerald-600">
                           <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> CONNECTED
                        </span>
                     </div>
                     <h4 className="text-base font-bold text-slate-900">ICICI Bank</h4>
                     <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed">Corporate Account Access</p>
                  </div>
                  <div className="mt-8 flex items-center gap-2">
                     <button onClick={() => handleOpen('icici')} className="flex-1 rounded-full bg-blue-50 text-blue-700 font-bold tracking-wide text-xs py-2 hover:bg-blue-100 transition">Manage</button>
                     <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                     </button>
                  </div>
               </div>

               {/* HDFC */}
               <div className="bg-amber-50/30 rounded-[2rem] border border-amber-100 p-6 flex flex-col justify-between hover:bg-white hover:border-amber-200 hover:shadow-sm transition cursor-pointer">
                  <div>
                     <div className="flex items-start justify-between mb-6">
                        <ServerStackIcon />
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-amber-600">
                           <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> MAINTENANCE
                        </span>
                     </div>
                     <h4 className="text-base font-bold text-slate-900">HDFC Bank</h4>
                     <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed">Automated Payouts</p>
                  </div>
                  <div className="mt-8 flex items-center gap-2">
                     <button onClick={() => handleOpen('hdfc')} className="flex-1 rounded-full bg-white border border-slate-200 text-blue-700 font-bold tracking-wide text-xs py-2 hover:bg-slate-50 transition">View Logs</button>
                     <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                     </button>
                  </div>
               </div>

               {/* CHASE */}
               <div className="bg-slate-50 rounded-[2rem] border border-slate-100 p-6 flex flex-col justify-between hover:bg-white hover:border-slate-200 hover:shadow-sm transition cursor-pointer">
                  <div>
                     <div className="flex items-start justify-between mb-6">
                        <WalletIcon />
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[8px] font-black uppercase tracking-widest text-emerald-600">
                           <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> ACTIVE
                        </span>
                     </div>
                     <h4 className="text-base font-bold text-slate-900">Chase</h4>
                     <p className="text-xs font-medium text-slate-500 mt-1 leading-relaxed">International Treasury</p>
                  </div>
                  <div className="mt-8 flex items-center gap-2">
                     <button onClick={() => handleOpen('chase')} className="flex-1 rounded-full bg-blue-50 text-blue-700 font-bold tracking-wide text-xs py-2 hover:bg-blue-100 transition">Manage</button>
                     <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                     </button>
                  </div>
               </div>
            </div>

            {/* Bottom Section - UPI and Third-Party */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
               {/* UPI Gateways */}
               <div>
                  <div className="mb-5 flex items-center gap-2">
                     <NetworkIcon />
                     <h2 className="text-lg font-bold text-slate-900 tracking-tight">UPI Gateways</h2>
                  </div>
                  <div className="space-y-4">
                     
                     <div className="flex items-center justify-between bg-white border border-slate-100 rounded-[2rem] shadow-sm p-4 w-full cursor-default hover:border-slate-300 transition-colors">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 font-bold flex items-center justify-center shrink-0">P</div>
                           <div>
                              <h4 className="text-sm font-bold text-slate-900 leading-tight">PhonePe</h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                 <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Connected</span>
                              </div>
                           </div>
                        </div>
                        <button onClick={() => handleOpen('phonepe')} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition mr-2">Configure</button>
                     </div>

                     <div className="flex items-center justify-between bg-white border border-slate-100 rounded-[2rem] shadow-sm p-4 w-full cursor-default hover:border-slate-300 transition-colors opacity-90">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-600 font-bold flex items-center justify-center shrink-0">A</div>
                           <div>
                              <h4 className="text-sm font-bold text-slate-600 leading-tight">Amazon Pay</h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                 <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                 <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Disconnected</span>
                              </div>
                           </div>
                        </div>
                        <button onClick={() => handleOpen('amazon pay')} className="text-xs font-bold text-blue-500 hover:text-blue-700 transition mr-2">Reconnect</button>
                     </div>

                  </div>
               </div>

               {/* Third-Party Platforms */}
               <div>
                  <div className="mb-5 flex items-center gap-2">
                     <ApiIcon />
                     <h2 className="text-lg font-bold text-slate-900 tracking-tight">Third-Party Platforms</h2>
                  </div>
                  <div className="space-y-4">
                     
                     <div className="flex items-center justify-between bg-white border border-slate-100 rounded-[2rem] shadow-sm p-4 w-full cursor-default hover:border-slate-300 transition-colors">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-[#635BFF] text-white font-bold flex items-center justify-center shrink-0">S</div>
                           <div>
                              <h4 className="text-sm font-bold text-slate-900 leading-tight">Stripe</h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                 <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Connected</span>
                              </div>
                           </div>
                        </div>
                        <button onClick={() => handleOpen('stripe')} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition mr-2">Manage</button>
                     </div>

                     <div className="flex items-center justify-between bg-white border border-slate-100 rounded-[2rem] shadow-sm p-4 w-full cursor-default hover:border-slate-300 transition-colors">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-[#3395FF] text-white font-bold flex items-center justify-center shrink-0">R</div>
                           <div>
                              <h4 className="text-sm font-bold text-slate-900 leading-tight">Razorpay</h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                 <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Active</span>
                              </div>
                           </div>
                        </div>
                        <button onClick={() => handleOpen('razorpay')} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition mr-2">Manage</button>
                     </div>

                  </div>
               </div>
            </div>

         </div>

         {/* Sidebar - Connection Logs */}
         <div className="w-full lg:w-96 shrink-0 mt-8 lg:mt-0">
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col h-full min-h-[500px]">
               <div className="p-6 flex items-center justify-between border-b border-slate-50">
                  <h2 className="text-base font-bold text-slate-900 tracking-tight">Connection Logs</h2>
                  <button className="text-slate-400 hover:text-slate-600 transition">
                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                     </svg>
                  </button>
               </div>
               
               <div className="flex-1 p-6 overflow-hidden relative">
                  <div className="flex flex-col gap-6">
                     {logs.map((log, idx) => (
                        <div key={log.id} className="timeline-item timeline-line relative flex items-start gap-4 z-10 anim-log">
                           <div className={`mt-1 w-2.5 h-2.5 shrink-0 rounded-full border-2 border-white shadow-sm z-10 ${log.dot}`}></div>
                           <div className="flex-1 w-full min-w-0">
                              <div className="flex items-center justify-between mb-0.5">
                                 <span className={`text-[9px] font-black uppercase tracking-widest ${log.color}`}>{log.level}</span>
                                 <span className="text-[9px] font-bold text-slate-400">{log.timestamp}</span>
                              </div>
                              <h4 className="text-xs font-bold text-slate-900 truncate">{log.title}</h4>
                              <div className="mt-2 text-[9px] font-mono tracking-tight text-slate-600 bg-slate-100/80 rounded-xl px-3 py-2 whitespace-nowrap overflow-hidden text-ellipsis shadow-inner">
                                 {log.message}
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               <div className="p-4 border-t border-slate-50 flex items-center justify-center">
                  <button className="text-[11px] font-black text-blue-800 tracking-tight hover:text-blue-900 transition">
                     View Full History
                  </button>
               </div>
            </div>
         </div>

      </div>

      {/* Integration Form Modal */ }
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           {/* Backdrop */}
           <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setActiveModal(null)} />
           
           {/* Modal Body */}
           <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden anim-log">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                 <h3 className="text-lg font-bold text-slate-900 capitalize">{activeModal} Configuration</h3>
                 <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600 transition">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              
              <div className="p-6 space-y-5">
                 <div>
                    <label className="block text-[11px] font-black uppercase tracking-widest text-slate-500 mb-1.5">API Endpoint URL</label>
                    <input type="text" defaultValue={`https://api.${activeModal.replace(/\s+/g,'').toLowerCase()}.com/v1/webhooks`} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-sm" />
                 </div>
                 <div>
                    <label className="block text-[11px] font-black uppercase tracking-widest text-slate-500 mb-1.5">Live Secret Key</label>
                    <input type="password" defaultValue="sk_live_1234567890abcdef" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-sm" />
                 </div>
                 
                 <div className="flex items-center justify-between py-2 border-t border-slate-100 pt-5 mt-2">
                    <div>
                       <p className="text-sm font-bold text-slate-900">Auto-sync Data</p>
                       <p className="text-[11px] font-medium text-slate-500 mt-0.5">Automatically fetch new settlements and events</p>
                    </div>
                    <div className="w-10 h-6 bg-blue-600 rounded-full relative cursor-pointer shadow-inner">
                       <div className="w-4 h-4 bg-white rounded-full absolute right-1 top-1 shadow-sm"></div>
                    </div>
                 </div>
              </div>
              
              <div className="p-6 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                 <button onClick={handleTest} disabled={isTesting} className="text-[13px] font-bold text-slate-600 hover:text-slate-900 transition flex items-center gap-2">
                    {isTesting ? (
                       <><svg className="w-4 h-4 animate-spin text-blue-600" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Testing Connection...</>
                    ) : testSuccess ? (
                       <><span className="text-emerald-500 font-black text-lg leading-none">✓</span> <span className="text-emerald-600">Connected</span></>
                    ) : (
                       "Test Connection"
                    )}
                 </button>
                 <button className="bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-bold py-2.5 px-6 rounded-xl shadow-sm transition" onClick={() => setActiveModal(null)}>
                    Save Changes
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
