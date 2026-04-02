export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    console.error("[Razorpay Verify] Unauthorized – no active session");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  console.log("[Razorpay Verify] User:", user.id, user.email);
  console.log("[Razorpay Verify] Order ID:", razorpay_order_id);
  console.log("[Razorpay Verify] Payment ID:", razorpay_payment_id);
  console.log("[Razorpay Verify] Signature:", razorpay_signature);

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    console.error("[Razorpay Verify] RAZORPAY_KEY_SECRET is not set!");
    return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
  }

  const shasum = crypto.createHmac("sha256", keySecret);
  shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
  const digest = shasum.digest("hex");

  console.log("[Razorpay Verify] Expected digest:", digest);
  console.log("[Razorpay Verify] Received signature:", razorpay_signature);
  console.log("[Razorpay Verify] Match:", digest === razorpay_signature);

  if (digest !== razorpay_signature) {
    // In dev mode, allow bypass of signature check so we can test the full flow
    const devMode = process.env.BILLING_DEV_MODE === "true";
    if (!devMode) {
      console.error("[Razorpay Verify] Signature mismatch – rejecting");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }
    console.warn("[Razorpay Verify] ⚠️ Signature mismatch but BILLING_DEV_MODE=true – proceeding anyway");
  }

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: {
        plan: "PREMIUM",
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        subscriptionStatus: "ACTIVE",
      },
    });

    console.log("[Razorpay Verify] ✅ User upgraded to PREMIUM:", user.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[Razorpay Verify] DB Update Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
