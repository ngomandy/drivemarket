"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BODY_TYPES,
  FUEL_TYPES,
  TRANSMISSIONS,
  CONDITIONS,
  POPULAR_MAKES,
  US_STATES,
  VEHICLE_FEATURES_BY_CATEGORY,
} from "@/types";
import { ImageUploader } from "./ImageUploader";
import { AdvertisingTiers } from "./AdvertisingTiers";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/context";

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().optional(),
  listing_type: z.enum(["sale", "rent", "both"]),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  trim: z.string().optional(),
  year: z.coerce.number().min(1900).max(new Date().getFullYear() + 1),
  vin: z.string().optional(),
  body_type: z.string().optional(),
  exterior_color: z.string().optional(),
  interior_color: z.string().optional(),
  doors: z.coerce.number().optional(),
  seats: z.coerce.number().optional(),
  fuel_type: z.string().optional(),
  transmission: z.string().optional(),
  engine: z.string().optional(),
  horsepower: z.coerce.number().optional(),
  drivetrain: z.string().optional(),
  condition: z.string().min(1, "Condition is required"),
  mileage: z.coerce.number().optional(),
  accident_history: z.boolean().default(false),
  service_records: z.boolean().default(false),
  owners_count: z.coerce.number().default(1),
  sale_price: z.coerce.number().optional(),
  msrp: z.coerce.number().optional(),
  price_negotiable: z.boolean().default(true),
  rent_daily: z.coerce.number().optional(),
  rent_weekly: z.coerce.number().optional(),
  rent_monthly: z.coerce.number().optional(),
  deposit_amount: z.coerce.number().optional(),
  min_rental_days: z.coerce.number().default(1),
  max_rental_days: z.coerce.number().default(30),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip_code: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const STEP_FIELD_MAP: Record<number, string[]> = {
  0: ["title", "listing_type", "make", "model", "trim", "year", "vin", "description"],
  1: ["body_type", "condition", "fuel_type", "transmission", "mileage", "engine", "horsepower", "drivetrain", "exterior_color", "interior_color", "doors", "seats", "accident_history", "service_records", "city", "state"],
  2: ["sale_price", "msrp", "price_negotiable", "rent_daily", "rent_weekly", "rent_monthly", "deposit_amount", "min_rental_days", "max_rental_days"],
};

