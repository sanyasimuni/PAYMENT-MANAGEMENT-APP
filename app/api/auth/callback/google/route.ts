export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { verifySignedValue } from "@/lib/crypto";

const OAUTH_COOKIE = "unitrapay_google_oauth";

import { appendFileSync } from "fs";
import { join } from "path";

const LOG_FILE = "C:\\google_auth.log";

type CookiePayload = { state: string; codeVerifier: string; returnTo?: string };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const jar = await cookies();
  const signed = (await jar).get(OAUTH_COOKIE)?.value;
  (await jar).delete(OAUTH_COOKIE);

  if (!code || !state || !signed) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_failed");
    return NextResponse.redirect(back);
  }

  const payloadB64 = verifySignedValue(signed);
  if (!payloadB64) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_failed");
    return NextResponse.redirect(back);
  }

  const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as CookiePayload;
  if (payload.state !== state) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_failed");
    return NextResponse.redirect(back);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_not_configured");
    return NextResponse.redirect(back);
  }

  const redirectUri = `${url.origin}/api/auth/callback/google`;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      code_verifier: payload.codeVerifier,
      redirect_uri: redirectUri,
      grant_type: "authorization_code"
    })
  });

  if (!tokenRes.ok) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_failed");
    return NextResponse.redirect(back);
  }

  const tokenJson: any = await tokenRes.json();
  const accessToken = tokenJson.access_token as string | undefined;
  if (!accessToken) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_failed");
    return NextResponse.redirect(back);
  }

  const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { authorization: `Bearer ${accessToken}` }
  });

  if (!userInfoRes.ok) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_failed");
    return NextResponse.redirect(back);
  }

  const profile: any = await userInfoRes.json();
  const providerAccountId = String(profile.sub ?? "");
  const email = String(profile.email ?? "").toLowerCase();
  const name = String(profile.name ?? "User");
  const avatarUrl = String(profile.picture ?? "");

  if (!providerAccountId || !email) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "google_failed");
    return NextResponse.redirect(back);
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: { name, avatarUrl, emailVerifiedAt: new Date() },
    create: { email, name, avatarUrl, emailVerifiedAt: new Date() }
  });

  await prisma.oAuthAccount.upsert({
    where: { provider_providerAccountId: { provider: "google", providerAccountId } },
    update: { userId: user.id },
    create: { provider: "google", providerAccountId, userId: user.id }
  });

  await createSession(user.id);
  const returnTo = payload.returnTo && payload.returnTo.startsWith("/") ? payload.returnTo : "/dashboard";
  const dest = new URL(url.origin);
  dest.pathname = returnTo;
  return NextResponse.redirect(dest);
}
