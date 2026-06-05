// ─── Enums ───────────────────────────────────────────────────────────────────

export type UserRole = "buyer" | "seller" | "dealer" | "admin";
export type ListingType = "sale" | "rent" | "both";
export type ListingStatus =
  | "draft"
  | "pending"
  | "active"
  | "sold"
  | "rented"
  | "expired"
  | "rejected";
export type AdTier = "basic" | "featured" | "premium";
export type BodyType =
  | "sedan"
  | "suv"
  | "truck"
  | "coupe"
  | "convertible"
  | "wagon"
  | "van"
  | "hatchback"
  | "minivan";
export type FuelType =
  | "gasoline"
  | "diesel"
  | "electric"
  | "hybrid"
  | "plug_in_hybrid"
  | "hydrogen";
export type Transmission = "automatic" | "manual" | "cvt" | "dual_clutch";
export type Condition = "new" | "certified_pre_owned" | "used" | "salvage";
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled"
  | "disputed";
export type PaymentStatus =
  | "pending"
  | "processing"
  | "succeeded"
  | "failed"
  | "refunded";

// ─── Models ──────────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  role: UserRole;
  bio: string | null;
  location: string | null;
  website: string | null;
  business_name: string | null;
  dealer_license: string | null;
  is_verified: boolean;
  listing_count: number;
  created_at: string;
  updated_at: string;
}

export interface VehicleImage {
  id: string;
  vehicle_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface VehicleFeature {
  id: string;
  vehicle_id: string;
  category: string;
  name: string;
}

export interface Vehicle {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  listing_type: ListingType;
  status: ListingStatus;
  ad_tier: AdTier;

  make: string;
  model: string;
  trim: string | null;
  year: number;
  vin: string | null;
  stock_number: string | null;

  body_type: BodyType | null;
  exterior_color: string | null;
  interior_color: string | null;
  doors: number | null;
  seats: number | null;

  fuel_type: FuelType | null;
  transmission: Transmission | null;
  engine: string | null;
  horsepower: number | null;
  drivetrain: string | null;

  condition: Condition;
  mileage: number | null;
  accident_history: boolean;
  service_records: boolean;
  owners_count: number;

  sale_price: number | null;
  msrp: number | null;
  price_negotiable: boolean;

  rent_daily: number | null;
  rent_weekly: number | null;
  rent_monthly: number | null;
  deposit_amount: number | null;
  min_rental_days: number;
  max_rental_days: number;

  city: string | null;
  state: string | null;
  zip_code: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;

  thumbnail_url: string | null;
  video_url: string | null;

  views_count: number;
  favorites_count: number;
  inquiries_count: number;

  slug: string | null;
  listed_at: string | null;
  expires_at: string | null;
  sold_at: string | null;
  created_at: string;
  updated_at: string;

  // Joined relations
  seller?: Profile;
  images?: VehicleImage[];
  features?: VehicleFeature[];
  reviews?: Review[];
  avg_rating?: number;
}

export interface Booking {
  id: string;
  vehicle_id: string;
  renter_id: string;
  seller_id: string;
  status: BookingStatus;

  pickup_date: string;
  return_date: string;
  actual_return_date: string | null;
  total_days: number;

  pickup_location: string | null;
  delivery_requested: boolean;
  delivery_address: string | null;

  daily_rate: number;
  subtotal: number;
  insurance_fee: number;
  delivery_fee: number;
  deposit_amount: number;
  platform_fee: number;
  tax_amount: number;
  total_amount: number;

  insurance_tier: string | null;
  payment_status: PaymentStatus;
  stripe_payment_intent_id: string | null;

  renter_notes: string | null;
  seller_notes: string | null;

  created_at: string;
  updated_at: string;

  // Joined
  vehicle?: Vehicle;
  renter?: Profile;
  seller?: Profile;
}

export interface Review {
  id: string;
  vehicle_id: string | null;
  reviewer_id: string;
  seller_id: string;
  booking_id: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  is_verified: boolean;
  helpful_count: number;
  created_at: string;

