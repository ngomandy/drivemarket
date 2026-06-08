import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDateRange } from "@/lib/utils/formatters";
import { Heart, Car, Search, Bell } from "lucide-react";
import { getTranslations } from "@/lib/i18n/server";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Dashboard" };

export default async function BuyerDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: bookings }, { data: favorites }, { data: profile }, { t }] = await Promise.all([
    supabase
      .from("bookings")
      .select(`*, vehicle:vehicles(title, make, model, year, thumbnail_url, slug, city, state)`)
      .eq("renter_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("favorites")
      .select(`*, vehicle:vehicles(id, title, year, make, model, sale_price, rent_daily, thumbnail_url, slug, city, state)`)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    getTranslations(),
  ]);

  const quickActions = [
    { href: "/vehicles?listing_type=sale", icon: Car, label: t.buyerDashboard.browseCars, color: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400" },
    { href: "/vehicles?listing_type=rent", icon: Search, label: t.buyerDashboard.rentCar, color: "bg-orange-50 dark:bg-orange-950/30 text-orange-600" },
    { href: "/favorites", icon: Heart, label: t.buyerDashboard.savedVehicles, color: "bg-red-50 dark:bg-red-950/30 text-red-600" },
    { href: "/profile", icon: Bell, label: t.buyerDashboard.notifications, color: "bg-purple-50 dark:bg-purple-950/30 text-purple-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t.buyerDashboard.title}</h1>
        <p className="text-muted-foreground mt-0.5">
          {t.buyerDashboard.welcomeBack}, {profile?.full_name?.split(" ")[0] || "there"}!
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickActions.map(({ href, icon: Icon, label, color }) => (
          <Link key={href} href={href} className="bg-card rounded-xl border p-4 flex flex-col items-center gap-2 hover:shadow-card-hover transition-all">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-center">{label}</span>
          </Link>
        ))}
      </div>

      {/* Rental Bookings */}
      <div>
        <h2 className="font-semibold text-lg mb-4">{t.buyerDashboard.myRentalBookings}</h2>
        {bookings && bookings.length > 0 ? (
          <div className="bg-card rounded-xl border divide-y">
            {bookings.map((b) => (
              <div key={b.id} className="flex items-center gap-4 p-4">
                <div className="h-14 w-20 shrink-0 rounded-lg bg-muted overflow-hidden">
                  {b.vehicle?.thumbnail_url ? (
                    <img src={b.vehicle.thumbnail_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-2xl">🚗</div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">
                    {b.vehicle?.year} {b.vehicle?.make} {b.vehicle?.model}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {b.vehicle?.city}, {b.vehicle?.state} · {formatDateRange(b.pickup_date, b.return_date)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-semibold text-sm">{formatPrice(b.total_amount)}</div>
                  <Badge
                    variant={b.status === "confirmed" ? "default" : b.status === "completed" ? "secondary" : "outline"}
                    className="text-xs mt-0.5"
                  >
                    {b.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-xl border text-center py-12">
            <Car className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
            <p className="font-medium mb-1">{t.buyerDashboard.noBookings}</p>
            <p className="text-sm text-muted-foreground mb-4">{t.buyerDashboard.noBookingsMsg}</p>
            <Link href="/vehicles?listing_type=rent">
              <Button>{t.buyerDashboard.browseRentals}</Button>
            </Link>
          </div>
        )}
      </div>

      {/* Saved Vehicles */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">{t.buyerDashboard.savedVehicles}</h2>
          {favorites && favorites.length > 0 && (
            <Link href="/favorites" className="text-sm text-primary hover:underline">{t.buyerDashboard.viewAll}</Link>
          )}
        </div>
        {favorites && favorites.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {favorites.map((f) => (
              <Link key={f.id} href={`/vehicles/${f.vehicle?.slug || f.vehicle?.id}`}>
                <div className="bg-card rounded-xl border overflow-hidden hover:shadow-card-hover transition-all group">
                  <div className="aspect-[4/3] bg-muted overflow-hidden">
                    {f.vehicle?.thumbnail_url ? (
                      <img
                        src={f.vehicle.thumbnail_url}
                        alt={f.vehicle.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-3xl">🚗</div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-medium text-sm truncate">{f.vehicle?.year} {f.vehicle?.make} {f.vehicle?.model}</p>
                    <p className="text-sm font-bold text-primary mt-0.5">
                      {f.vehicle?.sale_price ? formatPrice(f.vehicle.sale_price) : f.vehicle?.rent_daily ? `${formatPrice(f.vehicle.rent_daily)}/day` : "—"}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-card rounded-xl border text-center py-12">
            <Heart className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
            <p className="font-medium mb-1">{t.buyerDashboard.noSaved}</p>
            <p className="text-sm text-muted-foreground mb-4">{t.buyerDashboard.noSavedMsg}</p>
            <Link href="/vehicles">
              <Button variant="outline">{t.buyerDashboard.browseVehicles}</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
