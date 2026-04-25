import { NextResponse } from "next/server";
import { z } from "zod";

import { ACCESS_COOKIE_NAME, createAccessToken } from "@/lib/access-control";
import { hasAccessGrant } from "@/lib/access-store";

export const runtime = "nodejs";

const payloadSchema = z.object({
  email: z.string().email()
});

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid purchase email." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const purchased = await hasAccessGrant(email);

  if (!purchased) {
    return NextResponse.json(
      {
        error:
          "No paid subscription found for this email yet. Complete checkout first or wait for webhook sync."
      },
      { status: 403 }
    );
  }

  const token = createAccessToken(email);
  const response = NextResponse.json({ ok: true, email });

  response.cookies.set({
    name: ACCESS_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 90 * 24 * 60 * 60
  });

  return response;
}
