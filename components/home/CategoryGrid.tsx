"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useLocale } from "@/lib/i18n/context";

const CATEGORY_BASES = [
  { key: "suvs",        href: "/vehicles?body_type=suv",         icon: "🚙", count: "42,000+", bg: "from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30",       border: "border-blue-100 dark:border-blue-900/40"   },
  { key: "sedans",      href: "/vehicles?body_type=sedan",        icon: "🚗", count: "38,000+", bg: "from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/30", border: "border-purple-100 dark:border-purple-900/40" },
  { key: "trucks",      href: "/vehicles?body_type=truck",        icon: "🛻", count: "29,000+", bg: "from-orange-50 to-orange-100 dark:from-orange-950/30 dark:to-orange-900/30", border: "border-orange-100 dark:border-orange-900/40" },
  { key: "electric",    href: "/vehicles?fuel_type=electric",     icon: "⚡", count: "15,000+", bg: "from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30",     border: "border-green-100 dark:border-green-900/40"  },
  { key: "luxury",      href: "/vehicles?sort=price_desc",        icon: "💎", count: "18,000+", bg: "from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/30",     border: "border-amber-100 dark:border-amber-900/40"  },
  { key: "coupe",       href: "/vehicles?body_type=coupe",        icon: "🏎️", count: "9,000+",  bg: "from-red-50 to-red-100 dark:from-red-950/30 dark:to-red-900/30",           border: "border-red-100 dark:border-red-900/40"      },
  { key: "minivans",    href: "/vehicles?body_type=minivan",      icon: "🚐", count: "7,500+",  bg: "from-teal-50 to-teal-100 dark:from-teal-950/30 dark:to-teal-900/30",       border: "border-teal-100 dark:border-teal-900/40"    },
  { key: "convertible", href: "/vehicles?body_type=convertible",  icon: "🌞", count: "5,200+",  bg: "from-pink-50 to-pink-100 dark:from-pink-950/30 dark:to-pink-900/30",       border: "border-pink-100 dark:border-pink-900/40"    },
] as const;

export function CategoryGrid() {
  const { t } = useLocale();
  const cg = t.categoryGrid;

  const CATEGORIES = CATEGORY_BASES.map((c) => ({
    ...c,
    label: cg[c.key],
  }));

  return (
    <section className="py-14 container-page">
      <div className="mb-8">
        <h2 className="section-heading">{t.categories.title}</h2>
        <p className="text-muted-foreground mt-1">{t.categories.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {CATEGORIES.map((cat, i) => (
          <motion.div
            key={cat.key}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
          >
            <Link
              href={cat.href}
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl border p-6 text-center transition-all duration-200 hover:shadow-card-hover hover:-translate-y-1 bg-gradient-to-br ${cat.bg} ${cat.border}`}
            >
              <span className="text-4xl">{cat.icon}</span>
              <div>
                <div className="font-semibold text-sm">{cat.label}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{cat.count}</div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
