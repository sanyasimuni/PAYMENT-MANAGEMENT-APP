"use client";

import { useState, useRef, useEffect } from "react";
import { useNotifications, Notification } from "./NotificationProvider";

function IconBell() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NotificationBell() {
  const { notifications, unreadCount, markAllAsRead, clearAll } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => { setIsOpen(!isOpen); if (!isOpen) markAllAsRead(); }}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all active:scale-95 relative"
      >
        <IconBell />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white ring-2 ring-white animate-in zoom-in-50 duration-300">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 rounded-3xl bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-3 duration-300">
          <div className="p-5 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Alert Hub</h3>
            <button onClick={clearAll} className="text-[10px] font-black text-slate-400 hover:text-red-500 uppercase tracking-widest transition-colors">Clear</button>
          </div>
          
          <div className="max-h-[350px] overflow-y-auto scrollbar-hide">
            {notifications.length === 0 ? (
              <div className="p-10 text-center opacity-40">
                 <div className="text-4xl mb-4">🔕</div>
                 <p className="text-[10px] font-black uppercase tracking-[0.2em]">Silence is Golden</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className={`p-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors flex gap-4 ${!n.read ? 'bg-blue-50/20' : ''}`}>
                  <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                    n.type === 'success' ? 'bg-emerald-500' : 
                    n.type === 'error' ? 'bg-red-500' : 
                    n.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-900 line-clamp-1">{n.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-2">{n.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="p-4 bg-slate-50/50 text-center">
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">End-to-End Encrypted Notifications</p>
          </div>
        </div>
      )}
    </div>
  );
}
