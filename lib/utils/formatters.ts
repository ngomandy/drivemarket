import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, differenceInDays } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, compact = false): string {
  if (compact && amount >= 1000) {
    return new Intl.NumberFormat("fr-CM", {
      style: "currency",
      currency: "XAF",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
  }
  return new Intl.NumberFormat("fr-CM", {
    style: "currency",
    currency: "XAF",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMileage(miles: number): string {
  return new Intl.NumberFormat("en-US").format(miles) + " mi";
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateRange(start: string | Date, end: string | Date): string {
  return `${format(new Date(start), "MMM d")} – ${format(new Date(end), "MMM d, yyyy")}`;
}

export function getRentalDays(start: Date, end: Date): number {
  return Math.max(1, differenceInDays(end, start));
}

export function calculateRentalTotal({
  dailyRate,
  weeklyRate,
  monthlyRate,
  days,
  insuranceFee = 0,
  deliveryFee = 0,
  platformFeePercent = 0.05,
}: {
  dailyRate: number;
  weeklyRate?: number | null;
  monthlyRate?: number | null;
  days: number;
  insuranceFee?: number;
  deliveryFee?: number;
  platformFeePercent?: number;
}) {
  let subtotal: number;

  if (monthlyRate && days >= 28) {
    const months = Math.floor(days / 30);
    const remainingDays = days % 30;
    subtotal = months * monthlyRate + remainingDays * dailyRate;
  } else if (weeklyRate && days >= 7) {
    const weeks = Math.floor(days / 7);
    const remainingDays = days % 7;
    subtotal = weeks * weeklyRate + remainingDays * dailyRate;
  } else {
    subtotal = days * dailyRate;
  }

  const platformFee = subtotal * platformFeePercent;
  const tax = (subtotal + insuranceFee + deliveryFee) * 0.08;
  const total = subtotal + insuranceFee + deliveryFee + platformFee + tax;

  return {
    subtotal,
    insuranceFee,
    deliveryFee,
    platformFee,
    tax,
    total,
    dailyEffectiveRate: subtotal / days,
  };
}

export function getVehicleTitle(vehicle: {
  year: number;
  make: string;
  model: string;
  trim?: string | null;
}): string {
  return [vehicle.year, vehicle.make, vehicle.model, vehicle.trim]
    .filter(Boolean)
    .join(" ");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "…";
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function relativeTime(date: string | Date): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return format(past, "MMM d, yyyy");
}

export const INSURANCE_OPTIONS = [
  {
    id: "basic",
    name: "Basic",
    price: 9000,
    description: "Liability coverage, 1,200,000 XAF deductible",
    features: ["Third-party liability", "Roadside assistance"],
  },
  {
    id: "standard",
    name: "Standard",
    price: 17400,
    description: "Comprehensive coverage, 300,000 XAF deductible",
    features: [
      "Collision coverage",
      "Comprehensive coverage",
      "Roadside assistance",
      "24/7 support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: 29400,
    description: "Full coverage, 0 XAF deductible",
    features: [
      "Zero deductible",
      "Full collision & comprehensive",
      "Personal accident insurance",
      "Priority roadside assistance",
      "Rental replacement",
    ],
  },
];
