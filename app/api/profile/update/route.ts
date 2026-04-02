export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, phone, age } = await request.json();

  if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  try {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: name.trim(),
        phone: phone?.trim() || null,
        age: age ? Number(age) : null,
      },
      select: { id: true, name: true, email: true, phone: true, age: true, avatarUrl: true, twoFaEnabled: true },
    });
    return NextResponse.json({ success: true, user: updated });
  } catch (error: any) {
    if (error.code === "P2002") return NextResponse.json({ error: "Phone number already in use." }, { status: 409 });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
