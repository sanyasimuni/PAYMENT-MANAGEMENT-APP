import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { verifySignedValue } from "@/lib/crypto";

const OAUTH_COOKIE = "unitrapay_linkedin_oauth";

type CookiePayload = { state: string; returnTo?: string };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const jar = await cookies();
  const signed = jar.get(OAUTH_COOKIE)?.value;
  jar.set(OAUTH_COOKIE, "", { path: "/", expires: new Date(0) });

  if (error || !code || !state || !signed) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_failed");
    return NextResponse.redirect(back);
  }

  const payloadB64 = verifySignedValue(signed);
  if (!payloadB64) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_failed");
    return NextResponse.redirect(back);
  }

  const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as CookiePayload;
  if (payload.state !== state) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_failed");
    return NextResponse.redirect(back);
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  
  if (!clientId || !clientSecret) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_not_configured");
    return NextResponse.redirect(back);
  }

  const redirectUri = `${url.origin}/auth/linkedin/callback`;
  const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret
    })
  });

  if (!tokenRes.ok) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_failed");
    return NextResponse.redirect(back);
  }

  const tokenJson: any = await tokenRes.json();
  const idToken = tokenJson.id_token as string | undefined;
  
  if (!idToken) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_failed");
    return NextResponse.redirect(back);
  }

  // LinkedIn OIDC userinfo endpoint
  const userInfoRes = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { authorization: `Bearer ${tokenJson.access_token}` }
  });

  if (!userInfoRes.ok) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_failed");
    return NextResponse.redirect(back);
  }

  const profile: any = await userInfoRes.json();
  const providerAccountId = String(profile.sub ?? "");
  const email = String(profile.email ?? "").toLowerCase();
  const name = String(profile.name ?? (profile.given_name ? `${profile.given_name} ${profile.family_name}` : "User"));
  const avatarUrl = String(profile.picture ?? "");

  if (!providerAccountId || !email) {
    const back = new URL(url.origin);
    back.pathname = "/login";
    back.searchParams.set("error", "linkedin_failed");
    return NextResponse.redirect(back);
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: { name, avatarUrl, emailVerifiedAt: new Date() },
    create: { email, name, avatarUrl, emailVerifiedAt: new Date() }
  });

  await prisma.oAuthAccount.upsert({
    where: { provider_providerAccountId: { provider: "linkedin", providerAccountId } },
    update: { userId: user.id },
    create: { provider: "linkedin", providerAccountId, userId: user.id }
  });

  await createSession(user.id);
  const returnTo = payload.returnTo && payload.returnTo.startsWith("/") ? payload.returnTo : "/dashboard";
  const dest = new URL(url.origin);
  dest.pathname = returnTo;
  return NextResponse.redirect(dest);
}
