import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SellPageTiers } from "@/components/seller/SellPageTiers";
import {
  CheckCircle, TrendingUp, Users, Shield, Camera, BarChart3,
  ArrowRight, Star, Clock, Globe,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Sell Your Car — DriveMarket",
  description: "List your vehicle for sale or rent. Reach millions of verified buyers. Free basic listings. Premium placement available.",
};

const STEPS = [
  { icon: Camera, title: "Create your listing", desc: "Add photos, specs, and pricing in under 5 minutes." },
  { icon: Globe, title: "Reach buyers", desc: "250,000+ active buyers see your listing immediately." },
  { icon: TrendingUp, title: "Boost visibility", desc: "Optional premium placement puts you at the top." },
  { icon: CheckCircle, title: "Close the deal", desc: "Communicate, negotiate, and hand over the keys." },
];

const WHY = [
  { icon: Users, title: "2.4M+ Buyers", desc: "The largest automotive audience in the country." },
  { icon: Shield, title: "Secure & Verified", desc: "All buyers are verified. Safe, scam-free environment." },
  { icon: BarChart3, title: "Real Analytics", desc: "See exactly who viewed your listing and when." },
  { icon: Star, title: "Top-Rated Support", desc: "4.9★ seller support. We're with you every step." },
  { icon: Clock, title: "Avg. 12 Days to Sell", desc: "Faster than any other platform on the market." },
  { icon: Globe, title: "List for Free", desc: "Basic listings cost nothing. Upgrade when you're ready." },
];

export default function SellPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white py-20 px-4">
        <div className="container-page text-center max-w-3xl mx-auto">
          <Badge className="mb-4 bg-white/15 text-white border-0 text-sm">
            🚗 Over 12,000 cars sold last month
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Sell Your Car
            <span className="block text-orange-400">Faster & Smarter</span>
          </h1>
          <p className="text-lg text-white/75 mb-8 leading-relaxed">
            List in minutes. Reach 2.4 million qualified buyers. Get the best
            price with zero hassle — free to start.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/sell/new">
              <Button size="lg" className="bg-white text-brand-800 hover:bg-white/90 font-bold gap-2 px-8">
                List Your Car — It&apos;s Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <a href="#plans">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                View Advertising Plans
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 container-page">
        <div className="text-center mb-12">
          <h2 className="section-heading">Sell in 4 Simple Steps</h2>
          <p className="text-muted-foreground mt-2">From listing to sold in as little as 12 days</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="relative text-center p-6 rounded-2xl border bg-card">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                {i + 1}
              </div>
              <div className="flex justify-center mb-3 mt-2">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
              </div>
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why DriveMarket */}
      <section className="py-16 bg-muted/30">
        <div className="container-page">
          <div className="text-center mb-12">
            <h2 className="section-heading">Why Sellers Choose DriveMarket</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 bg-card rounded-xl border p-5">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-0.5">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Advertising Plans */}
      <section id="plans" className="py-16 container-page">
        <div className="text-center mb-10">
          <h2 className="section-heading">Choose Your Plan</h2>
          <p className="text-muted-foreground mt-2">
            Start free, upgrade anytime. No subscription — pay once per listing.
          </p>
        </div>
        <SellPageTiers />
        <div className="text-center mt-8">
          <Link href="/sell/new">
            <Button size="lg" className="gap-2 px-10">
              Get Started — Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Testimonial strip */}
      <section className="py-12 bg-muted/30 border-y">
        <div className="container-page text-center">
          <p className="text-lg font-medium mb-2">
            &ldquo;Listed on Friday, sold by Sunday. DriveMarket is incredible.&rdquo;
          </p>
          <p className="text-sm text-muted-foreground">— Marcus T., sold a 2021 Tesla Model 3</p>
          <div className="flex justify-center gap-0.5 mt-2">
            {[1,2,3,4,5].map(i => (
              <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
