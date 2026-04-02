export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  const priceId = process.env.STRIPE_PREMIUM_PRICE_ID;
  if (!stripeSecretKey || !priceId) {
    return NextResponse.json({ error: "Stripe not configured." }, { status: 400 });
  }

  const stripe = new Stripe(stripeSecretKey, { apiVersion: "2025-08-27.basil" });
  const url = new URL(request.url);

  const customerId =
    user.stripeCustomerId ??
    (
      await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user.id }
      })
    ).id;

  if (!user.stripeCustomerId) {
    await prisma.user.update({ where: { id: user.id }, data: { stripeCustomerId: customerId } });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${url.origin}/billing/success`,
    cancel_url: `${url.origin}/choose-plan`,
    client_reference_id: user.id,
    metadata: { userId: user.id }
  });

  return NextResponse.json({ url: session.url });
}
