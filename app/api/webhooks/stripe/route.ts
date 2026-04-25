import Stripe from "stripe";
import { NextResponse } from "next/server";

import { grantAccess } from "@/lib/access-store";
import { constructWebhookEvent } from "@/lib/stripe-client";

export const runtime = "nodejs";

function extractEmailFromEvent(event: Stripe.Event): string | null {
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    return session.customer_details?.email ?? session.customer_email ?? null;
  }

  if (event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    return session.customer_details?.email ?? session.customer_email ?? null;
  }

  if (event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice;
    return invoice.customer_email ?? null;
  }

  return null;
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature header." }, { status: 400 });
  }

  const payload = await request.text();
  let event: Stripe.Event;

  try {
    event = constructWebhookEvent(payload, signature);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Invalid webhook event payload signature."
      },
      { status: 400 }
    );
  }

  const email = extractEmailFromEvent(event);
  if (email) {
    await grantAccess(email, "stripe-webhook", event.id);
  }

  return NextResponse.json({ received: true });
}
