import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createCheckoutSession } from "@/lib/stripe/server";
import { differenceInDays, parseISO } from "date-fns";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const {
    vehicle_id,
    pickup_date,
    return_date,
    insurance_tier,
    delivery_requested,
    delivery_address,
    renter_notes,
    total_amount,
    daily_rate,
    total_days,
  } = body;

  // Check availability
  const { data: conflicts } = await supabase
    .from("bookings")
    .select("id")
    .eq("vehicle_id", vehicle_id)
    .in("status", ["confirmed", "active"])
    .lte("pickup_date", return_date)
    .gte("return_date", pickup_date);

  if (conflicts && conflicts.length > 0) {
    return NextResponse.json(
      { error: "Vehicle is not available for these dates" },
      { status: 409 }
    );
  }

  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("seller_id, title, make, model, year, min_rental_days, max_rental_days")
    .eq("id", vehicle_id)
    .single();

  if (!vehicle) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      vehicle_id,
      renter_id: user.id,
      seller_id: vehicle.seller_id,
      pickup_date,
      return_date,
      total_days,
      daily_rate,
      subtotal: daily_rate * total_days,
      insurance_fee: insurance_tier === "basic" ? 15 * total_days : insurance_tier === "standard" ? 29 * total_days : 49 * total_days,
      delivery_fee: delivery_requested ? 30000 : 0,
      platform_fee: (daily_rate * total_days) * 0.05,
      tax_amount: (daily_rate * total_days) * 0.08,
      total_amount,
      insurance_tier,
      delivery_requested: delivery_requested ?? false,
      delivery_address: delivery_address ?? null,
      renter_notes: renter_notes ?? null,
      status: "pending",
      payment_status: "pending",
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }

  const session = await createCheckoutSession({
    vehicleId: vehicle_id,
    vehicleTitle: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    amount: total_amount,
    mode: "payment",
    successUrl: `${req.nextUrl.origin}/dashboard/buyer?booking=success&id=${booking.id}`,
    cancelUrl: `${req.nextUrl.origin}/rent/${vehicle_id}`,
    metadata: { userId: user.id, bookingId: booking.id, type: "rental" },
  });

  await supabase.from("bookings")
    .update({ stripe_session_id: session.id })
    .eq("id", booking.id);

  return NextResponse.json({ bookingId: booking.id, checkoutUrl: session.url });
}

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("bookings")
    .select(`*, vehicle:vehicles(title, make, model, year, thumbnail_url, slug)`)
    .eq("renter_id", user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json(data ?? []);
}
