import { Shield, Star, Headphones, BadgeCheck, TrendingUp, Lock } from "lucide-react";

const SIGNALS = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    description: "Every dealer and seller is vetted and verified before listing.",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950/30",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    description: "Bank-level encryption on all transactions via Stripe.",
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-950/30",
  },
  {
    icon: Star,
    title: "4.9★ Rated Service",
    description: "2.4 million buyers trust DriveMarket nationwide.",
    color: "text-amber-500",
    bg: "bg-amber-50 dark:bg-amber-950/30",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Real humans ready to help — chat, email, or phone.",
    color: "text-purple-500",
    bg: "bg-purple-50 dark:bg-purple-950/30",
  },
  {
    icon: TrendingUp,
    title: "Market Insights",
    description: "Real-time pricing data so you always get a fair deal.",
    color: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-950/30",
  },
  {
    icon: Lock,
    title: "Buyer Protection",
    description: "Our guarantee covers your purchase for 7 days after delivery.",
    color: "text-red-500",
    bg: "bg-red-50 dark:bg-red-950/30",
  },
];

export function TrustSignals() {
  return (
    <section className="py-16 container-page">
      <div className="text-center mb-12">
        <h2 className="section-heading">Why Buyers Choose DriveMarket</h2>
        <p className="text-muted-foreground mt-2 max-w-xl mx-auto">
          We&apos;ve built the most trusted vehicle marketplace in America.
          Here&apos;s what sets us apart.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {SIGNALS.map(({ icon: Icon, title, description, color, bg }) => (
          <div
            key={title}
            className="flex gap-4 p-5 rounded-xl border bg-card hover:shadow-card transition-shadow"
          >
            <div
              className={`shrink-0 flex h-11 w-11 items-center justify-center rounded-lg ${bg}`}
            >
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-1">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
