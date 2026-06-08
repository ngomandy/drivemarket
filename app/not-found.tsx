import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Car, Search, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-br from-muted/30 to-background">
      <div className="text-center max-w-md">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
              <Car className="h-12 w-12 text-primary" />
            </div>
            <div className="absolute -top-1 -right-1 h-8 w-8 rounded-full bg-destructive flex items-center justify-center text-white font-bold text-sm">
              !
            </div>
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-6xl font-bold text-primary mb-2">404</h1>
        <h2 className="text-2xl font-semibold mb-3">This page drove off</h2>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on the road.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
          <Link href="/">
            <Button size="lg" className="gap-2 w-full sm:w-auto">
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          </Link>
          <Link href="/vehicles">
            <Button variant="outline" size="lg" className="gap-2 w-full sm:w-auto">
              <Search className="h-4 w-4" />
              Browse Vehicles
            </Button>
          </Link>
        </div>

        {/* Quick links */}
        <div className="text-sm text-muted-foreground">
          <p className="mb-2 font-medium">Popular pages:</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {[
              { href: "/vehicles?listing_type=sale", label: "Cars for Sale" },
              { href: "/vehicles?listing_type=rent", label: "Cars for Rent" },
              { href: "/sell", label: "Sell Your Car" },
              { href: "/login", label: "Sign In" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-primary hover:underline"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
