export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { randomToken, signValue } from "@/lib/crypto";

const OAUTH_COOKIE = "unitrapay_google_oauth";

function base64UrlSha256(input: string) {
  return crypto.createHash("sha256").update(input).digest("base64url");
}

import { join } from "path";

export async function GET(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    const url = new URL(request.url);
    url.pathname = "/login";
    url.searchParams.set("error", "google_not_configured");
    return NextResponse.redirect(url);
  }

  const state = randomToken(16);
  const codeVerifier = randomToken(32);
  const codeChallenge = base64UrlSha256(codeVerifier);

  const url = new URL(request.url);
  const redirectUri = `${url.origin}/api/auth/callback/google`;
  const returnTo = url.searchParams.get("returnTo") ?? "/dashboard";

  const payload = Buffer.from(JSON.stringify({ state, codeVerifier, returnTo }), "utf8").toString("base64url");
  const jar = await cookies();
  jar.set(OAUTH_COOKIE, signValue(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(Date.now() + 10 * 60_000)
  });

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid profile email");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "consent");

  return NextResponse.redirect(authUrl);
}
