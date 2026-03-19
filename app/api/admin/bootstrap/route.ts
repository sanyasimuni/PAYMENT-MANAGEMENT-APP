import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { emailSchema } from "@/lib/validation";
import { z } from "zod";

const bodySchema = z.object({
  email: emailSchema,
  secret: z.string().min(1)
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input." }, { status: 400 });

  const expected = process.env.ADMIN_BOOTSTRAP_SECRET;
  if (!expected || parsed.data.secret !== expected) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  await prisma.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
  return NextResponse.json({ ok: true });
}