export function ListingForm() {
  const router = useRouter();
  const { t } = useLocale();
  const lf = t.listingForm;
  const [step, setStep] = useState(0);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [adTier, setAdTier] = useState<"basic" | "featured" | "premium">("basic");
  const [submitting, setSubmitting] = useState(false);

  const STEPS = [lf.stepBasicInfo, lf.stepDetails, lf.stepPricing, lf.stepPhotos, lf.stepBoost];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      listing_type: "sale",
      condition: "used",
      accident_history: false,
      service_records: false,
      price_negotiable: true,
      owners_count: 1,
      min_rental_days: 1,
      max_rental_days: 30,
      year: new Date().getFullYear(),
    },
  });

  const listingType = watch("listing_type");
  const isSale = ["sale", "both"].includes(listingType);
  const isRent = ["rent", "both"].includes(listingType);

  const toggleFeature = (name: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]
    );
  };

  const onValidationError = (errs: Record<string, unknown>) => {
    const errorFields = Object.keys(errs);
    for (let i = 0; i <= 2; i++) {
      if (STEP_FIELD_MAP[i].some((f) => errorFields.includes(f))) {
        setStep(i);
        toast.error(lf.fillRequired);
        return;
      }
    }
    toast.error(lf.checkErrors);
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error(lf.pleaseSignIn); return; }

      const { data: vehicle, error } = await supabase
        .from("vehicles")
        .insert({
          ...data,
          seller_id: user.id,
          status: "pending",
          ad_tier: adTier,
          thumbnail_url: uploadedImages[0] || null,
          listed_at: new Date().toISOString(),
        })
        .select("id, slug")
        .single();

      if (error) throw error;

      if (uploadedImages.length > 0) {
        await supabase.from("vehicle_images").insert(
          uploadedImages.map((url, i) => ({
            vehicle_id: vehicle.id,
            url,
            sort_order: i,
            is_primary: i === 0,
          }))
        );
      }

      if (selectedFeatures.length > 0) {
        const featureRows = selectedFeatures.map((name) => {
          const category = Object.entries(VEHICLE_FEATURES_BY_CATEGORY).find(([, features]) =>
            features.includes(name)
          )?.[0] || "Other";
          return { vehicle_id: vehicle.id, category, name };
        });
        await supabase.from("vehicle_features").insert(featureRows);
      }

      if (adTier !== "basic") {
        const priceMap = { featured: 29400, premium: 77400 };
        const res = await fetch("/api/stripe/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vehicleId: vehicle.id,
            vehicleTitle: data.title,
            amount: priceMap[adTier],
            type: "ad_boost",
            tier: adTier,
          }),
        });
        const { url } = await res.json();
        if (url) { window.location.href = url; return; }
      }

      toast.success(lf.listingSubmitted);
      router.push("/dashboard/seller");
    } catch {
      toast.error(lf.failedCreate);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, onValidationError)}>
      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStep(i)}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                i === step
                  ? "bg-primary text-primary-foreground"
                  : i < step
                  ? "bg-green-500 text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {i < step ? "✓" : i + 1}
            </button>
            <span className={`text-sm ${i === step ? "font-semibold" : "text-muted-foreground"}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className={`h-px w-8 ${i < step ? "bg-green-500" : "bg-muted"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Basic Info */}
      {step === 0 && (
        <div className="space-y-5">
          <div className="bg-card rounded-xl border p-5 space-y-4">
            <h2 className="font-semibold">{lf.sectionBasicInfo}</h2>

            <div>
              <Label>{lf.listingTypeLabel}</Label>
              <div className="flex gap-3 mt-1.5">
                {(["sale", "rent", "both"] as const).map((type) => (
                  <label key={type} className={`flex-1 flex items-center justify-center gap-2 rounded-lg border-2 p-3 cursor-pointer text-sm font-medium transition-colors ${
                    listingType === type ? "border-primary bg-primary/5" : "border-muted hover:bg-muted/50"
                  }`}>
                    <input type="radio" {...register("listing_type")} value={type} className="sr-only" />
                    {type === "sale" ? lf.forSale : type === "rent" ? lf.forRent : lf.saleAndRent}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label>{lf.listingTitle}</Label>
              <Input {...register("title")} placeholder="e.g. 2022 Toyota RAV4 XLE — One Owner, Low Miles" className="mt-1.5" />
              {errors.title && <p className="text-xs text-destructive mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>{lf.year}</Label>
                <Input type="number" {...register("year")} className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.make}</Label>
                <select {...register("make")} className="mt-1.5 w-full h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="">{lf.selectMake}</option>
                  {POPULAR_MAKES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
                {errors.make && <p className="text-xs text-destructive mt-1">{errors.make.message}</p>}
              </div>
              <div>
                <Label>{lf.model}</Label>
                <Input {...register("model")} placeholder="e.g. RAV4" className="mt-1.5" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{lf.trim}</Label>
                <Input {...register("trim")} placeholder="e.g. XLE, Sport" className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.vin}</Label>
                <Input {...register("vin")} placeholder="17-character VIN" className="mt-1.5" />
              </div>
            </div>

            <div>
              <Label>{lf.description}</Label>
              <Textarea {...register("description")} placeholder="Describe your vehicle — history, features, condition..." className="mt-1.5" rows={5} />
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Vehicle Details */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="bg-card rounded-xl border p-5 space-y-4">
            <h2 className="font-semibold">{lf.sectionDetails}</h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{lf.bodyType}</Label>
                <select {...register("body_type")} className="mt-1.5 w-full h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="">{lf.select}</option>
                  {BODY_TYPES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <div>
                <Label>{lf.condition}</Label>
                <select {...register("condition")} className="mt-1.5 w-full h-9 rounded-md border bg-background px-2 text-sm">
                  {CONDITIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <div>
                <Label>{lf.fuelType}</Label>
                <select {...register("fuel_type")} className="mt-1.5 w-full h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="">{lf.select}</option>
                  {FUEL_TYPES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <div>
                <Label>{lf.transmission}</Label>
                <select {...register("transmission")} className="mt-1.5 w-full h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="">{lf.select}</option>
                  {TRANSMISSIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              <div>
                <Label>{lf.mileage}</Label>
                <Input type="number" {...register("mileage")} placeholder="e.g. 45000" className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.engine}</Label>
                <Input {...register("engine")} placeholder="e.g. 2.5L 4-cyl" className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.horsepower}</Label>
                <Input type="number" {...register("horsepower")} placeholder="e.g. 203" className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.drivetrain}</Label>
                <select {...register("drivetrain")} className="mt-1.5 w-full h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="">{lf.select}</option>
                  {["FWD", "RWD", "AWD", "4WD"].map((d) => <option key={d} value={d.toLowerCase()}>{d}</option>)}
                </select>
              </div>
              <div>
                <Label>{lf.exteriorColor}</Label>
                <Input {...register("exterior_color")} placeholder="e.g. Midnight Blue" className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.interiorColor}</Label>
                <Input {...register("interior_color")} placeholder="e.g. Beige" className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.doors}</Label>
                <Input type="number" {...register("doors")} placeholder="4" className="mt-1.5" />
              </div>
              <div>
                <Label>{lf.seats}</Label>
                <Input type="number" {...register("seats")} placeholder="5" className="mt-1.5" />
              </div>
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register("accident_history")} className="accent-primary" />
                <span className="text-sm">{lf.accidentHistory}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register("service_records")} className="accent-primary" />
                <span className="text-sm">{lf.serviceRecords}</span>
              </label>
            </div>

            <Separator />
            <h3 className="font-semibold text-sm">{lf.featuresOptions}</h3>
            <div className="space-y-4">
              {Object.entries(VEHICLE_FEATURES_BY_CATEGORY).map(([category, features]) => (
                <div key={category}>
                  <h4 className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-2">{category}</h4>
                  <div className="flex flex-wrap gap-2">
                    {features.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => toggleFeature(f)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                          selectedFeatures.includes(f)
                            ? "bg-primary text-primary-foreground border-primary"
                            : "hover:bg-muted"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <Separator />
            <h3 className="font-semibold text-sm">{lf.location}</h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <Label>{lf.townCity}</Label>
                <Input {...register("city")} placeholder="e.g. Douala" className="mt-1.5" />
                {errors.city && <p className="text-xs text-destructive mt-1">{errors.city.message}</p>}
              </div>
              <div>
                <Label>{lf.region}</Label>
                <select {...register("state")} className="mt-1.5 w-full h-9 rounded-md border bg-background px-2 text-sm">
                  <option value="">{lf.selectRegion}</option>
                  {US_STATES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                </select>
                {errors.state && <p className="text-xs text-destructive mt-1">{errors.state.message}</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Pricing */}
      {step === 2 && (
        <div className="space-y-5">
          {isSale && (
            <div className="bg-card rounded-xl border p-5 space-y-4">
              <h2 className="font-semibold">{lf.sectionSalePricing}</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>{lf.askingPrice}</Label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">XAF</span>
                    <Input type="number" {...register("sale_price")} className="pl-12" placeholder="5000000" />
                  </div>
                </div>
                <div>
                  <Label>{lf.msrpPrice}</Label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">XAF</span>
                    <Input type="number" {...register("msrp")} className="pl-12" placeholder="6000000" />
                  </div>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register("price_negotiable")} className="accent-primary" defaultChecked />
                <span className="text-sm">{lf.priceNegotiable}</span>
              </label>
            </div>
          )}

          {isRent && (
            <div className="bg-card rounded-xl border p-5 space-y-4">
              <h2 className="font-semibold">{lf.sectionRentalPricing}</h2>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>{lf.dailyRate}</Label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">XAF</span>
                    <Input type="number" {...register("rent_daily")} className="pl-12" placeholder="50000" />
                  </div>
                </div>
                <div>
                  <Label>{lf.weeklyRate}</Label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">XAF</span>
                    <Input type="number" {...register("rent_weekly")} className="pl-12" placeholder="300000" />
                  </div>
                </div>
                <div>
                  <Label>{lf.monthlyRate}</Label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">XAF</span>
                    <Input type="number" {...register("rent_monthly")} className="pl-12" placeholder="1000000" />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>{lf.securityDeposit}</Label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">XAF</span>
                    <Input type="number" {...register("deposit_amount")} className="pl-12" placeholder="200000" />
                  </div>
                </div>
                <div>
                  <Label>{lf.minDays}</Label>
                  <Input type="number" {...register("min_rental_days")} className="mt-1.5" defaultValue={1} />
                </div>
                <div>
                  <Label>{lf.maxDays}</Label>
                  <Input type="number" {...register("max_rental_days")} className="mt-1.5" defaultValue={30} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Photos */}
      {step === 3 && (
        <div className="bg-card rounded-xl border p-5">
          <h2 className="font-semibold mb-1">{lf.sectionPhotos}</h2>
          <p className="text-sm text-muted-foreground mb-4">{lf.sectionPhotosDesc}</p>
          <ImageUploader
            images={uploadedImages}
            onChange={setUploadedImages}
            maxImages={20}
          />
        </div>
      )}

      {/* Step 4: Boost */}
      {step === 4 && (
        <AdvertisingTiers selected={adTier} onSelect={setAdTier} />
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        {step > 0 ? (
          <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>
            {lf.back}
          </Button>
        ) : (
          <div />
        )}

        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={() => setStep((s) => s + 1)}>
            {lf.continue}
          </Button>
        ) : (
          <Button type="submit" disabled={submitting} size="lg">
            {submitting
              ? lf.submitting
              : adTier === "basic"
              ? lf.submitListing
              : `${lf.submitBoost} (${adTier === "featured" ? "29,400" : "77,400"} XAF)`}
          </Button>
        )}
      </div>
    </form>
  );
}
