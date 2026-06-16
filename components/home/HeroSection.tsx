"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils/formatters";
import { POPULAR_MAKES } from "@/types";
import { useLocale } from "@/lib/i18n/context";

const POPULAR_MODELS: Record<string, string[]> = {
  Toyota: ["Camry", "RAV4", "Corolla", "Tacoma", "Highlander"],
  Honda: ["Civic", "Accord", "CR-V", "Pilot", "HR-V"],
  Ford: ["F-150", "Mustang", "Explorer", "Escape", "Edge"],
  Chevrolet: ["Silverado", "Equinox", "Malibu", "Traverse", "Camaro"],
  BMW: ["3 Series", "5 Series", "X3", "X5", "7 Series"],
  Tesla: ["Model 3", "Model Y", "Model S", "Model X"],
};

export function HeroSection() {
  const router = useRouter();
  const { t } = useLocale();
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
    <section className="relative overflow-hidden border-b min-h-[520px] lg:min-h-[600px]">
      {/* Background photo */}
      <Image
        src="/hero-bg.jpg"
        alt="DriveMarket hero"
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />
      {/* Dark gradient overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-black/70" />

      <div className="relative z-10 container-page py-12 lg:py-16">

        {/* Headline */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm px-4 py-1.5 mb-5 text-sm font-medium text-white border border-white/20">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
            12,847 {t.hero.badge}
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-4 text-white leading-tight drop-shadow-lg">
            {t.hero.titleLine1}{" "}
            <span className="text-blue-300">{t.hero.titleLine2}</span>
          </h1>
          <p className="text-lg text-white/80 max-w-xl mx-auto leading-relaxed drop-shadow">
            {t.hero.subtitle}
          </p>
        </div>

        {/* Search box */}
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl border border-white/20 shadow-2xl overflow-hidden backdrop-blur-sm">
            {/* Mode tabs */}
            <div className="flex">
              <button
                onClick={() => setMode("buy")}
                className={cn(
                  "flex-1 py-3.5 text-sm font-semibold transition-colors",
                  mode === "buy"
                    ? "text-white"
                    : "bg-white/10 text-white/70 hover:text-white hover:bg-white/20"
                )}
                style={mode === "buy" ? { backgroundColor: "#0534FF" } : {}}
              >
                {t.hero.buyTab}
              </button>
              <button
                onClick={() => setMode("rent")}
                className={cn(
                  "flex-1 py-3.5 text-sm font-semibold transition-colors",
                  mode === "rent"
                    ? "text-white"
                    : "bg-white/10 text-white/70 hover:text-white hover:bg-white/20"
                )}
                style={mode === "rent" ? { backgroundColor: "#0534FF" } : {}}
              >
                {t.hero.rentTab}
              </button>
            </div>

            {/* Inputs */}
            <div className="bg-white dark:bg-card p-4 flex flex-col sm:flex-row gap-2">
              <Select value={make} onValueChange={(v) => { setMake(v); setModel(""); }}>
                <SelectTrigger className="flex-1 h-12">
                  <SelectValue placeholder={t.hero.anyMake} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">{t.hero.anyMake}</SelectItem>
                  {POPULAR_MAKES.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={model}
                onValueChange={setModel}
                disabled={!make || availableModels.length === 0}
              >
                <SelectTrigger className="flex-1 h-12">
                  <SelectValue placeholder={t.hero.anyModel} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">{t.hero.anyModel}</SelectItem>
                  {availableModels.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t.hero.zipCode}
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  className="pl-9 h-12"
                  maxLength={10}
                />
              </div>

              <Button
                onClick={handleSearch}
                size="lg"
                className="h-12 px-8 font-semibold gap-2 shrink-0 text-white"
                style={{ backgroundColor: "#0534FF" }}
              >
                <Search className="h-5 w-5" />
                {t.hero.search}
              </Button>
            </div>
          </div>
        </div>

        {/* Popular links */}
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 justify-center">
          <span className="text-white/60 text-sm">{t.hero.popular}</span>
          {["Tesla Model Y", "Toyota RAV4", "Ford F-150", "BMW X5"].map((label) => (
            <button
              key={label}
              onClick={() => {
                const [m] = label.split(" ", 1);
                router.push(
                  `/vehicles?listing_type=${mode === "buy" ? "sale" : "rent"}&make=${m}&model=${label.replace(m + " ", "")}`
                );
              }}
              className="text-sm font-medium text-blue-300 hover:text-white hover:underline underline-offset-2 transition-colors"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-lg mx-auto">
          {t.hero.stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white drop-shadow">
                {value}
              </div>
              <div className="text-xs sm:text-sm text-white/65 mt-1">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
