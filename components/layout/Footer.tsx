import Link from "next/link";
import { Twitter, Instagram, Facebook, Youtube } from "lucide-react";

const FOOTER_LINKS = {
  "Buy & Rent": [
    { href: "/vehicles?listing_type=sale", label: "Browse Cars for Sale" },
    { href: "/vehicles?listing_type=rent", label: "Rent a Car" },
    { href: "/vehicles?body_type=electric", label: "Electric Vehicles" },
    { href: "/vehicles?body_type=suv", label: "SUVs" },
    { href: "/vehicles?body_type=truck", label: "Trucks" },
    { href: "/vehicles?condition=new", label: "New Cars" },
  ],
  Sell: [
    { href: "/sell", label: "Sell Your Car" },
    { href: "/sell/new", label: "Post a Listing" },
    { href: "/dashboard/seller", label: "Seller Dashboard" },
    { href: "/sell#advertising", label: "Advertising Plans" },
    { href: "/sell#dealer", label: "Dealer Solutions" },
  ],
  Company: [
    { href: "/about", label: "About DriveMarket" },
    { href: "/careers", label: "Careers" },
    { href: "/press", label: "Press" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Contact Us" },
  ],
  Support: [
    { href: "/help", label: "Help Center" },
    { href: "/safety", label: "Safety Tips" },
    { href: "/trust", label: "Trust & Verification" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
  ],
};

const SOCIAL_LINKS = [
  { href: "#", Icon: Twitter, label: "Twitter" },
  { href: "#", Icon: Instagram, label: "Instagram" },
  { href: "#", Icon: Facebook, label: "Facebook" },
  { href: "#", Icon: Youtube, label: "YouTube" },
];

export function Footer() {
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
              The premium marketplace for buying, selling, and renting vehicles.
              Trusted by millions of car buyers and sellers.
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
            &copy; {new Date().getFullYear()} DriveMarket, Inc. All rights
            reserved.
          </p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="/sitemap.xml" className="hover:text-foreground transition-colors">
              Sitemap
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
