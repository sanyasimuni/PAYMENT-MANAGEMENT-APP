export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST() {
  if (process.env.BILLING_DEV_MODE !== "true") {
    return NextResponse.json({ error: "Dev upgrade disabled." }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  await prisma.user.update({
    where: { id: user.id },
    data: { plan: "PREMIUM", stripeSubscriptionStatus: "dev" }
  });

  return NextResponse.json({ ok: true });
}

