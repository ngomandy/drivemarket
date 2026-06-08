"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Heart,
  Bell,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Search,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils/formatters";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/authStore";
import { useLocale } from "@/lib/i18n/context";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils/formatters";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { user, profile, reset } = useAuthStore();
  const { t } = useLocale();

  const NAV_LINKS = [
    { href: "/vehicles?listing_type=sale", label: t.nav.buy },
    { href: "/vehicles?listing_type=rent", label: t.nav.rent },
    { href: "/sell", label: t.nav.sell },
    ...(user ? [{ href: "/messages", label: t.messages.title }] : []),
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    reset();
    window.location.href = "/";
  };

  const isHome = pathname === "/";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled || !isHome
          ? "border-b bg-background/95 backdrop-blur-sm shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="container-page">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ backgroundColor: "#0534FF" }}
            >
              <SpeedometerIcon />
            </div>
            <span className="font-black text-lg tracking-widest uppercase select-none">
              Drive<span style={{ color: "#0534FF" }}>Market</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  pathname.startsWith(link.href.split("?")[0])
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link href="/vehicles" className="hidden md:flex">
              <Button variant="ghost" size="icon" aria-label="Search">
                <Search className="h-5 w-5" />
              </Button>
            </Link>

            <LanguageSwitcher />

            {/* Theme Toggle */}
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
                    <Button
                      variant="ghost"
                      className="flex items-center gap-2 px-2"
                    >
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={profile?.avatar_url || ""} />
                        <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                          {profile?.full_name
                            ? getInitials(profile.full_name)
                            : "U"}
                        </AvatarFallback>
                      </Avatar>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground hidden sm:block" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div>
                        <p className="font-semibold">
                          {profile?.full_name || "Account"}
                        </p>
                        <p className="text-xs text-muted-foreground font-normal">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/buyer">{t.nav.myDashboard}</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/favorites">{t.nav.savedVehicles}</Link>
                    </DropdownMenuItem>
                    {profile?.role === "seller" ||
                    profile?.role === "dealer" ? (
                      <DropdownMenuItem asChild>
                        <Link href="/dashboard/seller">{t.nav.sellerDashboard}</Link>
                      </DropdownMenuItem>
                    ) : null}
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
                  <Button variant="ghost" size="sm">
                    {t.nav.signIn}
                  </Button>
                </Link>
                <Link href="/sell/new">
                  <Button size="sm" className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:block">{t.nav.listACar}</span>
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile menu */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t bg-background animate-fade-in">
          <div className="container-page py-4 flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2.5 rounded-md text-sm font-medium hover:bg-accent"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <>
                <hr className="my-2" />
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    {t.nav.signIn}
                  </Button>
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
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Outer arc — semicircle top half */}
      <path d="M3.5 14.5 A9 9 0 0 1 20.5 14.5" />
      {/* Tick marks at 9 o'clock, 12 o'clock, 3 o'clock */}
      <line x1="3.5" y1="14.5" x2="5.5" y2="14.5" />
      <line x1="12" y1="5.5" x2="12" y2="7.5" />
      <line x1="20.5" y1="14.5" x2="18.5" y2="14.5" />
      {/* Needle — pointing upper-right (fast) */}
      <line x1="12" y1="14.5" x2="17.5" y2="8.5" strokeWidth="2.5" />
      {/* Centre pivot dot */}
      <circle cx="12" cy="14.5" r="1.5" fill="white" stroke="none" />
    </svg>
  );
}
