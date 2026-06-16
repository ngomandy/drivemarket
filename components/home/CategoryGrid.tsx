"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/context";

const CATEGORY_BASES = [
  { key: "suvs",        href: "/vehicles?body_type=suv",        count: "42,000+", icon: "🚙" },
  { key: "sedans",      href: "/vehicles?body_type=sedan",       count: "38,000+", icon: "🚗" },
  { key: "trucks",      href: "/vehicles?body_type=truck",       count: "29,000+", icon: "🛻" },
  { key: "electric",    href: "/vehicles?fuel_type=electric",    count: "15,000+", icon: "⚡" },
  { key: "luxury",      href: "/vehicles?sort=price_desc",       count: "18,000+", icon: "💎" },
  { key: "coupe",       href: "/vehicles?body_type=coupe",       count: "9,000+",  icon: "🏎️" },
  { key: "minivans",    href: "/vehicles?body_type=minivan",     count: "7,500+",  icon: "🚐" },
  { key: "convertible", href: "/vehicles?body_type=convertible", count: "5,200+",  icon: "🌞" },
] as const;

export function CategoryGrid() {
  const { t } = useLocale();
  const cg = t.categoryGrid;

  const CATEGORIES = CATEGORY_BASES.map((c) => ({
    ...c,
    label: cg[c.key],
  }));

  return (
    <section className="py-10 border-b bg-white">
      <div className="container-page">
        <h2 className="text-lg font-bold text-gray-900 mb-5">{t.categories.title}</h2>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              href={cat.href}
              className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-[#eef2ff] hover:border-blue-200 transition-all text-center group"
            >
              <span className="text-3xl">{cat.icon}</span>
              <div>
                <div className="font-semibold text-xs text-gray-800 group-hover:text-[#0534FF] transition-colors">{cat.label}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">{cat.count}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
