export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { emailSchema, phoneSchema } from "@/lib/validation";
import { z } from "zod";
import { requireAppSecret, sha256Hex } from "@/lib/crypto";

const bodySchema = z.object({
  identifier: z.string().trim().min(3).max(254).optional(),
  email: z.string().trim().optional(),
  otp: z.string().trim().regex(/^\d{4,8}$/)
});

function hashOtp(identifier: string, otp: string) {
  const secret = requireAppSecret();
  return sha256Hex(`${identifier}:${otp}:${secret}`);
}

function parseIdentifier(raw: string) {
  const trimmed = raw.trim();
  const email = emailSchema.safeParse(trimmed.toLowerCase());
  if (email.success) return { kind: "email" as const, value: email.data };

  const phone = phoneSchema.safeParse(trimmed);
  if (phone.success) return { kind: "phone" as const, value: phone.data };

  return null;
}

export async function POST(request: Request) {
  let json;
  try {
    json = await request.json();
  } catch {
    json = null;
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid OTP." }, { status: 400 });

  const raw = String(parsed.data.identifier ?? parsed.data.email ?? "");
  const identifier = parseIdentifier(raw);
  if (!identifier) return NextResponse.json({ error: "Invalid OTP." }, { status: 400 });

  const { otp } = parsed.data;
  const challenge = await prisma.otpChallenge.findFirst({
    where: { email: identifier.value, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" }
  });

  if (!challenge) return NextResponse.json({ error: "OTP expired. Request a new one." }, { status: 401 });
  if (challenge.attempts >= 5) {
    await prisma.otpChallenge.update({ where: { id: challenge.id }, data: { usedAt: new Date() } });
    return NextResponse.json({ error: "Too many attempts. Request a new OTP." }, { status: 429 });
  }

  const matches = challenge.codeHash === hashOtp(identifier.value, otp);
  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { attempts: { increment: 1 }, ...(matches ? { usedAt: new Date() } : null) }
  });
  if (!matches) return NextResponse.json({ error: "Invalid OTP." }, { status: 401 });

  const user =
    identifier.kind === "email"
      ? await prisma.user.findUnique({ where: { email: identifier.value } })
      : await prisma.user.findUnique({ where: { phone: identifier.value } });
  if (!user) {
    return NextResponse.json({ error: "No account for this email/phone. Please sign up." }, { status: 404 });
  }

  if (identifier.kind === "email" && !user.emailVerifiedAt) {
    await prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } });
  }

  await createSession(user.id);
  return NextResponse.json({ ok: true });
}
