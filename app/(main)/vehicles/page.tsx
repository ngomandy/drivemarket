import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { VehicleFilters } from "@/components/vehicles/VehicleFilters";
import { VehicleGrid } from "@/components/vehicles/VehicleGrid";
import { SearchBar } from "@/components/vehicles/SearchBar";
import type { VehicleSearchFilters } from "@/types";

export const metadata: Metadata = {
  title: "Search Vehicles",
  description: "Browse thousands of cars for sale and rent. Filter by make, model, price, and more.",
};

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[]>>;
}

function parseFilters(params: Record<string, string | string[]>): VehicleSearchFilters {
  const get = (key: string) => {
    const v = params[key];
    return typeof v === "string" ? v : v?.[0];
  };
  const getArr = (key: string): string[] | undefined => {
    const v = params[key];
    if (!v) return undefined;
    const arr = Array.isArray(v) ? v : v.split(",");
    return arr.length > 0 ? arr : undefined;
  };

  return {
    query: get("q"),
    listing_type: (get("listing_type") as never) || "all",
    make: getArr("make"),
    model: getArr("model"),
    body_type: getArr("body_type") as never,
    fuel_type: getArr("fuel_type") as never,
    transmission: getArr("transmission") as never,
    condition: getArr("condition") as never,
    year_min: get("year_min") ? Number(get("year_min")) : undefined,
    year_max: get("year_max") ? Number(get("year_max")) : undefined,
    price_min: get("price_min") ? Number(get("price_min")) : undefined,
    price_max: get("price_max") ? Number(get("price_max")) : undefined,
    mileage_max: get("mileage_max") ? Number(get("mileage_max")) : undefined,
    state: get("state"),
    zip_code: get("zip_code"),
    sort: (get("sort") as never) || "newest",
    page: get("page") ? Number(get("page")) : 1,
    per_page: 24,
  };
}

async function searchVehicles(filters: VehicleSearchFilters) {
  const supabase = await createClient();

  let query = supabase
    .from("vehicles")
    .select(
      `*, seller:profiles(full_name, avatar_url, is_verified, business_name),
       images:vehicle_images(url, is_primary, sort_order)`,
      { count: "exact" }
    )
    .eq("status", "active");

  // Text search
  if (filters.query) {
    query = query.textSearch("search_vector", filters.query);
  }

  // Listing type
  if (filters.listing_type && filters.listing_type !== "all") {
    const typeFilter =
      filters.listing_type === "sale"
        ? ["sale", "both"]
        : ["rent", "both"];
    query = query.in("listing_type", typeFilter);
  }

  // Makes
  if (filters.make?.length) {
    query = query.in("make", filters.make);
  }

  // Models
  if (filters.model?.length) {
    query = query.in("model", filters.model);
  }

  // Body types
  if (filters.body_type?.length) {
    query = query.in("body_type", filters.body_type);
  }

  // Fuel types
  if (filters.fuel_type?.length) {
    query = query.in("fuel_type", filters.fuel_type);
  }

  // Transmission
  if (filters.transmission?.length) {
    query = query.in("transmission", filters.transmission);
  }

  // Condition
  if (filters.condition?.length) {
    query = query.in("condition", filters.condition);
  }

  // Year range
  if (filters.year_min) query = query.gte("year", filters.year_min);
  if (filters.year_max) query = query.lte("year", filters.year_max);

  // Price range
  if (filters.price_min) query = query.gte("sale_price", filters.price_min);
  if (filters.price_max) query = query.lte("sale_price", filters.price_max);

  // Mileage
  if (filters.mileage_max) query = query.lte("mileage", filters.mileage_max);

  // Location
  if (filters.state) query = query.eq("state", filters.state);

  // Sorting
  switch (filters.sort) {
    case "price_asc":
      query = query.order("sale_price", { ascending: true, nullsFirst: false });
      break;
    case "price_desc":
      query = query.order("sale_price", { ascending: false, nullsFirst: false });
      break;
    case "year_desc":
      query = query.order("year", { ascending: false });
      break;
    case "mileage_asc":
      query = query.order("mileage", { ascending: true, nullsFirst: false });
      break;
    case "featured":
      query = query.order("ad_tier", { ascending: false });
      break;
    default:
      query = query.order("listed_at", { ascending: false, nullsFirst: false });
  }

  // Pagination
  const page = filters.page ?? 1;
  const perPage = filters.per_page ?? 24;
  const from = (page - 1) * perPage;
  query = query.range(from, from + perPage - 1);

  const { data, count, error } = await query;
  return { data: data ?? [], total: count ?? 0 };
}

export default async function VehiclesPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const { data: vehicles, total } = await searchVehicles(filters);

  return (
    <div className="container-page py-6">
      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar initialFilters={filters} />
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <div className="hidden lg:block w-64 shrink-0">
          <VehicleFilters />
        </div>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <VehicleGrid
            vehicles={vehicles}
            total={total}
            filters={filters}
          />
        </div>
      </div>
    </div>
  );
}
