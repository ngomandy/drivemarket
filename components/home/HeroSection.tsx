"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils/formatters";
import { POPULAR_MAKES } from "@/types";

const POPULAR_MODELS: Record<string, string[]> = {
  Toyota: ["Camry", "RAV4", "Corolla", "Tacoma", "Highlander"],
  Honda: ["Civic", "Accord", "CR-V", "Pilot", "HR-V"],
  Ford: ["F-150", "Mustang", "Explorer", "Escape", "Edge"],
  Chevrolet: ["Silverado", "Equinox", "Malibu", "Traverse", "Camaro"],
  BMW: ["3 Series", "5 Series", "X3", "X5", "7 Series"],
  Tesla: ["Model 3", "Model Y", "Model S", "Model X"],
};

const STATS = [
  { value: "250K+", label: "Active Listings" },
  { value: "98%", label: "Satisfaction Rate" },
  { value: "2.4M+", label: "Happy Buyers" },
  { value: "$0", label: "Buyer Fees" },
];

export function HeroSection() {
  const router = useRouter();
  const [mode, setMode] = useState<"buy" | "rent">("buy");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [zip, setZip] = useState("");

  const handleSearch = () => {
    const params = new URLSearchParams();
    params.set("listing_type", mode === "buy" ? "sale" : "rent");
    if (make && make !== "any") params.set("make", make);
    if (model && model !== "any") params.set("model", model);
    if (zip) params.set("zip_code", zip);
    router.push(`/vehicles?${params.toString()}`);
  };

  const availableModels = make ? POPULAR_MODELS[make] ?? [] : [];

  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Hero car image overlay */}
      <div className="absolute right-0 top-0 w-full h-full">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900 via-brand-900/80 to-transparent z-10" />
        <img
          src="https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1600&q=80"
          alt="Luxury car"
          className="w-full h-full object-cover object-center opacity-40"
        />
      </div>

      <div className="relative z-20 container-page w-full py-20">
        <div className="max-w-2xl">
          {/* Headline */}
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 mb-6 text-sm text-white/90 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            12,847 new listings this week
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
            Find Your
            <span className="block text-orange-400">Perfect Drive</span>
          </h1>
          <p className="text-lg text-white/75 mb-8 leading-relaxed">
            Buy, sell, or rent cars with confidence. 250,000+ verified listings
            from trusted dealers and private sellers nationwide.
          </p>

          {/* Search Box */}
          <div className="bg-white dark:bg-card rounded-2xl p-2 shadow-2xl">
            {/* Mode Toggle */}
            <Tabs
              value={mode}
              onValueChange={(v) => setMode(v as "buy" | "rent")}
              className="mb-2"
            >
              <TabsList className="w-full sm:w-auto bg-muted">
                <TabsTrigger value="buy" className="flex-1 sm:flex-none">
                  Buy a Car
                </TabsTrigger>
                <TabsTrigger value="rent" className="flex-1 sm:flex-none">
                  Rent a Car
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-col sm:flex-row gap-2">
              {/* Make */}
              <Select value={make} onValueChange={(v) => { setMake(v); setModel(""); }}>
                <SelectTrigger className="flex-1 h-12 border-0 bg-muted/50">
                  <SelectValue placeholder="Any Make" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Make</SelectItem>
                  {POPULAR_MAKES.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Model */}
              <Select
                value={model}
                onValueChange={setModel}
                disabled={!make || availableModels.length === 0}
              >
                <SelectTrigger className="flex-1 h-12 border-0 bg-muted/50">
                  <SelectValue placeholder="Any Model" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Model</SelectItem>
                  {availableModels.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Zip */}
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="ZIP Code"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  className="pl-9 h-12 border-0 bg-muted/50"
                  maxLength={5}
                />
              </div>

              <Button
                onClick={handleSearch}
                size="lg"
                className="h-12 px-8 text-base font-semibold gap-2 shrink-0"
              >
                <Search className="h-5 w-5" />
                Search
              </Button>
            </div>
          </div>

          {/* Quick links */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-white/50 text-sm">Popular:</span>
            {["Tesla Model Y", "Toyota RAV4", "Ford F-150", "BMW X5"].map(
              (label) => (
                <button
                  key={label}
                  onClick={() => {
                    const [m, mod] = label.split(" ", 2);
                    router.push(
                      `/vehicles?listing_type=${mode === "buy" ? "sale" : "rent"}&make=${m}&model=${label.replace(m + " ", "")}`
                    );
                  }}
                  className="text-sm text-white/70 hover:text-white underline-offset-2 hover:underline transition-colors"
                >
                  {label}
                </button>
              )
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl">
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white">
                {value}
              </div>
              <div className="text-xs sm:text-sm text-white/60 mt-0.5">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
