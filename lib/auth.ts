import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { randomToken, sha256Hex } from "@/lib/crypto";

const SESSION_COOKIE = "utm_session";
const SESSION_DAYS = 30;

function sessionExpiresAt() {
  const now = new Date();
  now.setDate(now.getDate() + SESSION_DAYS);
  return now;
}

export async function createSession(userId: string) {
  const token = randomToken(32);
  const tokenHash = sha256Hex(token);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt: sessionExpiresAt()
    }
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: sessionExpiresAt()
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const tokenHash = sha256Hex(token);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });
}

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = sha256Hex(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: { user: true }
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } });
    return null;
  }

  return session.user;
}