  // Joined
  reviewer?: Profile;
}

export interface Favorite {
  id: string;
  user_id: string;
  vehicle_id: string;
  created_at: string;
  vehicle?: Vehicle;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  is_read: boolean;
  created_at: string;
  sender?: Profile;
}

export interface Conversation {
  id: string;
  vehicle_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string | null;
  created_at: string;
  vehicle?: Vehicle;
  buyer?: Profile;
  seller?: Profile;
  messages?: Message[];
  unread_count?: number;
}

// ─── Search & Filter Types ────────────────────────────────────────────────────

export interface VehicleSearchFilters {
  query?: string;
  listing_type?: ListingType | "all";
  make?: string[];
  model?: string[];
  body_type?: BodyType[];
  fuel_type?: FuelType[];
  transmission?: Transmission[];
  condition?: Condition[];
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  mileage_max?: number;
  rent_daily_min?: number;
  rent_daily_max?: number;
  state?: string;
  city?: string;
  zip_code?: string;
  radius_km?: number;
  features?: string[];
  ad_tier?: AdTier[];
  sort?: VehicleSortOption;
  page?: number;
  per_page?: number;
}

export type VehicleSortOption =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "mileage_asc"
  | "year_desc"
  | "featured";

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// ─── Advertising Plans ────────────────────────────────────────────────────────

export interface AdPlan {
  tier: AdTier;
  name: string;
  price: number;
  duration_days: number;
  features: string[];
  badge_color: string;
  stripe_price_id?: string;
}

export const AD_PLANS: AdPlan[] = [
  {
    tier: "basic",
    name: "Basic",
    price: 0,
    duration_days: 30,
    features: [
      "Up to 5 photos",
      "Basic listing placement",
      "30-day listing",
      "Contact form",
    ],
    badge_color: "gray",
  },
  {
    tier: "featured",
    name: "Featured",
    price: 49,
    duration_days: 30,
    features: [
      "Up to 20 photos",
      "Featured badge",
      "Priority placement",
      "30-day listing",
      "Analytics dashboard",
      "Email notifications",
    ],
    badge_color: "blue",
  },
  {
    tier: "premium",
    name: "Premium",
    price: 129,
    duration_days: 30,
    features: [
      "Unlimited photos",
      "Premium badge",
      "Top placement + homepage",
      "30-day listing",
      "Full analytics",
      "Video support",
      "Social promotion",
      "Priority support",
    ],
    badge_color: "gold",
  },
];

// ─── Form Types ───────────────────────────────────────────────────────────────

export interface CreateVehiclePayload {
  title: string;
  description: string;
  listing_type: ListingType;
  make: string;
  model: string;
  trim?: string;
  year: number;
  vin?: string;
  body_type?: BodyType;
  exterior_color?: string;
  interior_color?: string;
  doors?: number;
  seats?: number;
  fuel_type?: FuelType;
  transmission?: Transmission;
  engine?: string;
  horsepower?: number;
  drivetrain?: string;
  condition: Condition;
  mileage?: number;
  accident_history: boolean;
  service_records: boolean;
  owners_count: number;
  sale_price?: number;
  msrp?: number;
  price_negotiable: boolean;
  rent_daily?: number;
  rent_weekly?: number;
  rent_monthly?: number;
  deposit_amount?: number;
  min_rental_days?: number;
  max_rental_days?: number;
  city: string;
  state: string;
  zip_code: string;
  features?: { category: string; name: string }[];
}

export interface BookingPayload {
  vehicle_id: string;
  pickup_date: string;
  return_date: string;
  delivery_requested?: boolean;
  delivery_address?: string;
  insurance_tier?: string;
  renter_notes?: string;
}

// ─── UI Helper Types ──────────────────────────────────────────────────────────

export interface SelectOption {
  value: string;
  label: string;
}

export const BODY_TYPES: SelectOption[] = [
  { value: "sedan", label: "Sedan" },
  { value: "suv", label: "SUV" },
  { value: "truck", label: "Truck" },
  { value: "coupe", label: "Coupe" },
  { value: "convertible", label: "Convertible" },
  { value: "wagon", label: "Wagon" },
  { value: "van", label: "Van" },
  { value: "hatchback", label: "Hatchback" },
  { value: "minivan", label: "Minivan" },
];

export const FUEL_TYPES: SelectOption[] = [
  { value: "gasoline", label: "Gasoline" },
  { value: "diesel", label: "Diesel" },
  { value: "electric", label: "Electric" },
  { value: "hybrid", label: "Hybrid" },
  { value: "plug_in_hybrid", label: "Plug-in Hybrid" },
  { value: "hydrogen", label: "Hydrogen" },
];

export const TRANSMISSIONS: SelectOption[] = [
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Manual" },
  { value: "cvt", label: "CVT" },
  { value: "dual_clutch", label: "Dual-Clutch" },
];

export const CONDITIONS: SelectOption[] = [
  { value: "new", label: "New" },
  { value: "certified_pre_owned", label: "Certified Pre-Owned" },
  { value: "used", label: "Used" },
  { value: "salvage", label: "Salvage" },
];

export const POPULAR_MAKES = [
  "Acura", "Audi", "BMW", "Cadillac", "Chevrolet", "Chrysler",
  "Dodge", "Ferrari", "Ford", "Genesis", "GMC", "Honda", "Hyundai",
  "Infiniti", "Jaguar", "Jeep", "Kia", "Lamborghini", "Land Rover",
  "Lexus", "Lincoln", "Maserati", "Mazda", "Mercedes-Benz", "MINI",
  "Mitsubishi", "Nissan", "Porsche", "Ram", "Subaru", "Tesla",
  "Toyota", "Volkswagen", "Volvo",
];

export const US_STATES: SelectOption[] = [
  { value: "AL", label: "Alabama" }, { value: "AK", label: "Alaska" },
  { value: "AZ", label: "Arizona" }, { value: "AR", label: "Arkansas" },
  { value: "CA", label: "California" }, { value: "CO", label: "Colorado" },
  { value: "CT", label: "Connecticut" }, { value: "DE", label: "Delaware" },
  { value: "FL", label: "Florida" }, { value: "GA", label: "Georgia" },
  { value: "HI", label: "Hawaii" }, { value: "ID", label: "Idaho" },
  { value: "IL", label: "Illinois" }, { value: "IN", label: "Indiana" },
  { value: "IA", label: "Iowa" }, { value: "KS", label: "Kansas" },
  { value: "KY", label: "Kentucky" }, { value: "LA", label: "Louisiana" },
  { value: "ME", label: "Maine" }, { value: "MD", label: "Maryland" },
  { value: "MA", label: "Massachusetts" }, { value: "MI", label: "Michigan" },
  { value: "MN", label: "Minnesota" }, { value: "MS", label: "Mississippi" },
  { value: "MO", label: "Missouri" }, { value: "MT", label: "Montana" },
  { value: "NE", label: "Nebraska" }, { value: "NV", label: "Nevada" },
  { value: "NH", label: "New Hampshire" }, { value: "NJ", label: "New Jersey" },
  { value: "NM", label: "New Mexico" }, { value: "NY", label: "New York" },
  { value: "NC", label: "North Carolina" }, { value: "ND", label: "North Dakota" },
  { value: "OH", label: "Ohio" }, { value: "OK", label: "Oklahoma" },
  { value: "OR", label: "Oregon" }, { value: "PA", label: "Pennsylvania" },
  { value: "RI", label: "Rhode Island" }, { value: "SC", label: "South Carolina" },
  { value: "SD", label: "South Dakota" }, { value: "TN", label: "Tennessee" },
  { value: "TX", label: "Texas" }, { value: "UT", label: "Utah" },
  { value: "VT", label: "Vermont" }, { value: "VA", label: "Virginia" },
  { value: "WA", label: "Washington" }, { value: "WV", label: "West Virginia" },
  { value: "WI", label: "Wisconsin" }, { value: "WY", label: "Wyoming" },
];

export const VEHICLE_FEATURES_BY_CATEGORY = {
  Safety: [
    "Adaptive Cruise Control", "Lane Departure Warning", "Blind Spot Monitor",
    "Forward Collision Warning", "Automatic Emergency Braking", "Rear Cross Traffic Alert",
    "360° Camera", "Backup Camera", "Parking Sensors", "Tire Pressure Monitor",
  ],
  Comfort: [
    "Leather Seats", "Heated Front Seats", "Ventilated Seats", "Heated Rear Seats",
    "Power Seats", "Massage Seats", "Sunroof/Moonroof", "Panoramic Roof",
    "Dual-Zone Climate Control", "Tri-Zone Climate Control",
  ],
  Technology: [
    "Apple CarPlay", "Android Auto", "Navigation System", "Wireless Charging",
    "Premium Sound System", "Head-Up Display", "Digital Dashboard",
    "Wi-Fi Hotspot", "Remote Start", "Keyless Entry/Start",
  ],
  Exterior: [
    "LED Headlights", "Adaptive Headlights", "Roof Rails", "Running Boards",
    "Tow Package", "Power Liftgate", "Retractable Side Mirrors",
    "Sport Package", "Alloy Wheels", "20+ inch Wheels",
  ],
};
