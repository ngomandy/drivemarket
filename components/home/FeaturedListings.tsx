"use client";

import { useState } from "react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { ArrowRight } from "lucide-react";
import type { Vehicle } from "@/types";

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
  return (
    <section className="py-14 bg-muted/20">
      <div className="container-page">
        <Tabs defaultValue="featured">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="section-heading">Vehicle Listings</h2>
              <p className="text-muted-foreground mt-1">
                Handpicked vehicles updated daily
              </p>
            </div>
            <TabsList>
              <TabsTrigger value="featured">✨ Featured</TabsTrigger>
              <TabsTrigger value="sale">For Sale</TabsTrigger>
              <TabsTrigger value="rent">For Rent</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="featured">
            <VehicleGrid vehicles={featured} />
            <CTALink href="/vehicles?ad_tier=featured,premium" label="View all featured listings" />
          </TabsContent>

          <TabsContent value="sale">
            <VehicleGrid vehicles={forSale} />
            <CTALink href="/vehicles?listing_type=sale" label="Browse all cars for sale" />
          </TabsContent>

          <TabsContent value="rent">
            <VehicleGrid vehicles={forRent} />
            <CTALink href="/vehicles?listing_type=rent" label="Browse all rental cars" />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function VehicleGrid({ vehicles }: { vehicles: Vehicle[] }) {
  if (vehicles.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        No listings available yet.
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
