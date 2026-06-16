"use client";

import Link from "next/link";
import { Twitter, Instagram, Facebook, Youtube } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

const SOCIAL_LINKS = [
  { href: "#", Icon: Twitter, label: "Twitter" },
  { href: "#", Icon: Instagram, label: "Instagram" },
  { href: "#", Icon: Facebook, label: "Facebook" },
  { href: "#", Icon: Youtube, label: "YouTube" },
];

export function Footer() {
  const { t } = useLocale();
  const ft = t.footer;

  const FOOTER_LINKS = {
    [ft.buyRentHeading]: [
      { href: "/vehicles?listing_type=sale", label: ft.browseCars },
      { href: "/vehicles?listing_type=rent", label: ft.rentACar },
      { href: "/vehicles?body_type=electric", label: ft.electricVehicles },
      { href: "/vehicles?body_type=suv", label: ft.suvs },
      { href: "/vehicles?body_type=truck", label: ft.trucks },
      { href: "/vehicles?condition=new", label: ft.newCars },
    ],
    [ft.sellHeading]: [
      { href: "/sell", label: ft.sellYourCar },
      { href: "/sell/new", label: ft.postListing },
      { href: "/dashboard/seller", label: ft.sellerDashboard },
      { href: "/sell#advertising", label: ft.advertisingPlans },
      { href: "/sell#dealer", label: ft.dealerSolutions },
    ],
    [ft.companyHeading]: [
      { href: "/about", label: ft.about },
      { href: "/careers", label: ft.careers },
      { href: "/press", label: ft.press },
      { href: "/blog", label: ft.blog },
      { href: "/contact", label: ft.contact },
    ],
    [ft.supportHeading]: [
      { href: "/help", label: ft.helpCenter },
      { href: "/safety", label: ft.safetyTips },
      { href: "/trust", label: ft.trust },
      { href: "/privacy", label: ft.privacy },
      { href: "/terms", label: ft.terms },
    ],
  };

  return (
    <footer className="border-t bg-muted/30">
      <div className="container-page py-12 lg:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: "#0534FF" }}
              >
                <FooterSpeedometerIcon />
              </div>
              <span className="font-black text-lg tracking-widest uppercase">
                Drive<span style={{ color: "#0534FF" }}>Market</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {ft.tagline}
            </p>
            <div className="flex gap-3 mt-4">
              {SOCIAL_LINKS.map(({ href, Icon, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border hover:bg-accent transition-colors"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-semibold text-sm mb-3">{category}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} DriveMarket, Inc. {ft.allRightsReserved}
          </p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              {ft.privacyShort}
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              {ft.termsShort}
            </Link>
            <Link href="/sitemap.xml" className="hover:text-foreground transition-colors">
              {ft.sitemap}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterSpeedometerIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 14.5 A9 9 0 0 1 20.5 14.5" />
      <line x1="3.5" y1="14.5" x2="5.5" y2="14.5" />
      <line x1="12" y1="5.5" x2="12" y2="7.5" />
      <line x1="20.5" y1="14.5" x2="18.5" y2="14.5" />
      <line x1="12" y1="14.5" x2="17.5" y2="8.5" strokeWidth="2.5" />
      <circle cx="12" cy="14.5" r="1.5" fill="white" stroke="none" />
    </svg>
  );
}
