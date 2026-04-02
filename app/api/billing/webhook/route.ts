export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeSecretKey || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook not configured." }, { status: 400 });
  }

  const stripe = new Stripe(stripeSecretKey, { apiVersion: "2025-08-27.basil" });
  const sig = request.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "Missing signature." }, { status: 400 });

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;
    const subscriptionId = typeof session.subscription === "string" ? session.subscription : null;
    if (userId && subscriptionId) {
      await prisma.user.update({
        where: { id: userId },
        data: { stripeSubscriptionId: subscriptionId, stripeSubscriptionStatus: "active", plan: "PREMIUM" }
      });
    }
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const subscriptionId = sub.id;
    const status = sub.status;

    const user = await prisma.user.findFirst({ where: { stripeSubscriptionId: subscriptionId } });
    if (user) {
      const isActive = status === "active" || status === "trialing";
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeSubscriptionStatus: status, plan: isActive ? "PREMIUM" : "FREE" }
      });
    }
  }

  return NextResponse.json({ received: true });
}
