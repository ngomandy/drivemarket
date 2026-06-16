"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Heart, Bell, Menu, X, Sun, Moon, ChevronDown, Search, Plus } from "lucide-react";
import { cn } from "@/lib/utils/formatters";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/authStore";
import { useLocale } from "@/lib/i18n/context";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils/formatters";

type ChannelId = "cars" | "vans" | "bikes" | "motorhomes" | "caravans" | "trucks" | "farm" | "plant" | "electric-bikes";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState<ChannelId>("cars");
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user, profile, reset } = useAuthStore();
  const { t } = useLocale();
  const cn_t = t.channelNav;

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    reset();
    window.location.href = "/";
  };

  const CHANNELS: { id: ChannelId; label: string }[] = [
    { id: "cars", label: cn_t.cars },
    { id: "vans", label: cn_t.vans },
    { id: "bikes", label: cn_t.bikes },
    { id: "motorhomes", label: cn_t.motorhomes },
    { id: "caravans", label: cn_t.caravans },
    { id: "trucks", label: cn_t.trucks },
    { id: "farm", label: cn_t.farm },
    { id: "plant", label: cn_t.plant },
    { id: "electric-bikes", label: cn_t.electricBikes },
  ];

  const CHANNEL_SUBNAV: Record<ChannelId, { href: string; label: string }[]> = {
    cars: [
      { href: "/vehicles?listing_type=sale&condition=used", label: cn_t.usedCars },
      { href: "/vehicles?listing_type=sale&condition=new", label: cn_t.newCars },
      { href: "/sell", label: cn_t.sellYourCar },
      { href: "/sell", label: cn_t.valueYourCar },
      { href: "/vehicles", label: cn_t.carReviews },
      { href: "/vehicles?listing_type=rent", label: cn_t.carLeasing },
      { href: "/vehicles?fuel_type=electric", label: cn_t.electricCars },
      { href: "/vehicles?listing_type=sale", label: cn_t.buyCarOnline },
    ],
    vans: [
      { href: "/vehicles?body_type=van&condition=used", label: cn_t.usedVans },
      { href: "/vehicles?body_type=van&condition=new", label: cn_t.newVans },
      { href: "/sell", label: cn_t.sellYourVan },
      { href: "/vehicles?body_type=van&listing_type=rent", label: cn_t.vanLeasing },
      { href: "/vehicles?body_type=van&fuel_type=electric", label: cn_t.electricVans },
    ],
    bikes: [
      { href: "/vehicles?body_type=motorcycle&condition=used", label: cn_t.usedBikes },
      { href: "/vehicles?body_type=motorcycle&condition=new", label: cn_t.newBikes },
      { href: "/sell", label: cn_t.sellYourBike },
      { href: "/vehicles?body_type=motorcycle", label: cn_t.bikeReviews },
    ],
    motorhomes: [
      { href: "/vehicles?body_type=motorhome&condition=used", label: cn_t.usedMotorhomes },
      { href: "/vehicles?body_type=motorhome&condition=new", label: cn_t.newMotorhomes },
      { href: "/sell", label: cn_t.sellYourMotorhome },
    ],
    caravans: [
      { href: "/vehicles?body_type=caravan&condition=used", label: cn_t.usedCaravans },
      { href: "/vehicles?body_type=caravan&condition=new", label: cn_t.newCaravans },
      { href: "/sell", label: cn_t.sellYourCaravan },
    ],
    trucks: [
      { href: "/vehicles?body_type=truck&condition=used", label: cn_t.usedTrucks },
      { href: "/vehicles?body_type=truck&condition=new", label: cn_t.newTrucks },
      { href: "/sell", label: cn_t.sellYourTruck },
    ],
    farm: [
      { href: "/vehicles?body_type=farm&condition=used", label: cn_t.usedFarm },
      { href: "/vehicles?body_type=farm&condition=new", label: cn_t.newFarm },
      { href: "/sell", label: cn_t.sellFarm },
    ],
    plant: [
      { href: "/vehicles?body_type=plant&condition=used", label: cn_t.usedPlant },
      { href: "/vehicles?body_type=plant&condition=new", label: cn_t.newPlant },
      { href: "/sell", label: cn_t.sellPlant },
    ],
    "electric-bikes": [
      { href: "/vehicles?body_type=electric-bike&condition=used", label: cn_t.usedEBikes },
      { href: "/vehicles?body_type=electric-bike&condition=new", label: cn_t.newEBikes },
      { href: "/sell", label: cn_t.sellEBike },
    ],
  };

  const subNav = CHANNEL_SUBNAV[activeChannel];
  const activeChannelLabel = CHANNELS.find((c) => c.id === activeChannel)?.label ?? "";

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* ── Row 1: Logo + utility actions ── */}
      <div className="bg-white dark:bg-card border-b shadow-sm">
        <div className="container-page">
          <div className="flex h-14 items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{ backgroundColor: "#0534FF" }}
              >
                <SpeedometerIcon />
              </div>
              <span className="font-black text-base tracking-widest uppercase select-none hidden sm:block">
                Drive<span style={{ color: "#0534FF" }}>Market</span>
              </span>
            </Link>

            {/* Right actions */}
            <div className="flex items-center gap-1">
              <Link href="/vehicles" className="hidden md:flex">
                <Button variant="ghost" size="icon" aria-label="Search">
                  <Search className="h-5 w-5" />
                </Button>
              </Link>

              <LanguageSwitcher />

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
                className="hidden sm:flex"
              >
                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>

              {user ? (
                <>
                  <Link href="/favorites">
                    <Button variant="ghost" size="icon" aria-label="Favorites">
                      <Heart className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button variant="ghost" size="icon" aria-label="Notifications">
                    <Bell className="h-5 w-5" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center gap-1.5 px-2">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={profile?.avatar_url || ""} />
                          <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                            {profile?.full_name ? getInitials(profile.full_name) : "U"}
                          </AvatarFallback>
                        </Avatar>
                        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden sm:block" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>
                        <div>
                          <p className="font-semibold">{profile?.full_name || "Account"}</p>
                          <p className="text-xs text-muted-foreground font-normal">{user.email}</p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/buyer">{t.nav.myDashboard}</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/favorites">{t.nav.savedVehicles}</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/messages">{t.messages.title}</Link>
                      </DropdownMenuItem>
                      {(profile?.role === "seller" || profile?.role === "dealer") && (
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard/seller">{t.nav.sellerDashboard}</Link>
                        </DropdownMenuItem>
                      )}
                      {profile?.role === "admin" && (
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard/admin">{t.nav.adminPanel}</Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/profile">{t.nav.profileSettings}</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={handleSignOut}
                        className="text-destructive focus:text-destructive"
                      >
                        {t.nav.signOut}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link href="/login" className="hidden sm:block">
                    <Button variant="ghost" size="sm">{t.nav.signIn}</Button>
                  </Link>
                  <Link href="/sell/new">
                    <Button size="sm" className="gap-1.5">
                      <Plus className="h-4 w-4" />
                      <span className="hidden sm:block">{cn_t.postAd}</span>
                    </Button>
                  </Link>
                </div>
              )}

              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 2: Vehicle type channel tabs ── */}
      <div className="bg-gray-100 dark:bg-muted/80 border-b hidden md:block">
        <div className="container-page">
          <div className="flex overflow-x-auto" style={{ scrollbarWidth: "none" }}>
            {CHANNELS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveChannel(id)}
                className={cn(
                  "shrink-0 px-4 py-2.5 text-sm font-medium transition-all whitespace-nowrap border-b-2",
                  activeChannel === id
                    ? "border-primary text-primary bg-white dark:bg-card"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-white/60 dark:hover:bg-card/60"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 3: Contextual sub-nav ── */}
      <div className="bg-white dark:bg-card border-b hidden md:block">
        <div className="container-page">
          <div className="flex items-center overflow-x-auto" style={{ scrollbarWidth: "none" }}>
            <span className="text-[11px] text-muted-foreground shrink-0 pr-3 border-r mr-1 hidden lg:block leading-none py-2.5">
              {cn_t.currentlyIn} <strong>{activeChannelLabel.toLowerCase()}</strong> {cn_t.channel}
            </span>
            {subNav.map(({ href, label }) => (
              <Link
                key={label}
                href={href}
                className="shrink-0 px-3 py-2.5 text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline transition-colors whitespace-nowrap"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-background">
          {/* Mobile channel switcher */}
          <div className="overflow-x-auto border-b bg-gray-100 dark:bg-muted/80 flex" style={{ scrollbarWidth: "none" }}>
            {CHANNELS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveChannel(id)}
                className={cn(
                  "shrink-0 px-3 py-2 text-xs font-medium whitespace-nowrap border-b-2",
                  activeChannel === id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          {/* Mobile sub-nav links */}
          <div className="container-page py-3 flex flex-col gap-1">
            {subNav.map(({ href, label }) => (
              <Link
                key={label}
                href={href}
                className="px-3 py-2 rounded-md text-sm hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                {label}
              </Link>
            ))}
            {!user && (
              <>
                <hr className="my-2" />
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">{t.nav.signIn}</Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">{t.nav.createAccount}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function SpeedometerIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 14.5 A9 9 0 0 1 20.5 14.5" />
      <line x1="3.5" y1="14.5" x2="5.5" y2="14.5" />
      <line x1="12" y1="5.5" x2="12" y2="7.5" />
      <line x1="20.5" y1="14.5" x2="18.5" y2="14.5" />
      <line x1="12" y1="14.5" x2="17.5" y2="8.5" strokeWidth="2.5" />
      <circle cx="12" cy="14.5" r="1.5" fill="white" stroke="none" />
    </svg>
  );
}
