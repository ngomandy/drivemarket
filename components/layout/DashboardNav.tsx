"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car, LayoutDashboard, Heart, MessageSquare, User, Settings,
  BarChart3, Plus, ShieldCheck, Users, List, Home, LogOut
} from "lucide-react";
import { cn } from "@/lib/utils/formatters";
import { useAuthStore } from "@/store/authStore";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

const BUYER_NAV = [
  { href: "/dashboard/buyer", label: "Dashboard", icon: LayoutDashboard },
  { href: "/favorites", label: "Saved Vehicles", icon: Heart },
  { href: "/dashboard/buyer/bookings", label: "My Rentals", icon: Car },
  { href: "/profile", label: "Profile", icon: User },
];

const SELLER_NAV = [
  { href: "/dashboard/seller", label: "Overview", icon: BarChart3 },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: List },
  { href: "/sell/new", label: "New Listing", icon: Plus },
  { href: "/dashboard/seller/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: Settings },
];

const ADMIN_NAV = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/listings", label: "Listings", icon: Car },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
];

export function DashboardNav() {
  const pathname = usePathname();
  const { profile, reset } = useAuthStore();

  const navItems =
    profile?.role === "admin"
      ? ADMIN_NAV
      : profile?.role === "seller" || profile?.role === "dealer"
      ? [...BUYER_NAV, ...SELLER_NAV]
      : BUYER_NAV;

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
          <Home className="h-4 w-4" /> Home
        </Link>
        <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Buyer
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
              Seller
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
              Admin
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
          Sign Out
        </button>
      </div>
    </aside>
  );
}
