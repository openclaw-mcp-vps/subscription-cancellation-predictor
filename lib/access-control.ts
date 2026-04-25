import crypto from "node:crypto";

import { z } from "zod";

const payloadSchema = z.object({
  email: z.string().email(),
  exp: z.number().int().positive()
});

const ACCESS_COOKIE_NAME = "scp_access";

function getSigningSecret(): string {
  return (
    process.env.ACCESS_COOKIE_SECRET ??
    process.env.NEXTAUTH_SECRET ??
    "local-development-secret-change-this"
  );
}

function sign(value: string): string {
  return crypto.createHmac("sha256", getSigningSecret()).update(value).digest("base64url");
}

export function createAccessToken(email: string, ttlDays = 90): string {
  const payload = {
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + ttlDays * 24 * 60 * 60
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifyAccessToken(token: string | undefined | null): { valid: boolean; email?: string } {
  if (!token) {
    return { valid: false };
  }

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) {
    return { valid: false };
  }

  const expectedSignature = sign(encodedPayload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (signatureBuffer.length !== expectedBuffer.length) {
    return { valid: false };
  }
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return { valid: false };
  }

  try {
    const decoded = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed = payloadSchema.parse(JSON.parse(decoded));

    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false };
    }

    return {
      valid: true,
      email: parsed.email
    };
  } catch {
    return { valid: false };
  }
}

export { ACCESS_COOKIE_NAME };
