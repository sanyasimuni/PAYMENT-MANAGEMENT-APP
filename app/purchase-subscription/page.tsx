"use client";
export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import Logo from "@/components/Logo";

function CheckCircleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="w-5 h-5 text-emerald-500 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg
      className="w-6 h-6 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export default function PurchaseSubscriptionPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("[Razorpay] Creating order...");
      const res = await fetch("/api/billing/razorpay/order", { method: "POST" });
      const order = await res.json();

      if (order.error) throw new Error(order.error);
      console.log("[Razorpay] Order created successfully:", order.id);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "UNITRAPAY",
        description: "Pro Professional Plan Subscription",
        image: "/logo.png",
        order_id: order.id,
        handler: async function (response: any) {
          console.log("[Razorpay] Payment successful, verifying signature...", {
            order_id: response.razorpay_order_id,
            payment_id: response.razorpay_payment_id,
          });
          const verifyRes = await fetch("/api/billing/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyRes.json();
          console.log("[Razorpay] Verification response:", verifyData);

          if (verifyData.success) {
            console.log("[Razorpay] ✅ Payment verified! Redirecting to dashboard...");
            router.push("/dashboard?upgraded=true");
          } else {
            setError("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: "",
          email: "",
          contact: "",
        },
        theme: {
          color: "#0f172a",
        },
      };

      console.log("[Razorpay] Opening payment modal...");
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error("[Razorpay] ❌ Error:", err);
      setError(err.message || "Failed to initiate payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100">
        <div className="flex justify-center mb-8">
          <Logo />
        </div>

        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900 mb-3">Upgrade to Premium</h1>
          <p className="text-slate-500">
            Unleash the full power of UNITRAPAY with advanced transaction analytics and priority
            support.
          </p>
        </div>

        <div className="space-y-4 mb-10">
          {[
            "Real-time fraud detection",
            "Unlimited transaction history",
            "Priority 24/7 support",
            "Custom branding options",
          ].map((feature) => (
            <div key={feature} className="flex items-center gap-3 text-slate-700">
              <CheckCircleIcon />
              <span className="font-medium">{feature}</span>
            </div>
          ))}
        </div>

        <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100">
          <div className="flex justify-between items-center mb-1">
            <span className="text-slate-600 font-medium">Pro Professional Plan</span>
            <span className="text-2xl font-bold text-slate-900">₹29.00</span>
          </div>
          <span className="text-sm text-slate-400">Charged monthly. Cancel anytime.</span>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium">
            {error}
          </div>
        )}

        <button
          id="pay-now-btn"
          onClick={handlePayment}
          disabled={loading}
          className="w-full h-14 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-lg transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg shadow-slate-200"
        >
          {loading ? <SpinnerIcon /> : "Pay Now"}
        </button>

        <p className="mt-6 text-center text-sm text-slate-400">
          Secure payment processed by Razorpay.
        </p>
      </div>
    </div>
  );
}
