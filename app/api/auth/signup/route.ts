export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { ageSchema, emailSchema, nameSchema, passwordSetSchema, phoneSchema } from "@/lib/validation";
import { z } from "zod";
import { verifySignedValue } from "@/lib/crypto";

const bodySchema = z.object({
  name: nameSchema,
  email: emailSchema,
  age: ageSchema,
  phone: phoneSchema,
  password: passwordSetSchema,
  confirmPassword: passwordSetSchema.optional(),
  otpProof: z.string().trim().min(10).optional()
}).superRefine((value, ctx) => {
  if (value.confirmPassword && value.confirmPassword !== value.password) {
    ctx.addIssue({ code: "custom", message: "Passwords do not match.", path: ["confirmPassword"] });
  }
});

function mustRequireSignupOtp() {
  return process.env.AUTH_REQUIRE_SIGNUP_OTP === "true";
}

function verifySignupProof(params: { proof: string; phone: string }) {
  const value = verifySignedValue(params.proof);
  if (!value) return { ok: false as const, error: "Invalid OTP proof." };

  let payload: any = null;
  try {
    payload = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
  } catch {
    return { ok: false as const, error: "Invalid OTP proof." };
  }

  if (!payload || payload.purpose !== "signup") return { ok: false as const, error: "Invalid OTP proof." };
  if (typeof payload.exp !== "number" || payload.exp < Date.now()) return { ok: false as const, error: "OTP proof expired." };
  if (payload.kind !== "phone") return { ok: false as const, error: "Verify phone OTP to continue." };
  if (payload.identifier !== params.phone) return { ok: false as const, error: "Verify phone OTP to continue." };

  return { ok: true as const };
}

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const { name, email, phone, age, password, otpProof } = parsed.data;

  if (mustRequireSignupOtp()) {
    if (!otpProof) return NextResponse.json({ error: "Verify phone OTP to continue." }, { status: 400 });
    const verified = verifySignupProof({ proof: otpProof, phone });
    if (!verified.ok) return NextResponse.json({ error: verified.error }, { status: 400 });
  }
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: { name, email, phone, age, passwordHash }
    });
    await createSession(user.id);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error: any) {
    const message = typeof error?.message === "string" ? error.message : "";
    if (message.includes("Unique constraint failed")) {
      return NextResponse.json({ error: "Account already exists for this email/phone." }, { status: 409 });
    }
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
