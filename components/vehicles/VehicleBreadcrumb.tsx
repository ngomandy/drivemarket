"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Vehicle } from "@/types";
import { useLocale } from "@/lib/i18n/context";

export function VehicleBreadcrumb({ vehicle }: { vehicle: Vehicle }) {
  const { t } = useLocale();
  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link href="/" className="hover:text-foreground transition-colors">{t.breadcrumb.home}</Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <Link href="/vehicles" className="hover:text-foreground transition-colors">{t.breadcrumb.vehicles}</Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <Link href={`/vehicles?make=${vehicle.make}`} className="hover:text-foreground transition-colors">
        {vehicle.make}
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-foreground font-medium truncate max-w-[200px]">
        {vehicle.year} {vehicle.make} {vehicle.model}
      </span>
    </nav>
  );
}
