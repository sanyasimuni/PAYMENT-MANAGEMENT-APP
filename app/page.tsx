import Link from "next/link";
import Reveal from "@/components/Reveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ContactForm from "@/components/ContactForm";

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm text-slate-600">
      <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
          <path
            fillRule="evenodd"
            d="M16.704 5.29a1 1 0 0 1 0 1.414l-7.5 7.5a1 1 0 0 1-1.414 0l-3-3A1 1 0 1 1 6.204 9.79l2.293 2.293 6.793-6.793a1 1 0 0 1 1.414 0Z"
            clipRule="evenodd"
          />
        </svg>
      </span>
      <span>{children}</span>
    </li>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="glass rounded-2xl p-6 transition-all hover:scale-[1.02]">
      <p className="text-xs font-bold tracking-[0.15em] text-blue-600/80">{label.toUpperCase()}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

function CapabilityCard({
  title,
  description,
  bullets,
  image
}: {
  title: string;
  description: string;
  bullets: string[];
  image: string;
}) {
  return (
    <div className="glass group rounded-2xl p-7 transition-all hover:-translate-y-2 hover:shadow-2xl">
      <div className="mb-6 h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 p-2">
        <img src={image} alt={title} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110" />
      </div>
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{description}</p>
      <ul className="mt-6 space-y-3">
        {bullets.map((bullet) => (
          <CheckItem key={bullet}>{bullet}</CheckItem>
        ))}
      </ul>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <SiteHeader />

      <main id="content">
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-400/15 blur-3xl motion-safe:animate-float" />
            <div
              className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-400/15 blur-3xl motion-safe:animate-float"
              style={{ animationDelay: "1.1s" }}
            />
          </div>

          <div className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pb-14 lg:px-8 lg:pb-20 lg:pt-20">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <Reveal from="left" className="max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  <span className="inline-flex h-1.5 w-1.5 rounded-full bg-blue-600" />
                  NEW: REAL-TIME RECONCILIATION
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                  Connect all your financial transactions in <span className="text-blue-600">one dashboard</span>
                </h1>
                <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                  The ultimate SaaS solution to track, manage, and reconcile every transaction across bank accounts, UPI
                  apps, wallets, and payment gateways in real-time.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white no-underline hover:bg-blue-500"
                  >
                    Start Free Trial
                  </Link>
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 no-underline hover:bg-slate-50"
                  >
                    Book a Demo
                  </a>
                </div>

                <div className="mt-10 flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {["bg-slate-300", "bg-slate-400", "bg-slate-500"].map((color) => (
                      <span
                        key={color}
                        className={`inline-flex h-9 w-9 rounded-full border-2 border-slate-50 ${color}`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-900">500+</span> Companies trust UNITRAPAY
                  </p>
                </div>
              </Reveal>

              <Reveal from="right" delayMs={80} className="lg:justify-self-end">
                <div className="relative group">
                  <div className="absolute -inset-1 rounded-[2.5rem] bg-gradient-to-r from-blue-600 to-indigo-600 opacity-20 blur transition duration-1000 group-hover:opacity-40" />
                  <div className="relative rounded-[2rem] border border-white/20 bg-white/10 p-2 backdrop-blur-2xl shadow-2xl overflow-hidden">
                    <img 
                      src="/premium/hero.png" 
                      alt="UNITRAPAY Dashboard Mockup" 
                      className="rounded-[1.5rem] shadow-lg transition-transform duration-700 group-hover:scale-[1.01]"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-50/80 to-transparent pointer-events-none" />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-slate-50/60">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid gap-4 md:grid-cols-3">
              <Reveal>
                <StatCard label="Active users" value="10,000+" hint="Growing 15% month-over-month" />
              </Reveal>
              <Reveal delayMs={80}>
                <StatCard label="Transactions processed" value="$2B+" hint="Securely handled across 40+ countries" />
              </Reveal>
              <Reveal delayMs={160}>
                <StatCard label="Integrations" value="50+" hint="Connecting your favorite financial tools" />
              </Reveal>
            </div>
          </div>
        </section>

        <section id="features" className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold tracking-[0.22em] text-blue-700">OUR CAPABILITIES</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                One Platform, Every Transaction
              </h2>
              <p className="mt-3 text-slate-600">
                Simplify your financial operations with specialized tracking for every payment method used in your
                business.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-8 lg:grid-cols-3">
              <Reveal>
                <CapabilityCard
                  title="Bank Transactions"
                  description="Sync with major banks for automated reconciliation, balances, and statement fetching—no more manual CSV uploads."
                  bullets={["Real-time sync", "AA reconciliation", "Statement parsing"]}
                  image="/premium/bank.png"
                />
              </Reveal>
              <Reveal delayMs={80}>
                <CapabilityCard
                  title="UPI Payments"
                  description="Track and verify all UPI-based payments. Generate dynamic QR codes and monitor settlements on the fly."
                  bullets={["Dynamic QR generation", "Zero-latency alerts", "Unified UPI ledger"]}
                  image="/premium/upi.png"
                />
              </Reveal>
              <Reveal delayMs={160}>
                <CapabilityCard
                  title="Payment Gateways"
                  description="Seamless integration with Stripe, Razorpay, and more. Unified view of gross revenue, fees, and net settlements."
                  bullets={["Gateway webhooks", "Refunds & failures", "Auto-fee calculation"]}
                  image="/premium/gateway.png"
                />
              </Reveal>
            </div>
          </div>
        </section>

        <section id="integrations" className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
              <Reveal>
                <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Connect your financial sources</h2>
                <p className="mt-3 text-slate-600">
                  Bring bank accounts, UPI apps, wallets, and gateways together. Then filter by source, status, amount,
                  and category to keep everything clean.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    "ICICI Bank",
                    "HDFC Bank",
                    "Axis Bank",
                    "Razorpay",
                    "Stripe",
                    "Paytm",
                    "PhonePe",
                    "Google Pay"
                  ].map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm text-slate-700"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </Reveal>

              <Reveal delayMs={80}>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
                  <p className="text-sm font-semibold text-slate-900">Data ingestion methods</p>
                  <ul className="mt-4 space-y-2">
                    <CheckItem>API integrations</CheckItem>
                    <CheckItem>Webhook events</CheckItem>
                    <CheckItem>Bank statement parsing</CheckItem>
                    <CheckItem>CSV uploads</CheckItem>
                  </ul>
                  <p className="mt-5 text-xs text-slate-500">
                    Built to support both automated connections and manual fallbacks during onboarding.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="resources" className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Reports, exports, and alerts</h2>
              <p className="mt-3 text-slate-600">
                Turn messy transaction history into clean financial reports. Export to CSV/Excel/PDF and get notified on
                failed payments or unusual spend.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {[
                {
                  title: "Reports & Export",
                  desc: "Monthly and yearly reports with expense analysis, plus CSV exports for audits.",
                  bullets: ["Monthly & yearly report", "CSV/Excel export", "Business summaries"]
                },
                {
                  title: "Smart Categorization",
                  desc: "Auto-categorize transactions (bills, shopping, salary, loan EMI) to keep books consistent.",
                  bullets: ["Rules + ML-ready", "Merchant detection", "Category overrides"]
                },
                {
                  title: "Notifications",
                  desc: "In-app alerts plus email/SMS-ready hooks for failed payments, refunds, and large expenses.",
                  bullets: ["Payment failed alerts", "Large expense detection", "In-app timeline"]
                }
              ].map((card, index) => (
                <Reveal key={card.title} delayMs={index * 80}>
                  <div className="glass rounded-2xl p-7 transition-all hover:-translate-y-2 hover:shadow-2xl">
                    <h3 className="text-xl font-bold text-slate-900">{card.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{card.desc}</p>
                    <ul className="mt-6 space-y-3">
                      {card.bullets.map((bullet) => (
                        <CheckItem key={bullet}>{bullet}</CheckItem>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>        <section id="pricing" className="bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center mb-20">
              <h2 className="text-5xl font-black tracking-tight text-slate-900 sm:text-6xl">
                Elevate your financial clarity
              </h2>
              <p className="mt-6 text-xl text-slate-600 max-w-2xl mx-auto font-medium">
                Choose the precision level that fits your institutional or personal needs. No hidden fees, just pure financial intelligence.
              </p>
            </Reveal>

            <div className="grid gap-8 lg:grid-cols-2 lg:max-w-5xl lg:mx-auto">
              {/* Free Plan */}
              <Reveal from="left">
                <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-sm flex flex-col h-full hover:shadow-xl transition-shadow duration-500">
                  <div className="mb-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">ESSENTIALS</p>
                    <h3 className="text-4xl font-black text-slate-900 mb-4">Free Plan</h3>
                    <p className="text-slate-500 font-medium">Perfect for individuals starting their financial tracking journey.</p>
                  </div>
                  
                  <div className="mb-12">
                    <div className="flex items-baseline">
                      <span className="text-6xl font-black text-slate-900">$0</span>
                      <span className="ml-2 text-slate-400 font-bold">/month</span>
                    </div>
                  </div>

                  <ul className="space-y-6 mb-12 flex-1">
                    {[
                      "1 Bank account",
                      "1 UPI connection",
                      "100 transactions/month",
                      "Basic analytics"
                    ].map((point) => (
                      <li key={point} className="flex items-center gap-4 text-slate-600 font-medium">
                        <div className="bg-blue-600 rounded-full p-1 border-2 border-blue-600">
                          <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        {point}
                      </li>
                    ))}
                  </ul>

                  <button className="w-full py-5 rounded-full border-2 border-slate-100 text-slate-500 font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-colors">
                    Current Plan
                  </button>
                </div>
              </Reveal>

              {/* Business Pro */}
              <Reveal from="right" delayMs={100}>
                <div className="bg-[#1a1f2e] rounded-[3rem] p-12 shadow-2xl flex flex-col h-full relative overflow-hidden group">
                  <div className="absolute top-8 right-8">
                    <div className="bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-blue-500/20">
                      <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      MOST ADVANCED
                    </div>
                  </div>

                  <div className="mb-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">INSTITUTIONAL</p>
                    <h3 className="text-4xl font-black text-white mb-4">Business Pro</h3>
                    <p className="text-slate-400 font-medium">The gold standard for high-volume entities and automated workflows.</p>
                  </div>
                  
                  <div className="mb-12">
                    <div className="flex items-baseline text-white">
                      <span className="text-6xl font-black">$50</span>
                      <span className="ml-2 text-slate-500 font-bold">/month</span>
                    </div>
                  </div>

                  <ul className="space-y-6 mb-12 flex-1 text-slate-300">
                    {[
                      "Unlimited connections",
                      "Payment gateway integration",
                      "Bulk CSV exports",
                      "Advanced analytics & Forecasting",
                      "Custom business reports"
                    ].map((point) => (
                      <li key={point} className="flex items-center gap-4 font-medium">
                        <div className="bg-[#2a3447] rounded-full p-1">
                          <svg viewBox="0 0 24 24" className="h-3 w-3 text-blue-400" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        {point}
                      </li>
                    ))}
                  </ul>

                  <Link 
                    href="/checkout?plan=business"
                    className="w-full py-5 rounded-full bg-blue-600 text-white font-black text-sm uppercase tracking-widest hover:bg-blue-500 transition-all text-center shadow-lg shadow-blue-600/30"
                  >
                    Upgrade Now
                  </Link>
                </div>
              </Reveal>
            </div>

            {/* Bottom Features */}
            <div className="mt-32 grid gap-12 md:grid-cols-3">
              <Reveal delayMs={200}>
                <div className="space-y-6">
                  <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900">Military Grade</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    256-bit encryption for all your ledger data and secure API connections.
                  </p>
                </div>
              </Reveal>

              <Reveal delayMs={300}>
                <div className="space-y-6">
                  <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3" />
                      <line x1="3" y1="12" x2="6" y2="12" />
                      <line x1="18" y1="12" x2="21" y2="12" />
                      <line x1="12" y1="3" x2="12" y2="6" />
                      <line x1="12" y1="18" x2="12" y2="21" />
                    </svg>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900">Native Connect</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Direct API bridges to over 4,000+ global financial institutions.
                  </p>
                </div>
              </Reveal>

              <Reveal delayMs={400}>
                <div className="space-y-6">
                  <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900">Real-time Sync</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Zero latency between your transaction and our analytics engine.
                  </p>
                </div>
              </Reveal>
            </div>

            <p className="mt-20 text-center text-sm font-medium text-slate-500 italic">
              Questions? Our institutional support team is ready to help 24/7. <Link href="#contact" className="text-blue-600 not-italic font-bold hover:underline">Talk to an expert</Link>
            </p>
          </div>
        </section>

        <section className="bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal>
              <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-14 text-center text-white sm:px-10">
                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Ready to gain complete control over your finances?
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-white/85">
                  Join thousands of businesses that use UNITRAPAY to save hours of manual
                  reconciliation every week.
                </p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-700 no-underline hover:bg-white/90"
                  >
                    Get Started Free
                  </Link>
                  <a
                    href="#contact"
                    className="inline-flex items-center justify-center rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white no-underline hover:bg-white/15"
                  >
                    Send Query
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
        <section id="contact" className="bg-[#f8faff] py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center mb-16">
              <h2 className="text-5xl font-black tracking-tight text-slate-900 sm:text-6xl">
                Help Center
              </h2>
              <p className="mt-6 text-xl text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed">
                How can we help you today? Search our knowledge base or get in touch with our specialist team.
              </p>
            </Reveal>

            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Left Column - Contact Cards */}
              <div className="lg:col-span-4 space-y-6">
                <Reveal from="left">
                  <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 h-full flex flex-col">
                    <div className="bg-blue-50 w-14 h-14 rounded-full flex items-center justify-center text-blue-600 mb-8">
                      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Phone Support</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                      Talk to a financial specialist for immediate assistance regarding your accounts.
                    </p>
                    <div className="mt-auto">
                      <p className="text-blue-600 font-bold text-lg">+1 (800) 245-0900</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">MON - FRI, 9AM - 6PM EST</p>
                    </div>
                  </div>
                </Reveal>

                <Reveal from="left" delayMs={100}>
                  <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 h-full flex flex-col">
                    <div className="bg-blue-50 w-14 h-14 rounded-full flex items-center justify-center text-blue-600 mb-8">
                      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Email Query</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                      For less urgent matters, send us a detailed message and we'll reply within 24 hours.
                    </p>
                    <div className="mt-auto">
                      <p className="text-blue-600 font-bold text-lg">support@unitrapay.com</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">AVAILABLE 24/7</p>
                    </div>
                  </div>
                </Reveal>
              </div>

              {/* Right Column - Form */}
              <div className="lg:col-span-8">
                <Reveal from="right" delayMs={200}>
                  <div className="bg-white rounded-[3rem] p-2 shadow-sm border border-slate-100 overflow-hidden">
                    <ContactForm />
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
