import crypto from "crypto";

export function sha256Hex(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function requireAppSecret() {
  const secret = process.env.APP_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("Missing APP_SECRET (set a long random string).");
  }
  return secret;
}

export function signValue(value: string) {
  const secret = requireAppSecret();
  const sig = crypto.createHmac("sha256", secret).update(value).digest("base64url");
  return `${value}.${sig}`;
}

export function verifySignedValue(signedValue: string) {
  const secret = requireAppSecret();
  const lastDot = signedValue.lastIndexOf(".");
  if (lastDot <= 0) return null;
  const value = signedValue.slice(0, lastDot);
  const sig = signedValue.slice(lastDot + 1);
  const expected = crypto.createHmac("sha256", secret).update(value).digest("base64url");
  const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  return ok ? value : null;
}

