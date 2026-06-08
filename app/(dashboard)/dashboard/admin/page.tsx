import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice, relativeTime } from "@/lib/utils/formatters";
import { CheckCircle, XCircle, Users, Car, ShoppingBag } from "lucide-react";
import { getTranslations } from "@/lib/i18n/server";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Panel" };

async function approveListing(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const supabase = await createClient();
  await supabase.from("vehicles").update({ status: "active" }).eq("id", id);
  revalidatePath("/dashboard/admin");
}

async function rejectListing(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const supabase = await createClient();
  await supabase.from("vehicles").update({ status: "rejected" }).eq("id", id);
  revalidatePath("/dashboard/admin");
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/dashboard/buyer");

  const [
    { data: pendingListings },
    { data: recentUsers },
    { data: recentBookings },
    { t },
  ] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*, seller:profiles(full_name, email)")
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, full_name, email, role, created_at, is_verified")
      .order("created_at", { ascending: false })
      .limit(15),
    supabase
      .from("bookings")
      .select("*, vehicle:vehicles(make, model, year), renter:profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(10),
    getTranslations(),
  ]);

  const STAT_CARDS = [
    { label: t.adminDashboard.pendingListings, value: pendingListings?.length ?? 0, icon: Car, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/30" },
    { label: t.adminDashboard.users, value: recentUsers?.length ?? 0, icon: Users, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30" },
    { label: t.adminDashboard.recentBookings, value: recentBookings?.length ?? 0, icon: ShoppingBag, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t.adminDashboard.title}</h1>
        <p className="text-muted-foreground mt-0.5">{t.adminDashboard.subtitle}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card rounded-xl border p-5">
            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${bg} mb-3`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-sm text-muted-foreground mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Pending Listings */}
      <div>
        <h2 className="font-semibold text-lg mb-4">{t.adminDashboard.pendingListings}</h2>
        <div className="bg-card rounded-xl border divide-y">
          {!pendingListings || pendingListings.length === 0 ? (
            <div className="py-12 text-center">
              <CheckCircle className="h-10 w-10 mx-auto mb-3 text-green-500/50" />
              <p className="text-muted-foreground">{t.adminDashboard.noPending}</p>
            </div>
          ) : (
            pendingListings.map((v) => (
              <div key={v.id} className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-sm truncate">{v.title}</h3>
                    <Badge variant="outline" className="text-xs">{v.listing_type}</Badge>
                    {v.ad_tier !== "basic" && (
                      <Badge className={`text-xs ${v.ad_tier === "premium" ? "badge-premium" : "badge-featured"}`}>
                        {v.ad_tier}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    by {v.seller?.full_name ?? "Unknown"} · {relativeTime(v.created_at)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {v.sale_price ? formatPrice(v.sale_price) : v.rent_daily ? `${formatPrice(v.rent_daily)}/day` : "—"}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={`/vehicles/${v.slug || v.id}`} target="_blank">
                    <Button variant="ghost" size="sm" className="text-xs h-7">Preview</Button>
                  </Link>
                  <form action={approveListing}>
                    <input type="hidden" name="id" value={v.id} />
                    <Button
                      type="submit"
                      size="sm"
                      className="text-xs h-7 gap-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      {t.adminDashboard.approve}
                    </Button>
                  </form>
                  <form action={rejectListing}>
                    <input type="hidden" name="id" value={v.id} />
                    <Button
                      type="submit"
                      variant="destructive"
                      size="sm"
                      className="text-xs h-7 gap-1"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {t.adminDashboard.reject}
                    </Button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Users */}
      <div>
        <h2 className="font-semibold text-lg mb-4">{t.adminDashboard.users}</h2>
        <div className="bg-card rounded-xl border divide-y">
          {recentUsers?.map((u) => (
            <div key={u.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="font-medium text-sm">{u.full_name ?? "—"}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                {u.is_verified && (
                  <Badge variant="secondary" className="text-xs text-green-700">Verified</Badge>
                )}
                <Badge variant="outline" className="text-xs capitalize">{u.role}</Badge>
                <span className="text-xs text-muted-foreground">{relativeTime(u.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Bookings */}
      <div>
        <h2 className="font-semibold text-lg mb-4">{t.adminDashboard.recentBookings}</h2>
        <div className="bg-card rounded-xl border divide-y">
          {recentBookings?.map((b) => (
            <div key={b.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="font-medium text-sm">
                  {b.vehicle?.year} {b.vehicle?.make} {b.vehicle?.model}
                </p>
                <p className="text-xs text-muted-foreground">
                  by {b.renter?.full_name ?? "Unknown"} · {relativeTime(b.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{formatPrice(b.total_amount)}</span>
                <Badge
                  variant={b.status === "confirmed" ? "default" : b.status === "completed" ? "secondary" : "outline"}
                  className="text-xs"
                >
                  {b.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
