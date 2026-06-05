import type { Metadata } from "next";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedListings } from "@/components/home/FeaturedListings";
import { TrustSignals } from "@/components/home/TrustSignals";
import { HowItWorks } from "@/components/home/HowItWorks";
import { SellerCTA } from "@/components/home/SellerCTA";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "DriveMarket — Buy, Sell & Rent Cars",
  description:
    "Find your perfect car among thousands of listings. Buy, sell, or rent with confidence on DriveMarket.",
};

async function getFeaturedVehicles() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vehicles")
    .select(
      `*, seller:profiles(full_name, avatar_url, is_verified, business_name),
       images:vehicle_images(url, is_primary, sort_order)`
    )
    .eq("status", "active")
    .in("ad_tier", ["featured", "premium"])
    .order("ad_tier", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(8);
  return data ?? [];
}

async function getRecentForSale() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vehicles")
    .select(
      `*, seller:profiles(full_name, avatar_url, is_verified),
       images:vehicle_images(url, is_primary, sort_order)`
    )
    .eq("status", "active")
    .in("listing_type", ["sale", "both"])
    .order("listed_at", { ascending: false })
    .limit(8);
  return data ?? [];
}

async function getRecentForRent() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vehicles")
    .select(
      `*, seller:profiles(full_name, avatar_url, is_verified),
       images:vehicle_images(url, is_primary, sort_order)`
    )
    .eq("status", "active")
    .in("listing_type", ["rent", "both"])
    .order("listed_at", { ascending: false })
    .limit(8);
  return data ?? [];
}

export default async function HomePage() {
  const [featured, forSale, forRent] = await Promise.all([
    getFeaturedVehicles(),
    getRecentForSale(),
    getRecentForRent(),
  ]);

  return (
    <>
      <HeroSection />
      <CategoryGrid />
      <FeaturedListings
        featured={featured}
        forSale={forSale}
        forRent={forRent}
      />
      <HowItWorks />
      <TrustSignals />
      <SellerCTA />
    </>
  );
}
