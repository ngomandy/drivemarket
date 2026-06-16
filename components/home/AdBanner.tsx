"use client";

interface AdBannerProps {
  variant?: "leaderboard" | "rectangle" | "billboard";
  className?: string;
}

export function AdBanner({ variant = "leaderboard", className = "" }: AdBannerProps) {
  const cfg: Record<string, { minH: string; label: string; dims: string }> = {
    leaderboard: { minH: "min-h-[90px]",  label: "ADVERTISEMENT", dims: "728 × 90" },
    rectangle:   { minH: "min-h-[250px]", label: "AD",            dims: "300 × 250" },
    billboard:   { minH: "min-h-[140px]", label: "ADVERTISEMENT", dims: "970 × 250" },
  };
  const { minH, label, dims } = cfg[variant];

  return (
    <div className={`w-full ${className}`}>
      <p className="text-[10px] text-muted-foreground/60 text-center mb-1 tracking-widest uppercase">
        {label}
      </p>
      <div
        className={`relative w-full ${minH} rounded-xl overflow-hidden group cursor-pointer`}
        style={{
          backgroundImage: "url('/ad-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/60 group-hover:from-black/50 group-hover:to-black/50 transition-all duration-300" />

        {/* Content */}
        <div className="relative z-10 h-full flex items-center justify-between px-6 py-4 gap-4">
          <div className="text-white">
            <p className="text-[10px] uppercase tracking-widest text-white/50 mb-1">Sponsored</p>
            <p className="font-bold text-lg sm:text-xl leading-tight drop-shadow">
              Find Your Perfect Drive
            </p>
            <p className="text-sm text-white/75 mt-0.5 hidden sm:block">
              Premium vehicles · Verified sellers · Best prices
            </p>
          </div>
          <div className="shrink-0 flex flex-col items-end gap-2">
            <a
              href="/vehicles"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "#0534FF" }}
            >
              Browse Now →
            </a>
            <p className="text-[10px] text-white/40">{dims} · Advertise with us</p>
          </div>
        </div>
      </div>
    </div>
  );
}
