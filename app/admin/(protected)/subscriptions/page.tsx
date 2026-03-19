export const metadata = {
  title: "Admin · Subscriptions"
};

export default function AdminSubscriptionsPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">Subscriptions</h1>
      <p className="mt-2 text-slate-600">Stripe subscription status, refunds, and plan changes (coming soon).</p>
    </div>
  );
}

