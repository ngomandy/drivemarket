import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VehicleGallery } from "@/components/vehicles/VehicleGallery";
import { VehicleDetailTabs } from "@/components/vehicles/VehicleDetailTabs";
import { VehicleSidebar } from "@/components/vehicles/VehicleSidebar";
import { VehicleBreadcrumb } from "@/components/vehicles/VehicleBreadcrumb";
import { formatPrice, getVehicleTitle } from "@/lib/utils/formatters";
import { AlertTriangle, Clock, XCircle } from "lucide-react";
import { getTranslations } from "@/lib/i18n/server";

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
    .single();

  return data;
}

async function incrementViews(id: string) {
  const supabase = await createClient();
  await supabase.rpc("increment_vehicle_views", { vid: id });
}

export async function generateMetadata({ params }: VehiclePageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("title, make, model, year, description, listing_type, city, state, sale_price, rent_daily, thumbnail_url")
    .eq(UUID_RE.test(id) ? "id" : "slug", id)
    .single();
  if (!vehicle) return { title: "Vehicle Not Found" };

  const title = getVehicleTitle(vehicle as Parameters<typeof getVehicleTitle>[0]);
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
  const { t } = await getTranslations();

  if (!vehicle) notFound();

  // Non-active vehicles are only visible to their seller or admins
  if (vehicle.status !== "active") {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) notFound();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    const isOwner = user.id === vehicle.seller_id;
    const isAdmin = profile?.role === "admin";
    if (!isOwner && !isAdmin) notFound();
  }

  // Fire-and-forget view increment (only for active listings)
  if (vehicle.status === "active") incrementViews(vehicle.id);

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

  const vs = t.vehicleStatus;
  const statusBanner =
    vehicle.status === "pending" ? (
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900 px-4 py-3">
        <Clock className="h-5 w-5 text-amber-600 shrink-0" />
        <div>
          <p className="font-semibold text-sm text-amber-800 dark:text-amber-300">{vs.pendingTitle}</p>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">{vs.pendingDesc}</p>
        </div>
      </div>
    ) : vehicle.status === "rejected" ? (
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900 px-4 py-3">
        <XCircle className="h-5 w-5 text-red-600 shrink-0" />
        <div>
          <p className="font-semibold text-sm text-red-800 dark:text-red-300">{vs.rejectedTitle}</p>
          <p className="text-xs text-red-700 dark:text-red-400 mt-0.5">{vs.rejectedDesc}</p>
        </div>
      </div>
    ) : vehicle.status === "draft" ? (
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-900 px-4 py-3">
        <AlertTriangle className="h-5 w-5 text-blue-600 shrink-0" />
        <div>
          <p className="font-semibold text-sm text-blue-800 dark:text-blue-300">{vs.draftTitle}</p>
          <p className="text-xs text-blue-700 dark:text-blue-400 mt-0.5">{vs.draftDesc}</p>
        </div>
      </div>
    ) : null;

  return (
    <div className="container-page py-6">
      {statusBanner}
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
