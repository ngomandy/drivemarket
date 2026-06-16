"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, DollarSign, Users } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

const BENEFIT_ICONS = [DollarSign, TrendingUp, Users];

export function SellerCTA() {
  const { t } = useLocale();
  const sc = t.sellerCta;

  const BENEFITS = [
    { icon: BENEFIT_ICONS[0], text: sc.freeListings },
    { icon: BENEFIT_ICONS[1], text: sc.premiumPlacement },
    { icon: BENEFIT_ICONS[2], text: sc.reach2M },
  ];

  return (
    <section className="py-16">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 to-brand-600 px-8 py-14 text-center text-white">
          <div className="absolute top-0 right-0 h-72 w-72 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 h-48 w-48 rounded-full bg-white/5 translate-y-1/2 -translate-x-1/4" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium mb-4">
              {sc.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">{sc.title}</h2>
            <p className="text-white/75 text-lg max-w-xl mx-auto mb-8">{sc.subtitle}</p>

            <div className="flex flex-wrap justify-center gap-6 mb-8">
              {BENEFITS.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-orange-300" />
                  <span className="text-sm font-medium">{text}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/sell/new">
                <Button size="lg" className="bg-white text-brand-800 hover:bg-white/90 font-semibold gap-2">
                  {sc.listFree}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sell#advertising">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  {sc.viewPlans}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
