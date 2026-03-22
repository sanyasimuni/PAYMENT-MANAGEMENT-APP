"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

export default function RealtimeTrust() {
  const [targetCount, setTargetCount] = useState(542);
  const [isLive, setIsLive] = useState(true);

  // Animated count using spring
  const springCount = useSpring(targetCount, { stiffness: 20, damping: 15 });
  const displayCount = useTransform(springCount, (latest) => Math.floor(latest));

  useEffect(() => {
    // Simulate periodic growth
    const interval = setInterval(() => {
      setTargetCount((prev) => prev + (Math.random() > 0.7 ? 1 : 0));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    springCount.set(targetCount);
  }, [targetCount, springCount]);

  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {["bg-blue-300", "bg-indigo-400", "bg-slate-500"].map((color, i) => (
          <motion.span
            key={i}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className={`inline-flex h-9 w-9 rounded-full border-2 border-slate-50 ${color}`}
            aria-hidden="true"
          />
        ))}
      </div>
      <div className="text-sm text-slate-600 flex items-center gap-2">
        <span className="font-bold text-slate-900 tabular-nums">
          <motion.span>{targetCount}</motion.span>+
        </span>
        <span>Companies trust UNITRAPAY</span>
        <div className="flex items-center gap-1.5 ml-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
           <span className="relative flex h-1.5 w-1.5">
             <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
             <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
           </span>
           <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Live</span>
        </div>
      </div>
    </div>
  );
}
