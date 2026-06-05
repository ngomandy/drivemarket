"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { VehicleFilters } from "./VehicleFilters";
import type { VehicleSearchFilters, VehicleSortOption } from "@/types";

const SORT_OPTIONS: { value: VehicleSortOption; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "year_desc", label: "Year: Newest" },
  { value: "mileage_asc", label: "Lowest Mileage" },
];

interface SearchBarProps {
  initialFilters: VehicleSearchFilters;
}

export function SearchBar({ initialFilters }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialFilters.query ?? "");

  const updateSort = (sort: string) => {
    const sp = new URLSearchParams(window.location.search);
    sp.set("sort", sort);
    router.push(`/vehicles?${sp.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams(window.location.search);
    if (query) sp.set("q", query);
    else sp.delete("q");
    router.push(`/vehicles?${sp.toString()}`);
  };

  return (
    <div className="flex gap-2">
      <form onSubmit={handleSearch} className="flex flex-1 gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by make, model, or keyword..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 h-10"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button type="submit" size="default">
          Search
        </Button>
      </form>

      <Select
        value={initialFilters.sort ?? "newest"}
        onValueChange={updateSort}
      >
        <SelectTrigger className="w-[180px] h-10 hidden sm:flex">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Mobile Filters Sheet */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="h-10 w-10 lg:hidden">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[320px] overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <VehicleFilters />
        </SheetContent>
      </Sheet>
    </div>
  );
}
