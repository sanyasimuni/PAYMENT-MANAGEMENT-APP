export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { emailSchema, passwordLoginSchema } from "@/lib/validation";
import { z } from "zod";

const bodySchema = z.object({
  email: emailSchema,
  password: passwordLoginSchema
});

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email/password." }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash) {
    return NextResponse.json({ error: "Invalid email/password." }, { status: 401 });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return NextResponse.json({ error: "Invalid email/password." }, { status: 401 });

  await createSession(user.id);
  return NextResponse.json({ ok: true });
}
