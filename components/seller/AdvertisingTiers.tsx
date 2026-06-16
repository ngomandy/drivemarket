"use client";

import { Check, Zap, Star, Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/formatters";
import { AD_PLANS } from "@/types";
import type { AdTier } from "@/types";
import { useLocale } from "@/lib/i18n/context";

interface AdvertisingTiersProps {
  selected: AdTier;
  onSelect: (tier: AdTier) => void;
}

const ICONS = {
  basic: Zap,
  featured: Star,
  premium: Crown,
};

const COLORS = {
  basic: {
    border: "border-border",
    selected: "border-gray-400 bg-gray-50 dark:bg-gray-950/30",
    badge: "bg-gray-100 text-gray-700",
    icon: "text-gray-500 bg-gray-100",
    check: "text-gray-500",
  },
  featured: {
    border: "border-border",
    selected: "border-blue-500 bg-blue-50 dark:bg-blue-950/20",
    badge: "bg-blue-100 text-blue-700",
    icon: "text-blue-600 bg-blue-100",
    check: "text-blue-600",
  },
  premium: {
    border: "border-border",
    selected: "border-amber-500 bg-amber-50 dark:bg-amber-950/20",
    badge: "bg-amber-100 text-amber-700",
    icon: "text-amber-600 bg-amber-100",
    check: "text-amber-600",
  },
};

export function AdvertisingTiers({ selected, onSelect }: AdvertisingTiersProps) {
  const { t } = useLocale();
  const at = t.advertisingTiers;

  const TRANSLATED_FEATURES: Record<AdTier, string[]> = {
    basic: at.basicFeatures,
    featured: at.featuredFeatures,
    premium: at.premiumFeatures,
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-bold">{at.title}</h2>
        <p className="text-muted-foreground mt-1 text-sm">{at.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {AD_PLANS.map((plan) => {
          const Icon = ICONS[plan.tier];
          const colors = COLORS[plan.tier];
          const isSelected = selected === plan.tier;
          const features = TRANSLATED_FEATURES[plan.tier];

          return (
            <button
              key={plan.tier}
              type="button"
              onClick={() => onSelect(plan.tier)}
              className={cn(
                "relative flex flex-col rounded-xl border-2 p-5 text-left transition-all",
                isSelected ? colors.selected : `${colors.border} hover:bg-muted/50`
              )}
            >
              {plan.tier === "featured" && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  <Badge className="bg-blue-500 text-white text-xs">{at.popular}</Badge>
                </div>
              )}

              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg mb-3 ${colors.icon}`}>
                <Icon className="h-5 w-5" />
              </div>

              <div className="mb-1">
                <h3 className="font-bold text-lg">{plan.name}</h3>
                {plan.price === 0 ? (
                  <p className="text-2xl font-bold">{at.free}</p>
                ) : (
                  <p className="text-2xl font-bold">
                    {plan.price.toLocaleString("fr-CM")} XAF
                    <span className="text-sm font-normal text-muted-foreground">{at.perDays}</span>
                  </p>
                )}
              </div>

              <ul className="space-y-2 mt-3 flex-1">
                {features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className={`h-4 w-4 shrink-0 ${colors.check}`} />
                    {feature}
                  </li>
                ))}
              </ul>

              {isSelected && (
                <div className="mt-4 pt-3 border-t text-center text-sm font-semibold text-primary">
                  {at.selected}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground text-center mt-4">{at.disclaimer}</p>
    </div>
  );
}
