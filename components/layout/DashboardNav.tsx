"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car, LayoutDashboard, Heart, User, Settings,
  BarChart3, Plus, Users, List, Home, LogOut
} from "lucide-react";
import { cn } from "@/lib/utils/formatters";
import { useAuthStore } from "@/store/authStore";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/context";

export function DashboardNav() {
  const pathname = usePathname();
  const { profile, reset } = useAuthStore();
  const { t } = useLocale();
  const dn = t.dashboardNav;

  const BUYER_NAV = [
    { href: "/dashboard/buyer", label: dn.dashboard, icon: LayoutDashboard },
    { href: "/favorites", label: dn.savedVehicles, icon: Heart },
    { href: "/dashboard/buyer/bookings", label: dn.myRentals, icon: Car },
    { href: "/profile", label: dn.profile, icon: User },
  ];

  const SELLER_NAV = [
    { href: "/dashboard/seller", label: dn.overview, icon: BarChart3 },
    { href: "/dashboard/seller/listings", label: dn.myListings, icon: List },
    { href: "/sell/new", label: dn.newListing, icon: Plus },
    { href: "/dashboard/seller/analytics", label: dn.analytics, icon: BarChart3 },
    { href: "/profile", label: dn.profile, icon: Settings },
  ];

  const ADMIN_NAV = [
    { href: "/dashboard/admin", label: dn.overview, icon: LayoutDashboard },
    { href: "/dashboard/admin/listings", label: dn.listings, icon: Car },
    { href: "/dashboard/admin/users", label: dn.users, icon: Users },
  ];

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    reset();
    window.location.href = "/";
  };

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r bg-card">
      <div className="flex h-16 items-center gap-2 px-5 border-b">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand">
            <Car className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold">DriveMarket</span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        <Link href="/" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent transition-colors">
          <Home className="h-4 w-4" /> {dn.home}
        </Link>
        <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {dn.buyer}
        </p>
        {BUYER_NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
              pathname === href
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}

        {(profile?.role === "seller" || profile?.role === "dealer") && (
          <>
            <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {dn.seller}
            </p>
            {SELLER_NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
                  pathname === href
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </>
        )}

        {profile?.role === "admin" && (
          <>
            <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {dn.admin}
            </p>
            {ADMIN_NAV.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={cn("flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors", pathname === href ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-accent")}>
                <Icon className="h-4 w-4" />{label}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div className="border-t p-3">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="h-4 w-4" />
          {dn.signOut}
        </button>
      </div>
    </aside>
  );
}
