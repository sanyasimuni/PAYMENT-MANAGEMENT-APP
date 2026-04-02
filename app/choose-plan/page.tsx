import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AuthShell from "@/components/AuthShell";
import PlanChooser from "@/components/PlanChooser";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Initialize Your Experience"
};

export default async function ChoosePlanPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/choose-plan");

  return (
    <AuthShell 
      hideIllustration={true} 
      rightActionHref="/dashboard" 
      rightActionLabel="Go to Dashboard"
    >
      <div className="mx-auto max-w-5xl py-12">
        <div className="text-center mb-16 space-y-4">
          <Reveal from="up">
            <h1 className="text-5xl font-black tracking-tighter text-slate-900 sm:text-7xl uppercase italic">
              Scale Your <span className="premium-text-gradient">Financial Node</span>
            </h1>
          </Reveal>
          <Reveal from="up" delayMs={100}>
            <p className="mx-auto max-w-2xl text-lg font-bold text-slate-400 uppercase tracking-[0.2em] leading-relaxed">
              Choose the protocol that matches your deployment scale. High-fidelity tracking and real-time reconciliation.
            </p>
          </Reveal>
        </div>

        <PlanChooser currentPlan={user.plan} />
      </div>
    </AuthShell>
  );
}

