"use client";

import { Shield, Star, Headphones, BadgeCheck, TrendingUp, Lock } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

const SIGNAL_ICONS = [
  { icon: BadgeCheck, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/30" },
  { icon: Shield, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/30" },
  { icon: Star, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/30" },
  { icon: Headphones, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/30" },
  { icon: TrendingUp, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-950/30" },
  { icon: Lock, color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/30" },
];

export function TrustSignals() {
  const { t } = useLocale();
  const ts = t.trustSignals;

  const SIGNALS = [
    { title: ts.verifiedSellersTitle, description: ts.verifiedSellersDesc },
    { title: ts.securePaymentsTitle, description: ts.securePaymentsDesc },
    { title: ts.ratedServiceTitle, description: ts.ratedServiceDesc },
    { title: ts.supportTitle, description: ts.supportDesc },
    { title: ts.insightsTitle, description: ts.insightsDesc },
    { title: ts.buyerProtectionTitle, description: ts.buyerProtectionDesc },
  ];

  return (
    <section className="py-16 container-page">
      <div className="text-center mb-12">
        <h2 className="section-heading">{ts.heading}</h2>
        <p className="text-muted-foreground mt-2 max-w-xl mx-auto">{ts.subheading}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SIGNALS.map(({ title, description }, idx) => {
          const { icon: Icon, color, bg } = SIGNAL_ICONS[idx];
          return (
            <div
              key={title}
              className="flex gap-4 p-5 rounded-xl border bg-card hover:shadow-card transition-shadow"
            >
              <div className={`shrink-0 flex h-11 w-11 items-center justify-center rounded-lg ${bg}`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <div>
                <h3 className="font-semibold text-sm mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
