import Link from "next/link";
import Logo from "@/components/Logo";

export default function AuthShell({
  children,
  rightActionHref = "/login",
  rightActionLabel = "Log In",
  hideIllustration = false,
  illustrationSrc = "/premium/auth.png"
}: {
  children: React.ReactNode;
  rightActionHref?: string;
  rightActionLabel?: string;
  hideIllustration?: boolean;
  illustrationSrc?: string;
}) {
  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="inline-flex items-center gap-3 no-underline">
            <Logo className="h-9 w-9" />
            <span className="text-sm font-semibold text-slate-900">UNITRAPAY</span>
          </Link>
          <Link
            href={rightActionHref}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 no-underline hover:bg-slate-50"
          >
            {rightActionLabel}
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row min-h-[calc(100dvh-73px-73px)]">
        <div className={["flex-1 flex items-center justify-center p-6 lg:p-12 relative overflow-hidden bg-slate-50/50", hideIllustration ? "" : "lg:flex-[1.2]"].join(" ")}>
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-400/10 blur-[120px] rounded-full animate-float" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-400/10 blur-[120px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
          </div>
          
          <div className={["w-full relative z-10", hideIllustration ? "max-w-6xl mx-auto" : "max-w-[1200px] mx-auto"].join(" ")}>
            {children}
          </div>
        </div>
        
        {!hideIllustration && (
          <div className="hidden lg:flex flex-1 relative bg-slate-900 overflow-hidden items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 to-indigo-900/40 mix-blend-multiply z-10" />
            <img 
              src={illustrationSrc} 
              alt="Real-time Financial Flow" 
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
            <div className="relative z-20 text-center max-w-lg px-8">
              <h2 className="text-4xl font-black text-white tracking-tight leading-tight uppercase">
                Precision <span className="premium-text-gradient">Engineered</span>
              </h2>
              <p className="mt-6 text-xl text-blue-100/80 leading-relaxed font-medium">
                The modern standard for real-time transaction reconciliation and automated bookkeeping.
              </p>
              <div className="mt-12 grid grid-cols-2 gap-4">
                {[
                  { label: 'Security', value: 'AES-256' },
                  { label: 'Latency', value: '<50ms' },
                  { label: 'Uptime', value: '99.99%' },
                  { label: 'Network', value: '40+ Banks' }
                ].map(stat => (
                  <div key={stat.label} className="p-5 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-xl transition hover:bg-white/10">
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-400">{stat.label}</p>
                    <p className="mt-2 text-xl font-black text-white">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white/50 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-sm text-slate-500 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} UNITRAPAY</p>
          <div className="flex items-center gap-4">
            <a className="no-underline hover:text-slate-900" href="#">
              Help Center
            </a>
            <a className="no-underline hover:text-slate-900" href="#">
              Twitter
            </a>
            <a className="no-underline hover:text-slate-900" href="#">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

