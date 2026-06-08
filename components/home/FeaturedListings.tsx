"use client";

import { useState } from "react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { ArrowRight } from "lucide-react";
import type { Vehicle } from "@/types";
import { useLocale } from "@/lib/i18n/context";

interface FeaturedListingsProps {
  featured: Vehicle[];
  forSale: Vehicle[];
  forRent: Vehicle[];
}

export function FeaturedListings({
  featured,
  forSale,
  forRent,
}: FeaturedListingsProps) {
  const { t } = useLocale();
  return (
    <section className="py-14 bg-muted/20">
      <div className="container-page">
        <Tabs defaultValue="featured">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="section-heading">{t.listings.title}</h2>
              <p className="text-muted-foreground mt-1">
                {t.listings.subtitle}
              </p>
            </div>
            <TabsList>
              <TabsTrigger value="featured">{t.listings.tabFeatured}</TabsTrigger>
              <TabsTrigger value="sale">{t.listings.tabSale}</TabsTrigger>
              <TabsTrigger value="rent">{t.listings.tabRent}</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="featured">
            <VehicleGrid vehicles={featured} noListingsLabel={t.listings.noListings} />
            <CTALink href="/vehicles?ad_tier=featured,premium" label={t.listings.viewAllFeatured} />
          </TabsContent>

          <TabsContent value="sale">
            <VehicleGrid vehicles={forSale} noListingsLabel={t.listings.noListings} />
            <CTALink href="/vehicles?listing_type=sale" label={t.listings.browseForSale} />
          </TabsContent>

          <TabsContent value="rent">
            <VehicleGrid vehicles={forRent} noListingsLabel={t.listings.noListings} />
            <CTALink href="/vehicles?listing_type=rent" label={t.listings.browseForRent} />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function VehicleGrid({ vehicles, noListingsLabel }: { vehicles: Vehicle[]; noListingsLabel: string }) {
  if (vehicles.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        {noListingsLabel}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {vehicles.map((v) => (
        <VehicleCard key={v.id} vehicle={v} />
      ))}
    </div>
  );
}

function CTALink({ href, label }: { href: string; label: string }) {
  return (
    <div className="text-center mt-8">
      <Link href={href}>
        <Button variant="outline" size="lg" className="gap-2">
          {label} <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
