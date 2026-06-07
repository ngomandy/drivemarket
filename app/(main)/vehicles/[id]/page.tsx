import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VehicleGallery } from "@/components/vehicles/VehicleGallery";
import { VehicleDetailTabs } from "@/components/vehicles/VehicleDetailTabs";
import { VehicleSidebar } from "@/components/vehicles/VehicleSidebar";
import { VehicleBreadcrumb } from "@/components/vehicles/VehicleBreadcrumb";
import { formatPrice, getVehicleTitle } from "@/lib/utils/formatters";

interface VehiclePageProps {
  params: Promise<{ id: string }>;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getVehicle(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vehicles")
    .select(
      `*,
       seller:profiles(id, full_name, avatar_url, is_verified, business_name, phone, created_at, listing_count),
       images:vehicle_images(id, url, alt_text, is_primary, sort_order),
       features:vehicle_features(id, category, name),
       reviews(id, rating, title, body, is_verified, created_at, reviewer:profiles!reviewer_id(full_name, avatar_url))`
    )
    .eq(UUID_RE.test(id) ? "id" : "slug", id)
    .eq("status", "active")
    .single();

  return data;
}

async function incrementViews(id: string) {
  const supabase = await createClient();
  await supabase.rpc("increment_vehicle_views", { vid: id });
}

export async function generateMetadata({ params }: VehiclePageProps): Promise<Metadata> {
  const { id } = await params;
  const vehicle = await getVehicle(id);
  if (!vehicle) return { title: "Vehicle Not Found" };

  const title = getVehicleTitle(vehicle);
  const price = vehicle.sale_price
    ? `${formatPrice(vehicle.sale_price)}`
    : vehicle.rent_daily
    ? `${formatPrice(vehicle.rent_daily)}/day`
    : "";

  return {
    title: `${title} ${price ? `— ${price}` : ""}`,
    description: vehicle.description?.slice(0, 160) || `${title} for ${vehicle.listing_type} in ${vehicle.city}, ${vehicle.state}.`,
    openGraph: {
      images: vehicle.thumbnail_url ? [vehicle.thumbnail_url] : [],
    },
  };
}

export default async function VehiclePage({ params }: VehiclePageProps) {
  const { id } = await params;
  const vehicle = await getVehicle(id);

  if (!vehicle) notFound();

  // Fire-and-forget view increment
  incrementViews(vehicle.id);

  const images = vehicle.images?.sort(
    (a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order
  ) ?? [];

  const avgRating =
    vehicle.reviews?.length > 0
      ? vehicle.reviews.reduce(
          (acc: number, r: { rating: number }) => acc + r.rating,
          0
        ) / vehicle.reviews.length
      : null;

  return (
    <div className="container-page py-6">
      <VehicleBreadcrumb vehicle={vehicle} />

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Gallery + Tabs */}
        <div className="lg:col-span-2 space-y-6">
          <VehicleGallery images={images} title={getVehicleTitle(vehicle)} />
          <VehicleDetailTabs vehicle={{ ...vehicle, avg_rating: avgRating }} />
        </div>

        {/* Right: Action Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <VehicleSidebar vehicle={{ ...vehicle, avg_rating: avgRating }} />
          </div>
        </div>
      </div>
    </div>
  );
}
