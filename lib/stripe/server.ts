import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
  typescript: true,
});

export const PLATFORM_FEE_PERCENT = 0.05; // 5% platform fee on rentals/purchases

export async function createCheckoutSession({
  vehicleId,
  vehicleTitle,
  amount,
  currency = "usd",
  mode,
  successUrl,
  cancelUrl,
  metadata,
}: {
  vehicleId: string;
  vehicleTitle: string;
  amount: number;
  currency?: string;
  mode: "payment" | "subscription";
  successUrl: string;
  cancelUrl: string;
  metadata?: Record<string, string>;
}) {
  return stripe.checkout.sessions.create({
    mode,
    line_items: [
      {
        price_data: {
          currency,
          product_data: { name: vehicleTitle },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { vehicleId, ...metadata },
    payment_intent_data: { metadata: { vehicleId, ...metadata } },
  });
}

export async function createAdCheckoutSession({
  tier,
  priceAmount,
  vehicleId,
  vehicleTitle,
  successUrl,
  cancelUrl,
}: {
  tier: string;
  priceAmount: number;
  vehicleId: string;
  vehicleTitle: string;
  successUrl: string;
  cancelUrl: string;
}) {
  return stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${tier.charAt(0).toUpperCase() + tier.slice(1)} Listing Boost`,
            description: `30-day ${tier} advertising for: ${vehicleTitle}`,
          },
          unit_amount: priceAmount * 100,
        },
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { vehicleId, tier, type: "ad_boost" },
  });
}

export async function constructWebhookEvent(
  body: string,
  signature: string
): Promise<Stripe.Event> {
  return stripe.webhooks.constructEvent(
    body,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );
}
