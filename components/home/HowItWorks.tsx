"use client";

import { Search, Car, CreditCard, Key } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

const BUY_ICONS = [Search, Car, CreditCard, Key];
const RENT_ICONS = [Search, CreditCard, Key, Car];

export function HowItWorks() {
  const { t } = useLocale();

  const buySteps = t.howItWorks.buySteps.map((s, i) => ({ icon: BUY_ICONS[i], ...s }));
  const rentSteps = t.howItWorks.rentSteps.map((s, i) => ({ icon: RENT_ICONS[i], ...s }));

  return (
    <section className="py-16 bg-muted/30">
      <div className="container-page">
        <div className="text-center mb-12">
          <h2 className="section-heading">{t.howItWorks.title}</h2>
          <p className="text-muted-foreground mt-2">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          <StepsCard title={t.howItWorks.buyingTitle} steps={buySteps} accent="blue" stepLabel={t.howItWorks.step} />
          <StepsCard title={t.howItWorks.rentingTitle} steps={rentSteps} accent="orange" stepLabel={t.howItWorks.step} />
        </div>
      </div>
    </section>
  );
}

function StepsCard({
  title,
  steps,
  accent,
  stepLabel,
}: {
  title: string;
  steps: { icon: React.FC<{ className?: string }>; title: string; description: string }[];
  accent: "blue" | "orange";
  stepLabel: string;
}) {
  const accentClasses = {
    blue: {
      dot: "bg-blue-500",
      icon: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
      line: "bg-blue-100 dark:bg-blue-900/30",
    },
    orange: {
      dot: "bg-orange-500",
      icon: "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400",
      line: "bg-orange-100 dark:bg-orange-900/30",
    },
  }[accent];

  return (
    <div className="bg-card rounded-2xl border p-6">
      <h3 className="font-bold text-lg mb-6">{title}</h3>
      <div className="space-y-5">
        {steps.map(({ icon: Icon, title, description }, i) => (
          <div key={title} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClasses.icon}`}>
                <Icon className="h-5 w-5" />
              </div>
              {i < steps.length - 1 && (
                <div className={`w-0.5 flex-1 mt-2 ${accentClasses.line}`} />
              )}
            </div>
            <div className="pb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={`h-2 w-2 rounded-full ${accentClasses.dot}`} />
                <h4 className="font-semibold text-sm">
                  {stepLabel} {i + 1}: {title}
                </h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
