export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { emailSchema, phoneSchema } from "@/lib/validation";
import { requireAppSecret, sha256Hex, signValue } from "@/lib/crypto";

const bodySchema = z.object({
  identifier: z.string().trim().min(3).max(254),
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
  let body;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid OTP." }, { status: 400 });

  const identifier = parseIdentifier(parsed.data.identifier);
  if (!identifier) return NextResponse.json({ error: "Invalid OTP." }, { status: 400 });

  const challenge = await prisma.otpChallenge.findFirst({
    where: { email: identifier.value, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" }
  });

  if (!challenge) return NextResponse.json({ error: "OTP expired. Request a new one." }, { status: 401 });
  if (challenge.attempts >= 5) {
    await prisma.otpChallenge.update({ where: { id: challenge.id }, data: { usedAt: new Date() } });
    return NextResponse.json({ error: "Too many attempts. Request a new OTP." }, { status: 429 });
  }

  const matches = challenge.codeHash === hashOtp(identifier.value, parsed.data.otp);
  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { attempts: { increment: 1 }, ...(matches ? { usedAt: new Date() } : null) }
  });
  if (!matches) return NextResponse.json({ error: "Invalid OTP." }, { status: 401 });

  const expiresAt = Date.now() + 10 * 60_000;
  const payload = Buffer.from(
    JSON.stringify({ purpose: "signup", kind: identifier.kind, identifier: identifier.value, exp: expiresAt }),
    "utf8"
  ).toString("base64url");

  return NextResponse.json({ ok: true, proof: signValue(payload) });
}

