import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = req.nextUrl;

  let query = supabase
    .from("vehicles")
    .select(
      `*, seller:profiles(full_name, avatar_url, is_verified),
       images:vehicle_images(url, is_primary, sort_order)`,
      { count: "exact" }
    )
    .eq("status", "active");

  const listingType = searchParams.get("listing_type");
  if (listingType && listingType !== "all") {
    query = query.in("listing_type", listingType === "sale" ? ["sale", "both"] : ["rent", "both"]);
  }

  const make = searchParams.getAll("make");
  if (make.length) query = query.in("make", make);

  const priceMin = searchParams.get("price_min");
  const priceMax = searchParams.get("price_max");
  if (priceMin) query = query.gte("sale_price", Number(priceMin));
  if (priceMax) query = query.lte("sale_price", Number(priceMax));

  const yearMin = searchParams.get("year_min");
  const yearMax = searchParams.get("year_max");
  if (yearMin) query = query.gte("year", Number(yearMin));
  if (yearMax) query = query.lte("year", Number(yearMax));

  const sort = searchParams.get("sort") ?? "newest";
  if (sort === "price_asc") query = query.order("sale_price", { ascending: true, nullsFirst: false });
  else if (sort === "price_desc") query = query.order("sale_price", { ascending: false, nullsFirst: false });
  else query = query.order("listed_at", { ascending: false, nullsFirst: false });

  const page = Number(searchParams.get("page") ?? "1");
  const perPage = Number(searchParams.get("per_page") ?? "24");
  query = query.range((page - 1) * perPage, page * perPage - 1);

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ data: data ?? [], total: count ?? 0, page, per_page: perPage });
}
