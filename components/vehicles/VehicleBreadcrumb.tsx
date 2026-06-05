import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Vehicle } from "@/types";

export function VehicleBreadcrumb({ vehicle }: { vehicle: Vehicle }) {
  return (
    <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <Link href="/vehicles" className="hover:text-foreground transition-colors">Vehicles</Link>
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
