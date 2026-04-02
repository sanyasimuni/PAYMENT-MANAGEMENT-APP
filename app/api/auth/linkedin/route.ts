export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomToken, signValue } from "@/lib/crypto";

const OAUTH_COOKIE = "unitrapay_linkedin_oauth";

export async function GET(request: Request) {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
  
  if (!clientId || !clientSecret) {
    const url = new URL(request.url);
    url.pathname = "/login";
    url.searchParams.set("error", "linkedin_not_configured");
    return NextResponse.redirect(url);
  }

  const state = randomToken(16);
  const url = new URL(request.url);
  // Using the requested redirect path: /auth/linkedin/callback
  const redirectUri = `${url.origin}/auth/linkedin/callback`;
  const returnTo = url.searchParams.get("returnTo") ?? "/dashboard";

  const payload = Buffer.from(JSON.stringify({ state, returnTo }), "utf8").toString("base64url");
  const jar = await cookies();
  jar.set(OAUTH_COOKIE, signValue(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(Date.now() + 10 * 60_000)
  });

  const authUrl = new URL("https://www.linkedin.com/oauth/v2/authorization");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("scope", "openid profile email");

  return NextResponse.redirect(authUrl);
}
