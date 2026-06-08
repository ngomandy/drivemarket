"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Gauge, Fuel, BadgeCheck, Calendar } from "lucide-react";
import { cn, formatPrice, formatMileage, getVehicleTitle } from "@/lib/utils/formatters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFavoritesStore } from "@/store/favoritesStore";
import { useAuthStore } from "@/store/authStore";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { Vehicle } from "@/types";
import { useLocale } from "@/lib/i18n/context";

interface VehicleCardProps {
  vehicle: Vehicle;
  variant?: "grid" | "list";
}

const TIER_BADGE: Record<string, { label: string; className: string }> = {
  premium: { label: "⭐ Premium", className: "badge-premium" },
  featured: { label: "✦ Featured", className: "badge-featured" },
  basic: { label: "", className: "" },
};

export function VehicleCard({ vehicle, variant = "grid" }: VehicleCardProps) {
  const router = useRouter();
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesStore();
  const { user } = useAuthStore();
  const { t } = useLocale();
  const favorited = isFavorite(vehicle.id);
  const isRentable = vehicle.listing_type === "rent" || vehicle.listing_type === "both";

  const primaryImage =
    vehicle.images?.find((i) => i.is_primary)?.url ||
    vehicle.images?.[0]?.url ||
    vehicle.thumbnail_url ||
    undefined;

  const tier = TIER_BADGE[vehicle.ad_tier];
  const title = getVehicleTitle(vehicle);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error(t.vehicleCard.signInToSave);
      return;
    }

    const supabase = createClient();
    if (favorited) {
      removeFavorite(vehicle.id);
      await supabase
        .from("favorites")
        .delete()
        .match({ user_id: user.id, vehicle_id: vehicle.id });
    } else {
      addFavorite(vehicle.id);
      await supabase
        .from("favorites")
        .insert({ user_id: user.id, vehicle_id: vehicle.id });
      toast.success("Saved to favorites");
    }
  };

  const handleRentShortcut = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/rent/${vehicle.id}`);
  };

  if (variant === "list") {
    return <VehicleListCard vehicle={vehicle} primaryImage={primaryImage} title={title} handleFavorite={handleFavorite} favorited={favorited} tier={tier} />;
  }

  return (
    <Link href={`/vehicles/${vehicle.slug || vehicle.id}`}>
      <article
        className={cn(
          "group relative bg-card rounded-xl border overflow-hidden card-hover cursor-pointer",
          vehicle.ad_tier === "premium" && "ring-1 ring-amber-400/50"
        )}
      >
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <span className="text-4xl">🚗</span>
            </div>
          )}

          {/* Overlay actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          {/* Favorite button */}
          <button
            onClick={handleFavorite}
            className={cn(
              "absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-all",
              favorited
                ? "bg-red-500 border-red-500 text-white"
                : "bg-white/80 border-white/50 text-gray-600 hover:bg-white hover:text-red-500"
            )}
            aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart className={cn("h-4 w-4", favorited && "fill-current")} />
          </button>

          {/* Photo count */}
          {vehicle.images && vehicle.images.length > 1 && (
            <div className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
              1/{vehicle.images.length}
            </div>
          )}

          {/* Tier badge */}
          {tier.label && (
            <div className="absolute top-2.5 left-2.5">
              <Badge className={cn("text-xs font-semibold", tier.className)}>
                {tier.label}
              </Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Price */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              {vehicle.listing_type !== "rent" && vehicle.sale_price && (
                <div className="text-xl font-bold text-foreground">
                  {formatPrice(vehicle.sale_price)}
                  {vehicle.price_negotiable && (
                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                      {t.vehicleCard.obo}
                    </span>
                  )}
                </div>
              )}
              {vehicle.listing_type !== "sale" && vehicle.rent_daily && (
                <div className={cn("font-semibold", vehicle.listing_type === "both" ? "text-sm text-muted-foreground" : "text-xl text-foreground")}>
                  {formatPrice(vehicle.rent_daily)}
                  <span className="text-xs font-normal text-muted-foreground">{t.vehicleCard.perDay}</span>
                </div>
              )}
            </div>
            <Badge variant="outline" className="text-xs shrink-0">
              {vehicle.condition === "new"
                ? t.vehicleCard.conditionNew
                : vehicle.condition === "certified_pre_owned"
                ? t.vehicleCard.conditionCpo
                : t.vehicleCard.conditionUsed}
            </Badge>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-sm leading-tight mb-2 line-clamp-1">
            {title}
          </h3>

          {/* Meta */}
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {vehicle.mileage !== null && vehicle.mileage !== undefined && (
              <span className="flex items-center gap-1">
                <Gauge className="h-3.5 w-3.5" />
                {formatMileage(vehicle.mileage)}
              </span>
            )}
            {vehicle.fuel_type && (
              <span className="flex items-center gap-1">
                <Fuel className="h-3.5 w-3.5" />
                {vehicle.fuel_type.replace("_", " ")}
              </span>
            )}
            {vehicle.transmission && (
              <span>{vehicle.transmission.charAt(0).toUpperCase() + vehicle.transmission.slice(1)}</span>
            )}
          </div>

          {/* Location & Seller */}
          <div className="mt-3 pt-3 border-t flex items-center justify-between">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              <span>{[vehicle.city, vehicle.state].filter(Boolean).join(", ")}</span>
            </div>
            {vehicle.seller?.is_verified && (
              <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                <BadgeCheck className="h-3.5 w-3.5" />
                {t.vehicleCard.verified}
              </div>
            )}
          </div>

          {/* Rent shortcut */}
          {isRentable && (
            <button
              onClick={handleRentShortcut}
              className="mt-3 w-full flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#f97316" }}
            >
              <Calendar className="h-3.5 w-3.5" />
              {t.vehicleSidebar.rentNow}
            </button>
          )}
        </div>
      </article>
    </Link>
  );
}

function VehicleListCard({
  vehicle,
  primaryImage,
  title,
  handleFavorite,
  favorited,
  tier,
}: {
  vehicle: Vehicle;
  primaryImage?: string;
  title: string;
  handleFavorite: (e: React.MouseEvent) => void;
  favorited: boolean;
  tier: { label: string; className: string };
}) {
  return (
    <Link href={`/vehicles/${vehicle.slug || vehicle.id}`}>
      <article className="group flex gap-4 bg-card rounded-xl border p-4 card-hover cursor-pointer">
        <div className="relative h-36 w-52 shrink-0 overflow-hidden rounded-lg bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="208px"
            />
          ) : (
            <div className="h-full flex items-center justify-center text-3xl">
              🚗
            </div>
          )}
          {tier.label && (
            <Badge className={cn("absolute top-2 left-2 text-xs", tier.className)}>
              {tier.label}
            </Badge>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold leading-tight">{title}</h3>
              <div className="flex items-center gap-1.5 mt-0.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {[vehicle.city, vehicle.state].filter(Boolean).join(", ")}
                {vehicle.seller?.is_verified && (
                  <span className="flex items-center gap-0.5 text-blue-600 dark:text-blue-400">
                    · <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                )}
              </div>
            </div>
            <button onClick={handleFavorite} className="shrink-0 text-muted-foreground hover:text-red-500 transition-colors p-1">
              <Heart className={cn("h-5 w-5", favorited && "fill-red-500 text-red-500")} />
            </button>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-muted-foreground">
            {vehicle.mileage != null && <span><Gauge className="inline h-3.5 w-3.5 mr-1" />{formatMileage(vehicle.mileage)}</span>}
            {vehicle.fuel_type && <span>{vehicle.fuel_type.replace("_", " ")}</span>}
            {vehicle.transmission && <span>{vehicle.transmission}</span>}
            {vehicle.exterior_color && <span>{vehicle.exterior_color}</span>}
          </div>

          <div className="mt-auto pt-3 flex items-end justify-between">
            <div>
              {vehicle.sale_price && (
                <div className="text-xl font-bold">{formatPrice(vehicle.sale_price)}</div>
              )}
              {vehicle.rent_daily && vehicle.listing_type !== "sale" && (
                <div className="text-sm text-muted-foreground">
                  {formatPrice(vehicle.rent_daily)}/day rental
                </div>
              )}
            </div>
            <Badge variant="outline">{vehicle.condition?.replace("_", " ")}</Badge>
          </div>
        </div>
      </article>
    </Link>
  );
}
