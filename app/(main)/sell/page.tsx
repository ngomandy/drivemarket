import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SellPageTiers } from "@/components/seller/SellPageTiers";
import { getTranslations } from "@/lib/i18n/server";
import {
  CheckCircle, TrendingUp, Users, Shield, Camera, BarChart3,
  ArrowRight, Star, Clock, Globe,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Sell Your Car — DriveMarket",
  description: "List your vehicle for sale or rent. Reach millions of verified buyers. Free basic listings. Premium placement available.",
};

export default async function SellPage() {
  const { t } = await getTranslations();
  const sp = t.sellPage;

  const STEPS = [
    { icon: Camera, title: sp.step1Title, desc: sp.step1Desc },
    { icon: Globe, title: sp.step2Title, desc: sp.step2Desc },
    { icon: TrendingUp, title: sp.step3Title, desc: sp.step3Desc },
    { icon: CheckCircle, title: sp.step4Title, desc: sp.step4Desc },
  ];

  const WHY = [
    { icon: Users, title: sp.why1Title, desc: sp.why1Desc },
    { icon: Shield, title: sp.why2Title, desc: sp.why2Desc },
    { icon: BarChart3, title: sp.why3Title, desc: sp.why3Desc },
    { icon: Star, title: sp.why4Title, desc: sp.why4Desc },
    { icon: Clock, title: sp.why5Title, desc: sp.why5Desc },
    { icon: Globe, title: sp.why6Title, desc: sp.why6Desc },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white py-20 px-4">
        <div className="container-page text-center max-w-3xl mx-auto">
          <Badge className="mb-4 bg-white/15 text-white border-0 text-sm">
            {sp.badge}
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            {sp.heroTitle1}
            <span className="block text-orange-400">{sp.heroTitle2}</span>
          </h1>
          <p className="text-lg text-white/75 mb-8 leading-relaxed">{sp.heroSubtitle}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/sell/new">
              <Button size="lg" className="bg-white text-brand-800 hover:bg-white/90 font-bold gap-2 px-8">
                {sp.listFree}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <a href="#plans">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                {sp.viewPlans}
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 container-page">
        <div className="text-center mb-12">
          <h2 className="section-heading">{sp.stepsTitle}</h2>
          <p className="text-muted-foreground mt-2">{sp.stepsSubtitle}</p>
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
            <h2 className="section-heading">{sp.whyTitle}</h2>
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
          <h2 className="section-heading">{sp.plansTitle}</h2>
          <p className="text-muted-foreground mt-2">{sp.plansSubtitle}</p>
        </div>
        <SellPageTiers />
        <div className="text-center mt-8">
          <Link href="/sell/new">
            <Button size="lg" className="gap-2 px-10">
              {sp.getStarted}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Testimonial strip */}
      <section className="py-12 bg-muted/30 border-y">
        <div className="container-page text-center">
          <p className="text-lg font-medium mb-2">&ldquo;{sp.testimonial}&rdquo;</p>
          <p className="text-sm text-muted-foreground">{sp.testimonialAuthor}</p>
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
