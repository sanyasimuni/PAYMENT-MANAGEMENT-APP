export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { emailSchema } from "@/lib/validation";
import { z } from "zod";

const bodySchema = z.object({
  email: emailSchema,
  password: z.string().min(8),
  secret: z.string().min(1)
});

export async function POST(request: Request) {
  let json;
  try {
    json = await request.json();
  } catch {
    json = null;
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input. Password must be at least 8 characters." }, { status: 400 });
  }

  const { email, password, secret } = parsed.data;

  const expected = process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!expected || secret !== expected) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "ADMIN"
    },
    create: {
      email,
      name: "Admin User",
      passwordHash,
      role: "ADMIN",
      plan: "PREMIUM"
    }
  });

  return NextResponse.json({ ok: true, email: user.email, role: user.role });
}

