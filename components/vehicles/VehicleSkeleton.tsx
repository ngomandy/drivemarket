import { cn } from "@/lib/utils/formatters";

interface VehicleSkeletonProps {
  variant?: "grid" | "list";
}

export function VehicleSkeleton({ variant = "grid" }: VehicleSkeletonProps) {
  if (variant === "list") {
    return (
      <div className="flex gap-4 bg-card rounded-xl border p-4">
        <div className="h-36 w-52 shrink-0 rounded-lg bg-muted animate-pulse" />
        <div className="flex-1 space-y-3">
          <div className="h-5 bg-muted rounded animate-pulse w-3/4" />
          <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
          <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
          <div className="h-7 bg-muted rounded animate-pulse w-1/3" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border overflow-hidden">
      <div className="aspect-[4/3] bg-muted animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-6 bg-muted rounded animate-pulse w-1/2" />
        <div className="h-5 bg-muted rounded animate-pulse w-3/4" />
        <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
        <div className="h-px bg-muted" />
        <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
      </div>
    </div>
  );
}
