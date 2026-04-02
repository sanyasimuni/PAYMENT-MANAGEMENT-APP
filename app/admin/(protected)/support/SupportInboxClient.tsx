"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Filter, 
  MessageSquare, 
  User, 
  Mail, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  MoreHorizontal,
  Trash2,
  ExternalLink,
  Sparkles,
  Copy,
  Check
} from "lucide-react";
import { updateTicketStatus, deleteTicket } from "@/app/actions/support";

type Ticket = {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  status: string;
  createdAt: string;
};

export default function SupportInboxClient({ initialTickets }: { initialTickets: Ticket[] }) {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Filtered tickets
  const filteredTickets = tickets.filter(t => {
    const matchesSearch = 
      t.name.toLowerCase().includes(search.toLowerCase()) || 
      t.email.toLowerCase().includes(search.toLowerCase()) ||
      t.message.toLowerCase().includes(search.toLowerCase());
    
    const matchesFilter = filter === "ALL" || t.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  async function handleStatusChange(id: string, newStatus: string) {
    setIsUpdating(true);
    const result = await updateTicketStatus(id, newStatus);
    if (result.success) {
      setTickets(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
      if (selectedTicket?.id === id) {
        setSelectedTicket({ ...selectedTicket, status: newStatus });
      }
    }
    setIsUpdating(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this ticket?")) return;
    const result = await deleteTicket(id);
    if (result.success) {
      setTickets(prev => prev.filter(t => t.id !== id));
      if (selectedTicket?.id === id) setSelectedTicket(null);
    }
  }

  async function handleGenerateSuggestion() {
    if (!selectedTicket) return;
    setIsGenerating(true);
    setAiSuggestion(null);
    
    try {
      const res = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: selectedTicket.topic,
          message: selectedTicket.message,
          userName: selectedTicket.name
        })
      });
      const data = await res.json();
      if (data.suggestion) {
        setAiSuggestion(data.suggestion);
      }
    } catch (err) {
      console.error("Failed to fetch AI suggestion", err);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleCopySuggestion() {
    if (!aiSuggestion) return;
    navigator.clipboard.writeText(aiSuggestion);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  function getStatusStyle(status: string) {
    switch (status) {
      case "OPEN": return "bg-blue-50 text-blue-600 border-blue-100";
      case "IN_PROGRESS": return "bg-amber-50 text-amber-600 border-amber-100";
      case "RESOLVED": return "bg-emerald-50 text-emerald-600 border-emerald-100";
      default: return "bg-slate-50 text-slate-600 border-slate-100";
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Sidebar: Ticket List */}
      <div className="lg:col-span-4 space-y-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-xl bg-white border border-slate-200 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/30 transition-all outline-none"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide">
            {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg border transition-all whitespace-nowrap ${
                  filter === f 
                    ? "bg-slate-900 border-slate-900 text-white" 
                    : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 max-h-[calc(100vh-16rem)] overflow-y-auto pr-2 scrollbar-thin">
          <AnimatePresence mode="popLayout">
            {filteredTickets.map(ticket => (
              <motion.div
                key={ticket.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => setSelectedTicket(ticket)}
                className={`group relative p-4 rounded-2xl border transition-all cursor-pointer ${
                  selectedTicket?.id === ticket.id 
                    ? "bg-white border-blue-200 shadow-sm ring-1 ring-blue-100" 
                    : "bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(ticket.status)}`}>
                    {ticket.status}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 truncate">{ticket.name}</h4>
                <p className="text-xs text-slate-500 font-medium truncate mb-2">{ticket.topic}</p>
                <p className="text-xs text-slate-400 line-clamp-2">{ticket.message}</p>
                
                {ticket.status === "OPEN" && (
                  <div className="absolute top-4 right-4 h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          
          {filteredTickets.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
              <MessageSquare className="h-8 w-8 text-slate-200 mx-auto mb-3" />
              <p className="text-sm text-slate-400 font-medium">No messages found</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Content: Ticket Detail */}
      <div className="lg:col-span-8">
        <AnimatePresence mode="wait">
          {selectedTicket ? (
            <motion.div
              key={selectedTicket.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden min-h-[500px] flex flex-col"
            >
              {/* Detail Header */}
              <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900">{selectedTicket.name}</h2>
                    <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {selectedTicket.email}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(selectedTicket.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleGenerateSuggestion}
                    disabled={isGenerating}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
                      isGenerating 
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                        : "bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100/50"
                    }`}
                  >
                    {isGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {isGenerating ? "ANALYZING..." : "AI SUGGEST REPLY"}
                  </button>
                  <button 
                    onClick={() => handleDelete(selectedTicket.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                    title="Delete Ticket"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Message Body */}
              <div className="flex-1 p-8 pb-4">
                <div className="mb-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Subject</span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedTicket.topic}</h3>
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Message</span>
                  <div className="mt-2 bg-slate-50 rounded-2xl p-6 text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedTicket.message}
                  </div>
                </div>

                <AnimatePresence>
                  {aiSuggestion && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="mt-8 relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/50 to-white p-1"
                    >
                      <div className="absolute top-0 right-0 p-3">
                        <Sparkles className="h-4 w-4 text-blue-400 opacity-30" />
                      </div>
                      <div className="bg-white/80 backdrop-blur-sm rounded-[calc(1rem-2px)] p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-lg bg-blue-600 flex items-center justify-center">
                              <Sparkles className="h-3 w-3 text-white" />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">AI Suggested Response</span>
                          </div>
                          <button
                            onClick={handleCopySuggestion}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tight transition-all ${
                              isCopied 
                                ? "bg-emerald-500 text-white" 
                                : "bg-slate-900 text-white hover:bg-slate-800 shadow-sm"
                            }`}
                          >
                            {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            {isCopied ? "COPIED" : "COPY REPLY"}
                          </button>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed italic border-l-2 border-blue-200 pl-4 py-1">
                          "{aiSuggestion}"
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Actions Footer */}
              <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 mr-2">Update Status:</span>
                  {[
                    { val: "OPEN", label: "Open", icon: <Clock /> },
                    { val: "IN_PROGRESS", label: "Active", icon: <AlertCircle /> },
                    { val: "RESOLVED", label: "Resolve", icon: <CheckCircle2 /> }
                  ].map(s => (
                    <button
                      key={s.val}
                      onClick={() => handleStatusChange(selectedTicket.id, s.val)}
                      disabled={isUpdating || selectedTicket.status === s.val}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        selectedTicket.status === s.val
                          ? "bg-slate-900 text-white"
                          : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                      }`}
                    >
                      {selectedTicket.status === s.val && <CheckCircle2 className="h-3 w-3" />}
                      {s.label}
                    </button>
                  ))}
                </div>
                <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black tracking-tight hover:bg-blue-700 transition shadow-sm shadow-blue-500/20">
                  <ExternalLink className="h-4 w-4" />
                  CONTACT USER
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="bg-white rounded-[2rem] border border-slate-100 border-dashed min-h-[500px] flex flex-col items-center justify-center text-center p-12">
              <div className="h-20 w-20 rounded-full bg-slate-50 flex items-center justify-center text-slate-200 mb-6">
                <MessageSquare className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Select a message</h3>
              <p className="max-w-xs text-slate-500 mt-2">
                Click on a ticket from the left sidebar to view details and manage the conversation.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
