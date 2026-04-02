"use client";
export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/components/Logo";
import Reveal from "@/components/Reveal";
import { CheckCircle2, ArrowRight, ShieldCheck, Zap, BarChart3 } from "lucide-react";

export default function SuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      router.push("/dashboard?justUpgraded=true");
      router.refresh();
    }
  }, [countdown, router]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
        .confetti {
          position: fixed;
          width: 10px;
          height: 10px;
          background-color: #3b82f6;
          top: -20px;
          z-index: 50;
          pointer-events: none;
        }
      `}</style>
      
      <div className="relative min-h-screen bg-[#0f172a] flex flex-col items-center justify-center overflow-hidden px-4">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-20 h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 -right-20 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        {/* Confetti Elements */}
        {[...Array(20)].map((_, i) => (
          <div 
            key={i} 
            className="confetti"
            style={{
              left: `${Math.random() * 100}vw`,
              backgroundColor: ['#3b82f6', '#6366f1', '#8b5cf6', '#10b981', '#f59e0b'][Math.floor(Math.random() * 5)],
              animation: `confetti-fall ${3 + Math.random() * 4}s linear infinite`,
              animationDelay: `${Math.random() * 5}s`,
              opacity: Math.random()
            }}
          />
        ))}

        <div className="relative z-10 w-full max-w-2xl text-center">
          <Reveal from="down">
            <div className="flex justify-center mb-12">
              <div className="relative">
                <div className="absolute -inset-4 bg-blue-500/20 blur-xl rounded-full animate-pulse" />
                <Logo className="h-16 w-16 relative z-10" />
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={200}>
            <div className="bg-white/5 backdrop-blur-2xl rounded-[3rem] p-12 border border-white/10 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8">
                <div className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full">
                  PRO MEMBER ACTIVE
                </div>
              </div>

              <div className="mb-8 flex justify-center">
                <div className="h-24 w-24 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="h-12 w-12 text-emerald-500" strokeWidth={3} />
                </div>
              </div>

              <h1 className="text-5xl font-black text-white mb-6 tracking-tight">
                Welcome to Business Pro!
              </h1>
              
              <p className="text-xl text-slate-400 font-medium mb-12 leading-relaxed max-w-lg mx-auto">
                Your account has been successfully upgraded. Institutional grade financial management is now at your fingertips.
              </p>

              <div className="grid grid-cols-3 gap-6 mb-12">
                {[
                  { icon: ShieldCheck, label: "Vault Secured" },
                  { icon: Zap, label: "Real-time Rails" },
                  { icon: BarChart3, label: "Pro Analytics" },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white/5 border border-white/5 text-slate-400">
                    <item.icon className="h-6 w-6 text-blue-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col items-center gap-6">
                <Link 
                  href="/dashboard?justUpgraded=true"
                  className="w-full h-20 rounded-full bg-blue-600 text-white font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/30"
                >
                  Enter Your Workspace
                  <ArrowRight className="h-5 w-5" />
                </Link>
                
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
                  Redirecting to dashboard in {countdown}s...
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={600} from="up">
            <p className="mt-12 text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">
              © {new Date().getFullYear()} UNITRAPAY GLOBAL SYSTEMS
            </p>
          </Reveal>
        </div>
      </div>
    </>
  );
}
