export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ageSchema, nameSchema, phoneSchema } from "@/lib/validation";

const updateSchema = z.object({
  name: nameSchema.optional(),
  phone: z
    .union([z.literal(""), z.null(), phoneSchema])
    .optional()
    .transform((value) => (value === "" ? null : value)),
  age: z
    .union([z.literal(""), z.null(), ageSchema])
    .optional()
    .transform((value) => (value === "" || value === null ? null : value))
});

export async function PATCH(request: Request) {
  const current = await getCurrentUser();
  if (!current) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const data: { name?: string; phone?: string | null; age?: number | null } = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.phone !== undefined) data.phone = parsed.data.phone;
  if (parsed.data.age !== undefined) data.age = parsed.data.age;

  try {
    const updated = await prisma.user.update({
      where: { id: current.id },
      data,
      select: { name: true, email: true, phone: true, age: true }
    });

    return NextResponse.json({ user: updated });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "Phone number is already in use." }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}

