export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { passwordSetSchema } from "@/lib/validation";
import { z } from "zod";
import { destroySession } from "@/lib/auth";
import { requireAppSecret, sha256Hex } from "@/lib/crypto";

const bodySchema = z.object({
  token: z.string().trim().min(10),
  password: passwordSetSchema
});

function hashResetToken(token: string) {
  const secret = requireAppSecret();
  return sha256Hex(`${token}:${secret}`);
}

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const { token, password } = parsed.data;
  const tokenHash = hashResetToken(token);

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true }
  });

  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "Reset link expired. Please request again." }, { status: 410 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash }
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() }
    }),
    prisma.session.deleteMany({ where: { userId: record.userId } })
  ]);

  await destroySession();
  return NextResponse.json({ ok: true });
}
