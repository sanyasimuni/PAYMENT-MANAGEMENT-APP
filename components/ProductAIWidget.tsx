"use client";

import { useChat } from "@ai-sdk/react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquareText, X, Send, Sparkles, Loader2, Bot } from "lucide-react";

export default function ProductAIWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const { messages, sendMessage, status } = useChat();
  const [input, setInput] = useState("");
  const isLoading = status !== 'ready' && status !== 'error';
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    if (typeof sendMessage === "function") sendMessage({ role: 'user', content: input });
    setInput("");
  };
  const append = (msg: {role: string, content: string}) => {
    if (typeof sendMessage === "function") sendMessage(msg);
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mb-4 flex h-[500px] w-[350px] sm:w-[400px] flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-white/70 shadow-2xl backdrop-blur-3xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/40 bg-gradient-to-r from-blue-600/90 to-indigo-600/90 p-4 shrink-0 text-white backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 shadow-inner">
                  <Sparkles className="h-5 w-5 text-blue-100" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-wide">UNITRAPAY AI</h3>
                  <p className="text-xs text-blue-100/80">Premium Support Specialist</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-full p-2 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 scroll-smooth">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center space-y-4 text-center pb-8">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm border border-blue-100">
                    <Bot className="h-8 w-8" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-semibold text-slate-800">Hello there! 👋</p>
                    <p className="text-sm text-slate-500 max-w-[250px] mx-auto">
                      I'm the UNITRAPAY AI specialist. Ask me anything about our reconciliation tools or features!
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {["Pricing?", "Supported Banks?", "What is Auto-Reconciliation?"].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => {
                          append({ role: 'user', content: suggestion });
                        }}
                        className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-medium text-blue-600 transition-all hover:bg-blue-50 hover:border-blue-300 shadow-sm"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col space-y-4">
                  {messages.map((m: any) => (
                    <div
                      key={m.id}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                          m.role === "user"
                            ? "bg-blue-600 text-white rounded-tr-none"
                            : "bg-white text-slate-800 border border-slate-100 rounded-tl-none"
                        }`}
                      >
                        {m.content.split('\n').map((line: string, i: number) => (
                          <span key={i}>
                            {line}
                            <br />
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex items-center gap-2 rounded-2xl rounded-tl-none border border-slate-100 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                        Thinking...
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-white/40 bg-white/50 p-4 shrink-0 backdrop-blur-md">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (typeof handleSubmit === "function") handleSubmit(e);
                }} 
                className="relative flex items-center"
              >
                <input
                  className="w-full rounded-full border border-slate-200 bg-white/90 py-3 pl-4 pr-12 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={input}
                  placeholder="Ask about UNITRAPAY..."
                  onChange={(e) => {
                    if (typeof handleInputChange === "function") handleInputChange(e);
                  }}
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={isLoading || !input?.trim()}
                  className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
            
            <div className="absolute inset-0 -z-10 rounded-[2rem] bg-gradient-to-b from-blue-50/50 to-white/20 backdrop-blur-xl" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-2xl shadow-blue-600/30 transition-shadow hover:shadow-blue-600/50"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 90 }}
              transition={{ duration: 0.2 }}
            >
              <X className="h-7 w-7" />
            </motion.div>
          ) : (
            <motion.div
              key="icon"
              initial={{ opacity: 0, rotate: 90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: -90 }}
              transition={{ duration: 0.2 }}
            >
              <MessageSquareText className="h-7 w-7" />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Call to action tooltip when closed */}
        {!isOpen && (
          <div className="absolute right-full mr-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            <div className="bg-slate-900 text-white text-xs font-semibold py-2 px-3 rounded-xl shadow-xl flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-blue-400" />
              Ask AI Assistant
              <div className="absolute right-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-slate-900 rotate-45" />
            </div>
          </div>
        )}
      </motion.button>
    </div>
  );
}
