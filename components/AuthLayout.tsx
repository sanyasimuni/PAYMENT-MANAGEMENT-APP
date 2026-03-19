import AuthShell from "@/components/AuthShell";

export default function AuthLayout({
  title,
  subtitle,
  children,
  rightActionHref,
  rightActionLabel
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  rightActionHref?: string;
  rightActionLabel?: string;
}) {
  return (
    <AuthShell rightActionHref={rightActionHref} rightActionLabel={rightActionLabel}>
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
          <div className="max-w-xl motion-safe:animate-fade-up">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">{title}</h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{subtitle}</p>
          </div>
          <div className="motion-safe:animate-fade-up" style={{ animationDelay: "120ms" }}>
            {children}
          </div>
        </div>
      </main>
    </AuthShell>
  );
}
