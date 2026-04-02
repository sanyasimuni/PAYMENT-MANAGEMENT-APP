export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";

export async function GET() {
  const stripeEnabled = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PREMIUM_PRICE_ID);
  const devMode = process.env.BILLING_DEV_MODE === "true";
  return NextResponse.json({ stripeEnabled, devMode });
}

