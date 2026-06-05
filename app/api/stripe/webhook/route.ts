import { NextRequest, NextResponse } from "next/server";
import { constructWebhookEvent } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/server";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = await constructWebhookEvent(body, signature);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createAdminClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const { vehicleId, type, tier, userId } = session.metadata ?? {};

      if (type === "ad_boost" && vehicleId && tier) {
        const durationDays = 30;
        const expiresAt = new Date(Date.now() + durationDays * 24 * 3600 * 1000);

        await supabase.from("vehicles").update({
          ad_tier: tier,
          featured_until: expiresAt.toISOString(),
          status: "active",
        }).eq("id", vehicleId);

        await supabase.from("ad_orders").insert({
          vehicle_id: vehicleId,
          seller_id: session.client_reference_id,
          tier,
          duration_days: durationDays,
          amount_paid: (session.amount_total ?? 0) / 100,
          stripe_session_id: session.id,
          payment_status: "succeeded",
          starts_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString(),
        });
      }

      if (type === "rental") {
        await supabase.from("bookings")
          .update({ payment_status: "succeeded", status: "confirmed", stripe_session_id: session.id })
          .eq("stripe_session_id", session.id);
      }

      if (type === "purchase" && vehicleId) {
        await supabase.from("vehicles").update({ status: "sold" }).eq("id", vehicleId);
        await supabase.from("transactions")
          .update({ payment_status: "succeeded", completed_at: new Date().toISOString() })
          .eq("stripe_payment_intent_id", session.payment_intent as string);
      }
      break;
    }

    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session;
      const { type } = session.metadata ?? {};
      if (type === "rental") {
        await supabase.from("bookings")
          .update({ payment_status: "failed", status: "cancelled" })
          .eq("stripe_session_id", session.id);
      }
      break;
    }

    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      await supabase.from("bookings")
        .update({ payment_status: "refunded", status: "cancelled" })
        .eq("stripe_payment_intent_id", charge.payment_intent as string);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
