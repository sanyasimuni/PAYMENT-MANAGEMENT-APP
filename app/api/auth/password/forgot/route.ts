export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { emailSchema, phoneSchema } from "@/lib/validation";
import { z } from "zod";
import { randomToken, requireAppSecret, sha256Hex } from "@/lib/crypto";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { sendSms } from "@/lib/twilio";

const bodySchema = z.object({
  identifier: z.string().trim().min(3).max(254).optional(),
  email: z.string().trim().optional()
});

function hashResetToken(token: string) {
  const secret = requireAppSecret();
  return sha256Hex(`${token}:${secret}`);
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
  if (!parsed.success) return NextResponse.json({ ok: true });

  const raw = String(parsed.data.identifier ?? parsed.data.email ?? "");
  const identifier = parseIdentifier(raw);
  if (!identifier) return NextResponse.json({ ok: true });

  const user =
    identifier.kind === "email"
      ? await prisma.user.findUnique({ where: { email: identifier.value } })
      : await prisma.user.findUnique({ where: { phone: identifier.value } });

  let debugResetUrl: string | undefined;
  if (user) {
    const token = randomToken(32);
    const expiresAt = new Date(Date.now() + 60 * 60_000);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashResetToken(token),
        expiresAt
      }
    });

    const url = new URL(request.url);
    url.pathname = `/reset-password/${token}`;
    url.search = "";
    debugResetUrl = url.toString();

    try {
      if (identifier.kind === "phone") {
        await sendSms({
          to: identifier.value,
          body: `Reset your FinTrack password: ${debugResetUrl}`
        });
      } else {
        await sendPasswordResetEmail({ to: identifier.value, resetUrl: debugResetUrl });
      }
    } catch {
      // Ignore email send failures; the UI should still show a generic success message.
    }
  }

  const debug = process.env.AUTH_DEBUG === "true";
  return NextResponse.json({
    ok: true,
    ...(debug && debugResetUrl ? { debugResetUrl } : null)
  });
}
