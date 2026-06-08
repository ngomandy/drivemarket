import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice, relativeTime } from "@/lib/utils/formatters";
import { Eye, Heart, MessageSquare, Plus, ArrowRight, Car, Zap } from "lucide-react";
import { getTranslations } from "@/lib/i18n/server";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Seller Dashboard" };

async function getSellerData(userId: string) {
  const supabase = await createClient();

  const [{ data: vehicles }, { data: bookings }, { data: profile }] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*, images:vehicle_images(url, is_primary)")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("bookings")
      .select("*, vehicle:vehicles(title, make, model, year), renter:profiles(full_name)")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("profiles").select("*").eq("id", userId).single(),
  ]);

  const totalViews = vehicles?.reduce((a, v) => a + (v.views_count || 0), 0) ?? 0;
  const totalFavorites = vehicles?.reduce((a, v) => a + (v.favorites_count || 0), 0) ?? 0;
  const totalInquiries = vehicles?.reduce((a, v) => a + (v.inquiries_count || 0), 0) ?? 0;
  const activeListings = vehicles?.filter((v) => v.status === "active").length ?? 0;

  return { vehicles, bookings, profile, stats: { totalViews, totalFavorites, totalInquiries, activeListings } };
}

export default async function SellerDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ vehicles, bookings, profile, stats }, { t }] = await Promise.all([
    getSellerData(user.id),
    getTranslations(),
  ]);

  const STAT_CARDS = [
    { label: t.sellerDashboard.activeListings, value: stats.activeListings, icon: Car, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30" },
    { label: t.sellerDashboard.totalViews, value: stats.totalViews.toLocaleString(), icon: Eye, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/30" },
    { label: t.sellerDashboard.savedByUsers, value: stats.totalFavorites, icon: Heart, color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/30" },
    { label: t.sellerDashboard.totalInquiries, value: stats.totalInquiries, icon: MessageSquare, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t.sellerDashboard.title}</h1>
          <p className="text-muted-foreground mt-0.5">
            {t.sellerDashboard.welcomeBack}, {profile?.full_name || "Seller"}
          </p>
        </div>
        <Link href="/sell/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            {t.sellerDashboard.newListing}
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card rounded-xl border p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${bg}`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
            </div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Listings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">{t.sellerDashboard.yourListings}</h2>
          <Link href="/dashboard/seller/listings" className="text-sm text-primary hover:underline flex items-center gap-1">
            {t.sellerDashboard.viewAll} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="bg-card rounded-xl border divide-y">
          {vehicles && vehicles.length > 0 ? (
            vehicles.map((v) => {
              const img = v.images?.find((i: { is_primary: boolean }) => i.is_primary)?.url || v.images?.[0]?.url;
              return (
                <div key={v.id} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors">
                  <div className="h-14 w-20 shrink-0 rounded-lg overflow-hidden bg-muted">
                    {img ? (
                      <img src={img} alt={v.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-2xl">🚗</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-sm truncate">{v.title}</h3>
                      <Badge
                        variant={v.status === "active" ? "default" : "secondary"}
                        className="text-xs shrink-0"
                      >
                        {v.status}
                      </Badge>
                      {v.ad_tier !== "basic" && (
                        <Badge className={`text-xs shrink-0 ${v.ad_tier === "premium" ? "badge-premium" : "badge-featured"}`}>
                          {v.ad_tier}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                      <span>{v.sale_price ? formatPrice(v.sale_price) : v.rent_daily ? `${formatPrice(v.rent_daily)}/day` : "—"}</span>
                      <span><Eye className="inline h-3 w-3 mr-0.5" />{v.views_count}</span>
                      <span><Heart className="inline h-3 w-3 mr-0.5" />{v.favorites_count}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Link href={`/vehicles/${v.slug || v.id}`}>
                      <Button variant="ghost" size="sm" className="text-xs h-7">{t.sellerDashboard.view}</Button>
                    </Link>
                    <Button variant="outline" size="sm" className="text-xs h-7">{t.sellerDashboard.edit}</Button>
                    {v.ad_tier === "basic" && v.status === "active" && (
                      <Button size="sm" className="text-xs h-7 gap-1 bg-amber-500 hover:bg-amber-600 text-white">
                        <Zap className="h-3 w-3" /> {t.sellerDashboard.boost}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-14">
              <Car className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
              <h3 className="font-semibold mb-1">{t.sellerDashboard.noListings}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t.sellerDashboard.noListingsMsg}</p>
              <Link href="/sell/new"><Button>{t.sellerDashboard.postListing}</Button></Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Bookings */}
      {bookings && bookings.length > 0 && (
        <div>
          <h2 className="font-semibold text-lg mb-4">{t.sellerDashboard.recentBookings}</h2>
          <div className="bg-card rounded-xl border divide-y">
            {bookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between p-4">
                <div>
                  <div className="font-medium text-sm">
                    {b.vehicle?.year} {b.vehicle?.make} {b.vehicle?.model}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {t.sellerDashboard.by} {b.renter?.full_name || t.sellerDashboard.unknown} · {relativeTime(b.created_at)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-sm">{formatPrice(b.total_amount)}</div>
                  <Badge variant={b.status === "confirmed" ? "default" : b.status === "completed" ? "secondary" : "outline"} className="text-xs">
                    {b.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
