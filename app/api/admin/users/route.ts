export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      include: {
        sessions: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const totalUsers = users.length;
    const activeSubscriptions = users.filter((u) => u.plan !== "FREE").length;

    return NextResponse.json({
      users,
      totalUsers,
      activeSubscriptions,
      lastSync: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to fetch admin users:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
