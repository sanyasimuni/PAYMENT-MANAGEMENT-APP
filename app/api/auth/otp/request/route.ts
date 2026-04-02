export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { randomToken, requireAppSecret, sha256Hex } from "@/lib/crypto";
import { sendOtpEmail } from "@/lib/mailer";
import { sendSms } from "@/lib/twilio";
import { emailSchema, phoneSchema } from "@/lib/validation";

const bodySchema = z
  .object({
    identifier: z.string().trim().min(3).max(254).optional(),
    email: z.string().trim().optional(),
    purpose: z.enum(["login", "signup"]).optional()
  })
  .refine((value) => Boolean(value.identifier || value.email), { message: "Invalid input." });

function hashOtp(identifier: string, otp: string) {
  const secret = requireAppSecret();
  return sha256Hex(`${identifier}:${otp}:${secret}`);
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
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
  if (!parsed.success) return NextResponse.json({ error: "Invalid input." }, { status: 400 });

  const raw = String(parsed.data.identifier ?? parsed.data.email ?? "");
  const identifier = parseIdentifier(raw);
  if (!identifier) return NextResponse.json({ error: "Invalid email/phone." }, { status: 400 });

  const purpose = parsed.data.purpose ?? "login";

  const existingUser =
    identifier.kind === "email"
      ? await prisma.user.findUnique({ where: { email: identifier.value } })
      : await prisma.user.findUnique({ where: { phone: identifier.value } });

  if (purpose === "login" && !existingUser) return NextResponse.json({ ok: true });
  if (purpose === "signup" && existingUser) {
    return NextResponse.json({ error: "Account already exists for this email/phone." }, { status: 409 });
  }

  const existing = await prisma.otpChallenge.findFirst({
    where: { email: identifier.value, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" }
  });

  const now = Date.now();
  if (existing && now - existing.createdAt.getTime() < 30_000) {
    return NextResponse.json({ ok: true });
  }

  const otp = generateOtp();
  const expiresMinutes = 10;
  const expiresAt = new Date(Date.now() + expiresMinutes * 60_000);

  await prisma.otpChallenge.create({
    data: {
      email: identifier.value,
      codeHash: hashOtp(identifier.value, otp),
      expiresAt
    }
  });

  const debug = process.env.AUTH_DEBUG === "true";

  let sent = false;
  if (identifier.kind === "phone") {
    const result = await sendSms({
      to: identifier.value,
      body: `Your FinTrack verification code is ${otp}. It expires in ${expiresMinutes} minutes.`
    });
    sent = result.sent;
    if (!sent && !debug) return NextResponse.json({ error: "Could not send OTP." }, { status: 503 });
  } else {
    try {
      const result = await sendOtpEmail({ to: identifier.value, otp, expiresMinutes });
      sent = result.sent;
    } catch {
      sent = false;
    }
    if (!sent && !debug) return NextResponse.json({ error: "Could not send OTP." }, { status: 503 });
  }

  return NextResponse.json({
    ok: true,
    sent,
    ...(debug ? { debugOtp: otp, debugExpiresAt: expiresAt.toISOString(), debugId: randomToken(8) } : null)
  });
}
