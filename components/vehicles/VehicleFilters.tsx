"use client";

import { useState } from "react";
import { useSearchStore } from "@/store/searchStore";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { X, SlidersHorizontal } from "lucide-react";
import { formatPrice } from "@/lib/utils/formatters";
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  CONDITIONS,
  POPULAR_MAKES,
} from "@/types";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => CURRENT_YEAR - i);

export function VehicleFilters({ className }: { className?: string }) {
  const { filters, setFilters, resetFilters } = useSearchStore();

  const activeFilterCount = [
    filters.make?.length,
    filters.body_type?.length,
    filters.fuel_type?.length,
    filters.transmission?.length,
    filters.condition?.length,
    filters.price_min || filters.price_max ? 1 : 0,
    filters.year_min || filters.year_max ? 1 : 0,
    filters.mileage_max ? 1 : 0,
  ].filter(Boolean).length;

  const toggleArrayFilter = <K extends "make" | "body_type" | "fuel_type" | "transmission" | "condition">(
    key: K,
    value: string
  ) => {
    const current = (filters[key] as string[] | undefined) ?? [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setFilters({ [key]: next.length > 0 ? next : undefined } as never);
  };

  return (
    <aside className={className}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          <h2 className="font-semibold">Filters</h2>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs h-7">
            <X className="h-3.5 w-3.5 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      <Accordion
        type="multiple"
        defaultValue={["type", "price", "make", "body", "year"]}
        className="space-y-1"
      >
        {/* Listing Type */}
        <AccordionItem value="type" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">Listing Type</AccordionTrigger>
          <AccordionContent className="pb-3 space-y-2">
            {(["all", "sale", "rent"] as const).map((type) => (
              <label key={type} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="listing_type"
                  checked={(filters.listing_type ?? "all") === type}
                  onChange={() => setFilters({ listing_type: type })}
                  className="accent-primary"
                />
                <span className="text-sm capitalize">
                  {type === "all" ? "All Types" : type === "sale" ? "For Sale" : "For Rent"}
                </span>
              </label>
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Price Range */}
        <AccordionItem value="price" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">
            Price Range
            {(filters.price_min || filters.price_max) && (
              <span className="ml-auto mr-2 text-xs text-primary font-normal">
                {filters.price_min ? formatPrice(filters.price_min) : "$0"} –{" "}
                {filters.price_max ? formatPrice(filters.price_max) : "Any"}
              </span>
            )}
          </AccordionTrigger>
          <AccordionContent className="pb-4">
            <div className="flex gap-2 mb-3">
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground mb-1 block">Min</Label>
                <Input
                  type="number"
                  placeholder="$0"
                  value={filters.price_min ?? ""}
                  onChange={(e) => setFilters({ price_min: e.target.value ? Number(e.target.value) : undefined })}
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground mb-1 block">Max</Label>
                <Input
                  type="number"
                  placeholder="Any"
                  value={filters.price_max ?? ""}
                  onChange={(e) => setFilters({ price_max: e.target.value ? Number(e.target.value) : undefined })}
                  className="h-8 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[10000, 20000, 35000, 50000, 75000, 100000].map((p) => (
                <button
                  key={p}
                  onClick={() => setFilters({ price_max: p })}
                  className="text-xs px-2 py-1 rounded-full border hover:bg-accent transition-colors"
                >
                  Under {formatPrice(p, true)}
                </button>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Make */}
        <AccordionItem value="make" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">
            Make
            {filters.make?.length ? (
              <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                {filters.make.length}
              </Badge>
            ) : null}
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
              {POPULAR_MAKES.map((make) => (
                <label key={make} className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={filters.make?.includes(make) ?? false}
                    onCheckedChange={() => toggleArrayFilter("make", make)}
                  />
                  <span className="text-sm">{make}</span>
                </label>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Body Type */}
        <AccordionItem value="body" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">
            Body Type
            {filters.body_type?.length ? (
              <Badge variant="secondary" className="ml-auto mr-2 h-5 px-1.5 text-xs">
                {filters.body_type.length}
              </Badge>
            ) : null}
          </AccordionTrigger>
          <AccordionContent className="pb-3 space-y-2">
            {BODY_TYPES.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.body_type?.includes(value as never) ?? false}
                  onCheckedChange={() => toggleArrayFilter("body_type", value)}
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Year */}
        <AccordionItem value="year" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">Year</AccordionTrigger>
          <AccordionContent className="pb-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground mb-1 block">From</Label>
                <select
                  value={filters.year_min ?? ""}
                  onChange={(e) => setFilters({ year_min: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full h-8 text-sm rounded-md border bg-background px-2"
                >
                  <option value="">Any</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <Label className="text-xs text-muted-foreground mb-1 block">To</Label>
                <select
                  value={filters.year_max ?? ""}
                  onChange={(e) => setFilters({ year_max: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full h-8 text-sm rounded-md border bg-background px-2"
                >
                  <option value="">Any</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Mileage */}
        <AccordionItem value="mileage" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">Max Mileage</AccordionTrigger>
          <AccordionContent className="pb-3 space-y-2">
            {[10000, 25000, 50000, 75000, 100000, 150000].map((m) => (
              <label key={m} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="mileage"
                  checked={filters.mileage_max === m}
                  onChange={() => setFilters({ mileage_max: m })}
                  className="accent-primary"
                />
                <span className="text-sm">Under {m.toLocaleString()} mi</span>
              </label>
            ))}
            {filters.mileage_max && (
              <button
                onClick={() => setFilters({ mileage_max: undefined })}
                className="text-xs text-primary hover:underline"
              >
                Clear
              </button>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* Fuel Type */}
        <AccordionItem value="fuel" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">Fuel Type</AccordionTrigger>
          <AccordionContent className="pb-3 space-y-2">
            {FUEL_TYPES.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.fuel_type?.includes(value as never) ?? false}
                  onCheckedChange={() => toggleArrayFilter("fuel_type", value)}
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Transmission */}
        <AccordionItem value="transmission" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">Transmission</AccordionTrigger>
          <AccordionContent className="pb-3 space-y-2">
            {TRANSMISSIONS.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.transmission?.includes(value as never) ?? false}
                  onCheckedChange={() => toggleArrayFilter("transmission", value)}
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </AccordionContent>
        </AccordionItem>

        {/* Condition */}
        <AccordionItem value="condition" className="border rounded-lg px-3">
          <AccordionTrigger className="text-sm py-3">Condition</AccordionTrigger>
          <AccordionContent className="pb-3 space-y-2">
            {CONDITIONS.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={filters.condition?.includes(value as never) ?? false}
                  onCheckedChange={() => toggleArrayFilter("condition", value)}
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </aside>
  );
}
