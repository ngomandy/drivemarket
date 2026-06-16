"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, BadgeCheck, Calendar } from "lucide-react";
import { formatDate, getInitials, relativeTime } from "@/lib/utils/formatters";
import { useLocale } from "@/lib/i18n/context";
import type { Review } from "@/types";
import type { Vehicle } from "@/types";
import { VEHICLE_FEATURES_BY_CATEGORY } from "@/types";

interface VehicleDetailTabsProps {
  vehicle: Vehicle & { avg_rating: number | null };
}

export function VehicleDetailTabs({ vehicle }: VehicleDetailTabsProps) {
  const { t } = useLocale();
  const vt = t.vehicleDetailTabs;

  const TAB_LABELS: Record<string, string> = {
    overview: vt.tabOverview,
    specs: vt.tabSpecs,
    features: vt.tabFeatures,
    reviews: vt.tabReviews,
    seller: vt.tabSeller,
  };

  const featuresByCategory: Record<string, string[]> = {};
  vehicle.features?.forEach((f) => {
    if (!featuresByCategory[f.category]) featuresByCategory[f.category] = [];
    featuresByCategory[f.category].push(f.name);
  });

  return (
    <Tabs defaultValue="overview" className="bg-card rounded-xl border">
      <TabsList className="w-full justify-start rounded-none border-b bg-transparent h-auto p-0">
        {["overview", "specs", "features", "reviews", "seller"].map((tab) => (
          <TabsTrigger
            key={tab}
            value={tab}
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3"
          >
            {TAB_LABELS[tab]}
            {tab === "reviews" && vehicle.reviews && vehicle.reviews.length > 0 && (
              <Badge variant="secondary" className="ml-1.5 h-5 px-1.5 text-xs">
                {vehicle.reviews.length}
              </Badge>
            )}
          </TabsTrigger>
        ))}
      </TabsList>

      {/* Overview */}
      <TabsContent value="overview" className="p-6">
        {vehicle.description && (
          <div className="mb-6">
            <h3 className="font-semibold mb-2">{vt.description}</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {vehicle.description}
            </p>
          </div>
        )}
        <h3 className="font-semibold mb-3">{vt.keyDetails}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: vt.year, value: vehicle.year },
            { label: vt.make, value: vehicle.make },
            { label: vt.model, value: vehicle.model },
            vehicle.trim && { label: vt.trim, value: vehicle.trim },
            vehicle.body_type && { label: vt.bodyType, value: vehicle.body_type },
            vehicle.exterior_color && { label: vt.exterior, value: vehicle.exterior_color },
            vehicle.interior_color && { label: vt.interior, value: vehicle.interior_color },
            vehicle.doors && { label: vt.doors, value: vehicle.doors },
            vehicle.seats && { label: vt.seats, value: vehicle.seats },
            vehicle.condition && { label: vt.condition, value: vehicle.condition.replace("_", " ") },
            vehicle.owners_count ? { label: vt.owners, value: String(vehicle.owners_count) } : null,
            { label: vt.accidents, value: vehicle.accident_history ? vt.reported : vt.noneReported },
            vehicle.service_records ? { label: vt.serviceRecords, value: vt.available } : null,
          ]
            .filter((item): item is { label: string; value: string } => item !== null)
            .map((item) => (
              <div key={item.label} className="rounded-lg bg-muted/50 p-3">
                <div className="text-xs text-muted-foreground mb-0.5">{item.label}</div>
                <div className="font-medium text-sm capitalize">{item.value}</div>
              </div>
            ))}
        </div>
      </TabsContent>

      {/* Specs */}
      <TabsContent value="specs" className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <SpecGroup title={vt.powertrain}>
            <SpecRow label={vt.engine} value={vehicle.engine ?? undefined} />
            <SpecRow label={vt.horsepower} value={vehicle.horsepower ? `${vehicle.horsepower} hp` : undefined} />
            <SpecRow label={vt.fuelType} value={vehicle.fuel_type?.replace("_", " ")} />
            <SpecRow label={vt.transmission} value={vehicle.transmission ?? undefined} />
            <SpecRow label={vt.drivetrain} value={vehicle.drivetrain?.toUpperCase() ?? undefined} />
          </SpecGroup>
          <SpecGroup title={vt.dimensions}>
            <SpecRow label={vt.bodyType} value={vehicle.body_type ?? undefined} />
            <SpecRow label={vt.doors} value={vehicle.doors?.toString()} />
            <SpecRow label={vt.seatingCapacity} value={vehicle.seats?.toString()} />
          </SpecGroup>
          <SpecGroup title={vt.performanceHistory}>
            <SpecRow label={vt.mileage} value={vehicle.mileage ? `${vehicle.mileage.toLocaleString()} mi` : undefined} />
            <SpecRow label={vt.condition} value={vehicle.condition?.replace("_", " ")} />
            <SpecRow label={vt.previousOwners} value={vehicle.owners_count?.toString()} />
            <SpecRow label={vt.accidentHistory} value={vehicle.accident_history ? vt.reported : vt.noneReported} />
          </SpecGroup>
          <SpecGroup title={vt.identification}>
            <SpecRow label={vt.vin} value={vehicle.vin ?? undefined} />
            <SpecRow label={vt.stockNumber} value={vehicle.stock_number ?? undefined} />
            <SpecRow label={vt.listed} value={vehicle.listed_at ? formatDate(vehicle.listed_at) : undefined} />
          </SpecGroup>
        </div>
      </TabsContent>

      {/* Features */}
      <TabsContent value="features" className="p-6">
        {Object.keys(featuresByCategory).length === 0 ? (
          <p className="text-muted-foreground">{vt.noFeatures}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {Object.entries(featuresByCategory).map(([category, features]) => (
              <div key={category}>
                <h3 className="font-semibold text-sm mb-3">{category}</h3>
                <div className="flex flex-wrap gap-2">
                  {features.map((feature) => (
                    <Badge key={feature} variant="secondary" className="font-normal">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </TabsContent>

      {/* Reviews */}
      <TabsContent value="reviews" className="p-6">
        {vehicle.reviews && vehicle.reviews.length > 0 ? (
          <div className="space-y-5">
            {vehicle.avg_rating && (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/50">
                <div className="text-center">
                  <div className="text-4xl font-bold">{vehicle.avg_rating.toFixed(1)}</div>
                  <StarRow rating={vehicle.avg_rating} />
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {vehicle.reviews?.length ?? 0} {vt.reviewsLabel}
                  </div>
                </div>
              </div>
            )}
            {(vehicle.reviews ?? []).map((review: Review) => (
              <div key={review.id} className="border-b pb-5 last:border-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={review.reviewer?.avatar_url || ""} />
                      <AvatarFallback className="text-xs">
                        {review.reviewer?.full_name ? getInitials(review.reviewer.full_name) : "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-sm">
                          {review.reviewer?.full_name || vt.anonymous}
                        </span>
                        {review.is_verified && (
                          <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {relativeTime(review.created_at)}
                      </div>
                    </div>
                  </div>
                  <StarRow rating={review.rating} />
                </div>
                {review.title && (
                  <h4 className="font-semibold text-sm mt-2">{review.title}</h4>
                )}
                {review.body && (
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                    {review.body}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Star className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p>{vt.noReviews}</p>
          </div>
        )}
      </TabsContent>

      {/* Seller */}
      <TabsContent value="seller" className="p-6">
        {vehicle.seller && (
          <div>
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="h-14 w-14">
                <AvatarImage src={vehicle.seller.avatar_url || ""} />
                <AvatarFallback className="text-lg bg-primary text-primary-foreground">
                  {vehicle.seller.full_name ? getInitials(vehicle.seller.full_name) : "S"}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">
                    {vehicle.seller.business_name || vehicle.seller.full_name}
                  </h3>
                  {vehicle.seller.is_verified && (
                    <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                      <BadgeCheck className="h-4 w-4" />
                      {vt.verified}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-0.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {vt.memberSince} {formatDate(vehicle.seller.created_at)}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <div className="text-2xl font-bold">{vehicle.seller.listing_count}</div>
                <div className="text-xs text-muted-foreground">{vt.activeListings}</div>
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-center">
                <div className="text-2xl font-bold">⭐ 4.8</div>
                <div className="text-xs text-muted-foreground">{vt.sellerRating}</div>
              </div>
            </div>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}

function SpecGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wide">
        {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex justify-between py-1.5 border-b last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium capitalize">{value}</span>
    </div>
  );
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}
