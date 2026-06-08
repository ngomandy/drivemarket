import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BookingForm } from "@/components/booking/BookingForm";
import { getVehicleTitle, formatPrice } from "@/lib/utils/formatters";
import { getTranslations } from "@/lib/i18n/server";
import Image from "next/image";
import { MapPin, BadgeCheck, Fuel, Gauge } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RentPageProps {
  params: Promise<{ id: string }>;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getVehicle(id: string) {
  const supabase = await createClient();

  const { data } = await supabase
    .from("vehicles")
    .select(
      `*, seller:profiles(id, full_name, avatar_url, is_verified, phone),
       images:vehicle_images(url, is_primary, sort_order)`
    )
    .eq(UUID_RE.test(id) ? "id" : "slug", id)
    .eq("status", "active")
    .in("listing_type", ["rent", "both"])
    .single();

  return data;
}

export async function generateMetadata({ params }: RentPageProps): Promise<Metadata> {
  const { id } = await params;
  const vehicle = await getVehicle(id);
  if (!vehicle) return { title: "Vehicle Not Found" };
  return { title: `Rent ${getVehicleTitle(vehicle)}` };
}

export default async function RentPage({ params }: RentPageProps) {
  const { id } = await params;
  const [vehicle, { t }] = await Promise.all([getVehicle(id), getTranslations()]);
  if (!vehicle) notFound();

  const primaryImage =
    vehicle.images?.find((i: { is_primary: boolean }) => i.is_primary)?.url ||
    vehicle.images?.[0]?.url;

  const title = getVehicleTitle(vehicle);

  return (
    <div className="container-page py-8 max-w-5xl">
      <h1 className="text-2xl font-bold mb-6">{t.rentPage.title}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Booking Form */}
        <div className="lg:col-span-3">
          <BookingForm vehicle={vehicle} />
        </div>

        {/* Right: Vehicle Summary */}
        <div className="lg:col-span-2">
          <div className="sticky top-20 bg-card rounded-xl border overflow-hidden">
            {primaryImage && (
              <div className="relative aspect-[16/9]">
                <Image
                  src={primaryImage}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="400px"
                />
              </div>
            )}
            <div className="p-4">
              <h2 className="font-semibold leading-tight">{title}</h2>
              <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {[vehicle.city, vehicle.state].filter(Boolean).join(", ")}
                {vehicle.seller?.is_verified && (
                  <span className="flex items-center gap-0.5 text-blue-600 dark:text-blue-400">
                    <BadgeCheck className="h-3.5 w-3.5" />{t.rentPage.verified}
                  </span>
                )}
              </div>

              <div className="flex gap-3 mt-3 text-sm text-muted-foreground">
                {vehicle.mileage != null && (
                  <span><Gauge className="inline h-3.5 w-3.5 mr-0.5" />{t.rentPage.unlimited}</span>
                )}
                {vehicle.fuel_type && (
                  <span className="capitalize">{vehicle.fuel_type.replace("_", " ")}</span>
                )}
                {vehicle.transmission && (
                  <span className="capitalize">{vehicle.transmission}</span>
                )}
              </div>

              <div className="mt-4 pt-4 border-t space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t.rentPage.dailyRate}</span>
                  <span className="font-semibold">{formatPrice(vehicle.rent_daily!)}/{t.rentPage.day}</span>
                </div>
                {vehicle.rent_weekly && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.rentPage.weeklyRate}</span>
                    <span className="font-semibold">{formatPrice(vehicle.rent_weekly)}</span>
                  </div>
                )}
                {vehicle.rent_monthly && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.rentPage.monthlyRate}</span>
                    <span className="font-semibold">{formatPrice(vehicle.rent_monthly)}</span>
                  </div>
                )}
                {vehicle.deposit_amount && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.rentPage.deposit}</span>
                    <span className="font-semibold">{formatPrice(vehicle.deposit_amount)}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                {t.rentPage.min} {vehicle.min_rental_days} {vehicle.min_rental_days !== 1 ? t.rentPage.days : t.rentPage.day} ·{" "}
                {t.rentPage.max} {vehicle.max_rental_days} {vehicle.max_rental_days !== 1 ? t.rentPage.days : t.rentPage.day}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
