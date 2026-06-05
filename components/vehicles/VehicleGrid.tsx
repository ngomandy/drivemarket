"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VehicleCard } from "./VehicleCard";
import { VehicleSkeleton } from "./VehicleSkeleton";
import type { Vehicle, VehicleSearchFilters } from "@/types";

interface VehicleGridProps {
  vehicles: Vehicle[];
  total: number;
  filters: VehicleSearchFilters;
  isLoading?: boolean;
}

export function VehicleGrid({
  vehicles,
  total,
  filters,
  isLoading,
}: VehicleGridProps) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const currentPage = filters.page ?? 1;
  const perPage = filters.per_page ?? 24;
  const totalPages = Math.ceil(total / perPage);
  const start = (currentPage - 1) * perPage + 1;
  const end = Math.min(currentPage * perPage, total);

  const goToPage = (page: number) => {
    const sp = new URLSearchParams(window.location.search);
    sp.set("page", String(page));
    router.push(`/vehicles?${sp.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-muted-foreground">
          {isLoading ? (
            "Searching..."
          ) : total === 0 ? (
            "No vehicles found"
          ) : (
            <>
              <span className="font-semibold text-foreground">
                {total.toLocaleString()}
              </span>{" "}
              vehicles found
              {total > perPage && (
                <> · Showing {start}–{end}</>
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-1 border rounded-lg p-0.5">
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon"
            className="h-7 w-7"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon"
            className="h-7 w-7"
            onClick={() => setViewMode("list")}
            aria-label="List view"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Grid / List */}
      {isLoading ? (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
              : "space-y-3"
          }
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <VehicleSkeleton key={i} variant={viewMode} />
          ))}
        </div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-24 border rounded-xl">
          <span className="text-5xl">🚗</span>
          <h3 className="mt-4 font-semibold text-lg">No vehicles found</h3>
          <p className="text-muted-foreground mt-1 text-sm max-w-sm mx-auto">
            Try adjusting your filters or search terms to find more results.
          </p>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
              : "space-y-3"
          }
        >
          {vehicles.map((v) => (
            <VehicleCard key={v.id} vehicle={v} variant={viewMode} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
          >
            Previous
          </Button>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const page = i + 1;
              return (
                <Button
                  key={page}
                  variant={page === currentPage ? "default" : "outline"}
                  size="sm"
                  className="w-9"
                  onClick={() => goToPage(page)}
                >
                  {page}
                </Button>
              );
            })}
            {totalPages > 7 && <span className="px-2 self-center text-muted-foreground">…</span>}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => goToPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
