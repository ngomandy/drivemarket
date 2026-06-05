import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdCheckoutSession, createCheckoutSession } from "@/lib/stripe/server";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { vehicleId, vehicleTitle, amount, type, tier } = body;
    const origin = req.nextUrl.origin;

    let session;

    if (type === "ad_boost") {
      session = await createAdCheckoutSession({
        tier,
        priceAmount: amount,
        vehicleId,
        vehicleTitle,
        successUrl: `${origin}/dashboard/seller?boost=success&vehicle=${vehicleId}`,
        cancelUrl: `${origin}/sell/new?step=4`,
      });
    } else if (type === "rental") {
      session = await createCheckoutSession({
        vehicleId,
        vehicleTitle,
        amount,
        mode: "payment",
        successUrl: `${origin}/dashboard/buyer?booking=success`,
        cancelUrl: `${origin}/rent/${vehicleId}`,
        metadata: { userId: user.id, type: "rental" },
      });
    } else {
      // Purchase
      session = await createCheckoutSession({
        vehicleId,
        vehicleTitle,
        amount,
        mode: "payment",
        successUrl: `${origin}/dashboard/buyer?purchase=success`,
        cancelUrl: `${origin}/vehicles/${vehicleId}`,
        metadata: { userId: user.id, type: "purchase" },
      });
    }

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
