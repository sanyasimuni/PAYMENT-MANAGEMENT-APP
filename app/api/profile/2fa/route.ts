export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { enable } = await request.json();

  // Use raw SQL to avoid stale Prisma client type validation for new twoFaEnabled column
  await prisma.$executeRawUnsafe(
    `UPDATE User SET twoFaEnabled = ? WHERE id = ?`,
    enable ? 1 : 0,
    user.id,
  );

  return NextResponse.json({
    success: true,
    twoFaEnabled: Boolean(enable),
    ...(enable ? { totpUri: `otpauth://totp/PayApp:${user.email}?secret=MOCKBASE32SECRET&issuer=PayApp` } : {}),
  });
}
