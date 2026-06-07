"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { format, addDays, differenceInDays, isBefore, isAfter } from "date-fns";
import { CalendarIcon, Truck, Car, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { formatPrice, calculateRentalTotal, INSURANCE_OPTIONS } from "@/lib/utils/formatters";
import { toast } from "sonner";
import { cn } from "@/lib/utils/formatters";
import type { Vehicle } from "@/types";

interface BookingFormProps {
  vehicle: Vehicle;
}

export function BookingForm({ vehicle }: BookingFormProps) {
  const router = useRouter();
  const today = new Date();
  const [pickupDate, setPickupDate] = useState<Date>(addDays(today, 1));
  const [returnDate, setReturnDate] = useState<Date>(addDays(today, 4));
  const [insurance, setInsurance] = useState("standard");
  const [delivery, setDelivery] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const days = Math.max(1, differenceInDays(returnDate, pickupDate));

  const selectedInsurance = INSURANCE_OPTIONS.find((o) => o.id === insurance);
  const insuranceFee = (selectedInsurance?.price ?? 0) * days;
  const deliveryFee = delivery ? 30000 : 0;

  const pricing = useMemo(
    () =>
      calculateRentalTotal({
        dailyRate: vehicle.rent_daily!,
        weeklyRate: vehicle.rent_weekly,
        monthlyRate: vehicle.rent_monthly,
        days,
        insuranceFee,
        deliveryFee,
      }),
    [vehicle, days, insuranceFee, deliveryFee]
  );

  const handleBook = async () => {
    if (days < (vehicle.min_rental_days ?? 1)) {
      toast.error(`Minimum rental is ${vehicle.min_rental_days} days`);
      return;
    }
    if (days > (vehicle.max_rental_days ?? 30)) {
      toast.error(`Maximum rental is ${vehicle.max_rental_days} days`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_id: vehicle.id,
          pickup_date: format(pickupDate, "yyyy-MM-dd"),
          return_date: format(returnDate, "yyyy-MM-dd"),
          insurance_tier: insurance,
          delivery_requested: delivery,
          delivery_address: delivery ? deliveryAddress : null,
          renter_notes: notes,
          total_amount: pricing.total,
          daily_rate: vehicle.rent_daily,
          total_days: days,
        }),
      });

      if (!res.ok) throw new Error("Booking failed");
      const { checkoutUrl } = await res.json();
      if (checkoutUrl) window.location.href = checkoutUrl;
    } catch {
      toast.error("Failed to create booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dates */}
      <div className="bg-card rounded-xl border p-5">
        <h2 className="font-semibold mb-4">Select Dates</h2>
        <div className="grid grid-cols-2 gap-3">
          <DatePicker
            label="Pick-up Date"
            date={pickupDate}
            onSelect={(d) => {
              if (!d) return;
              setPickupDate(d);
              if (!isAfter(returnDate, d)) setReturnDate(addDays(d, vehicle.min_rental_days ?? 1));
            }}
            minDate={addDays(today, 0)}
          />
          <DatePicker
            label="Return Date"
            date={returnDate}
            onSelect={(d) => d && setReturnDate(d)}
            minDate={addDays(pickupDate, vehicle.min_rental_days ?? 1)}
          />
        </div>
        <div className="mt-3 text-center text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{days} days</span> ·{" "}
          {format(pickupDate, "MMM d")} – {format(returnDate, "MMM d, yyyy")}
        </div>
      </div>

      {/* Insurance */}
      <div className="bg-card rounded-xl border p-5">
        <h2 className="font-semibold mb-1">Insurance Coverage</h2>
        <p className="text-sm text-muted-foreground mb-4">Choose protection that fits your needs</p>
        <div className="space-y-2.5">
          {INSURANCE_OPTIONS.map((option) => (
            <label
              key={option.id}
              className={cn(
                "flex items-start gap-3 p-3.5 rounded-lg border-2 cursor-pointer transition-all",
                insurance === option.id
                  ? "border-primary bg-primary/5"
                  : "border-transparent bg-muted/40 hover:bg-muted/70"
              )}
            >
              <input
                type="radio"
                name="insurance"
                value={option.id}
                checked={insurance === option.id}
                onChange={() => setInsurance(option.id)}
                className="mt-0.5 accent-primary"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{option.name}</span>
                  <span className="font-semibold text-sm">
                    +{formatPrice(option.price)}/day
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {option.features.map((f) => (
                    <span key={f} className="text-xs bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400 rounded-full px-2 py-0.5">
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Delivery */}
      <div className="bg-card rounded-xl border p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold flex items-center gap-2">
              <Truck className="h-4 w-4" /> Vehicle Delivery
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Have the car delivered to your location (+30,000 XAF)
            </p>
          </div>
          <Switch checked={delivery} onCheckedChange={setDelivery} />
        </div>
        {delivery && (
          <div className="mt-3">
            <Label className="text-sm">Delivery Address</Label>
            <Textarea
              placeholder="Enter your delivery address..."
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="mt-1.5 resize-none"
              rows={2}
            />
          </div>
        )}
      </div>

      {/* Notes */}
      <div className="bg-card rounded-xl border p-5">
        <h2 className="font-semibold mb-2">Additional Notes</h2>
        <Textarea
          placeholder="Any special requests or questions for the seller..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="resize-none"
          rows={3}
        />
      </div>

      {/* Pricing Breakdown */}
      <div className="bg-card rounded-xl border p-5">
        <h2 className="font-semibold mb-4">Price Breakdown</h2>
        <div className="space-y-2 text-sm">
          <PriceRow
            label={`${formatPrice(vehicle.rent_daily!)}/day × ${days} days`}
            value={pricing.subtotal}
          />
          {insuranceFee > 0 && (
            <PriceRow
              label={`${selectedInsurance?.name} insurance`}
              value={insuranceFee}
            />
          )}
          {deliveryFee > 0 && <PriceRow label="Delivery fee" value={deliveryFee} />}
          {vehicle.deposit_amount && (
            <PriceRow
              label="Security deposit (refundable)"
              value={vehicle.deposit_amount}
            />
          )}
          <PriceRow label="Platform fee (5%)" value={pricing.platformFee} />
          <PriceRow label="Taxes & fees" value={pricing.tax} />
          <Separator />
          <div className="flex justify-between font-bold text-base">
            <span>Total Due Now</span>
            <span>{formatPrice(pricing.total)}</span>
          </div>
        </div>
      </div>

      <Button
        onClick={handleBook}
        disabled={submitting}
        size="lg"
        className="w-full text-base font-semibold h-13"
      >
        {submitting ? "Processing..." : `Reserve for ${formatPrice(pricing.total)}`}
      </Button>
      <p className="text-xs text-center text-muted-foreground">
        Free cancellation up to 48 hours before pickup · Secure payment via Stripe
      </p>
    </div>
  );
}

function DatePicker({
  label,
  date,
  onSelect,
  minDate,
}: {
  label: string;
  date: Date;
  onSelect: (d: Date | undefined) => void;
  minDate?: Date;
}) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground mb-1.5 block">{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start text-left font-normal h-11"
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
            {format(date, "MMM d, yyyy")}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={onSelect}
            disabled={(d) => minDate ? isBefore(d, addDays(minDate, -1)) : false}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

function PriceRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="text-foreground">{formatPrice(value)}</span>
    </div>
  );
}
