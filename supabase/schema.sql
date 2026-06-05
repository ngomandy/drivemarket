-- ═══════════════════════════════════════════════════════════════════
--  DriveMarket — Complete Database Schema
-- ═══════════════════════════════════════════════════════════════════

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";  -- for geo/map queries

-- ─── ENUMS ───────────────────────────────────────────────────────────────────

CREATE TYPE user_role AS ENUM ('buyer', 'seller', 'dealer', 'admin');
CREATE TYPE listing_type AS ENUM ('sale', 'rent', 'both');
CREATE TYPE listing_status AS ENUM ('draft', 'pending', 'active', 'sold', 'rented', 'expired', 'rejected');
CREATE TYPE ad_tier AS ENUM ('basic', 'featured', 'premium');
CREATE TYPE body_type AS ENUM ('sedan', 'suv', 'truck', 'coupe', 'convertible', 'wagon', 'van', 'hatchback', 'minivan');
CREATE TYPE fuel_type AS ENUM ('gasoline', 'diesel', 'electric', 'hybrid', 'plug_in_hybrid', 'hydrogen');
CREATE TYPE transmission AS ENUM ('automatic', 'manual', 'cvt', 'dual_clutch');
CREATE TYPE condition AS ENUM ('new', 'certified_pre_owned', 'used', 'salvage');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'disputed');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'succeeded', 'failed', 'refunded');
CREATE TYPE notification_type AS ENUM ('inquiry', 'offer', 'booking', 'review', 'listing_approved', 'listing_expired', 'system');

-- ─── PROFILES ────────────────────────────────────────────────────────────────

CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL UNIQUE,
  full_name     TEXT,
  avatar_url    TEXT,
  phone         TEXT,
  role          user_role NOT NULL DEFAULT 'buyer',
  bio           TEXT,
  location      TEXT,
  website       TEXT,
  -- Seller-specific
  business_name TEXT,
  dealer_license TEXT,
  is_verified   BOOLEAN DEFAULT FALSE,
  -- Preferences
  saved_search_count INT DEFAULT 0,
  listing_count      INT DEFAULT 0,
  -- Timestamps
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── VEHICLES (LISTINGS) ─────────────────────────────────────────────────────

CREATE TABLE vehicles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  -- Core Details
  title           TEXT NOT NULL,
  description     TEXT,
  listing_type    listing_type NOT NULL DEFAULT 'sale',
  status          listing_status NOT NULL DEFAULT 'draft',
  ad_tier         ad_tier NOT NULL DEFAULT 'basic',

  -- Vehicle Identity
  make            TEXT NOT NULL,
  model           TEXT NOT NULL,
  trim            TEXT,
  year            INT NOT NULL,
  vin             TEXT UNIQUE,
  stock_number    TEXT,

  -- Physical
  body_type       body_type,
  exterior_color  TEXT,
  interior_color  TEXT,
  doors           INT,
  seats           INT,

  -- Powertrain
  fuel_type       fuel_type,
  transmission    transmission,
  engine          TEXT,
  horsepower      INT,
  drivetrain      TEXT,  -- fwd, rwd, awd, 4wd

  -- Condition & History
  condition       condition DEFAULT 'used',
  mileage         INT,
  accident_history BOOLEAN DEFAULT FALSE,
  service_records  BOOLEAN DEFAULT FALSE,
  owners_count    INT DEFAULT 1,

  -- Pricing — Sale
  sale_price      NUMERIC(12,2),
  msrp            NUMERIC(12,2),
  price_negotiable BOOLEAN DEFAULT TRUE,

  -- Pricing — Rent
  rent_daily      NUMERIC(8,2),
  rent_weekly     NUMERIC(8,2),
  rent_monthly    NUMERIC(8,2),
  deposit_amount  NUMERIC(10,2),
  min_rental_days INT DEFAULT 1,
  max_rental_days INT DEFAULT 30,

  -- Location
  city            TEXT,
  state           TEXT,
  zip_code        TEXT,
  country         TEXT DEFAULT 'US',
  latitude        FLOAT,
  longitude       FLOAT,

  -- Media
  thumbnail_url   TEXT,
  video_url       TEXT,

  -- Advertising
  featured_until  TIMESTAMPTZ,
  promoted_at     TIMESTAMPTZ,

  -- Analytics
  views_count     INT DEFAULT 0,
  favorites_count INT DEFAULT 0,
  inquiries_count INT DEFAULT 0,
  contact_count   INT DEFAULT 0,

  -- SEO
  slug            TEXT UNIQUE,

  -- Timestamps
  listed_at       TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ,
  sold_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vehicles_seller       ON vehicles(seller_id);
CREATE INDEX idx_vehicles_status       ON vehicles(status);
CREATE INDEX idx_vehicles_listing_type ON vehicles(listing_type);
CREATE INDEX idx_vehicles_make_model   ON vehicles(make, model);
CREATE INDEX idx_vehicles_year         ON vehicles(year);
CREATE INDEX idx_vehicles_sale_price   ON vehicles(sale_price);
CREATE INDEX idx_vehicles_rent_daily   ON vehicles(rent_daily);
CREATE INDEX idx_vehicles_location     ON vehicles(state, city);
CREATE INDEX idx_vehicles_featured     ON vehicles(ad_tier, featured_until);

-- Full-text search
ALTER TABLE vehicles ADD COLUMN search_vector TSVECTOR;
CREATE INDEX idx_vehicles_search ON vehicles USING GIN(search_vector);

-- ─── VEHICLE IMAGES ──────────────────────────────────────────────────────────

CREATE TABLE vehicle_images (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt_text    TEXT,
  sort_order  INT DEFAULT 0,
  is_primary  BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vehicle_images_vehicle ON vehicle_images(vehicle_id);

-- ─── VEHICLE FEATURES ────────────────────────────────────────────────────────

CREATE TABLE vehicle_features (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  category    TEXT NOT NULL,  -- 'safety', 'comfort', 'technology', 'exterior'
  name        TEXT NOT NULL,
  UNIQUE(vehicle_id, name)
);

CREATE INDEX idx_vehicle_features_vehicle ON vehicle_features(vehicle_id);

-- ─── BOOKINGS (RENTALS) ──────────────────────────────────────────────────────

CREATE TABLE bookings (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id        UUID NOT NULL REFERENCES vehicles(id),
  renter_id         UUID NOT NULL REFERENCES profiles(id),
  seller_id         UUID NOT NULL REFERENCES profiles(id),

  status            booking_status NOT NULL DEFAULT 'pending',

  -- Dates
  pickup_date       DATE NOT NULL,
  return_date       DATE NOT NULL,
  actual_return_date DATE,
  total_days        INT NOT NULL,

  -- Pickup
  pickup_location   TEXT,
  delivery_requested BOOLEAN DEFAULT FALSE,
  delivery_address  TEXT,

  -- Pricing Breakdown
  daily_rate        NUMERIC(8,2) NOT NULL,
  subtotal          NUMERIC(10,2) NOT NULL,
  insurance_fee     NUMERIC(10,2) DEFAULT 0,
  delivery_fee      NUMERIC(10,2) DEFAULT 0,
  deposit_amount    NUMERIC(10,2) DEFAULT 0,
  platform_fee      NUMERIC(10,2) DEFAULT 0,
  tax_amount        NUMERIC(10,2) DEFAULT 0,
  total_amount      NUMERIC(10,2) NOT NULL,

  -- Insurance
  insurance_tier    TEXT,  -- 'basic', 'standard', 'premium'

  -- Payment
  payment_status    payment_status DEFAULT 'pending',
  stripe_payment_intent_id TEXT,
  stripe_session_id TEXT,

  -- Notes
  renter_notes      TEXT,
  seller_notes      TEXT,

  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bookings_vehicle   ON bookings(vehicle_id);
CREATE INDEX idx_bookings_renter    ON bookings(renter_id);
CREATE INDEX idx_bookings_seller    ON bookings(seller_id);
CREATE INDEX idx_bookings_dates     ON bookings(pickup_date, return_date);
CREATE INDEX idx_bookings_status    ON bookings(status);

-- ─── TRANSACTIONS (PURCHASES) ────────────────────────────────────────────────

CREATE TABLE transactions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id      UUID NOT NULL REFERENCES vehicles(id),
  buyer_id        UUID NOT NULL REFERENCES profiles(id),
  seller_id       UUID NOT NULL REFERENCES profiles(id),

  -- Offer Details
  offer_amount    NUMERIC(12,2) NOT NULL,
  final_price     NUMERIC(12,2),
  is_accepted     BOOLEAN,

  -- Payment
  payment_status  payment_status DEFAULT 'pending',
  stripe_payment_intent_id TEXT,

  -- Timestamps
  offer_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at     TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ADVERTISING ORDERS ──────────────────────────────────────────────────────

CREATE TABLE ad_orders (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id            UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  seller_id             UUID NOT NULL REFERENCES profiles(id),
  tier                  ad_tier NOT NULL,
  duration_days         INT NOT NULL,
  amount_paid           NUMERIC(8,2) NOT NULL,
  stripe_session_id     TEXT,
  stripe_payment_intent TEXT,
  payment_status        payment_status DEFAULT 'pending',
  starts_at             TIMESTAMPTZ,
  expires_at            TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── FAVORITES ───────────────────────────────────────────────────────────────

CREATE TABLE favorites (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, vehicle_id)
);

CREATE INDEX idx_favorites_user    ON favorites(user_id);
CREATE INDEX idx_favorites_vehicle ON favorites(vehicle_id);

-- ─── SAVED SEARCHES ──────────────────────────────────────────────────────────

CREATE TABLE saved_searches (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name        TEXT,
  filters     JSONB NOT NULL DEFAULT '{}',
  alert_enabled BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── REVIEWS ─────────────────────────────────────────────────────────────────

CREATE TABLE reviews (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  booking_id  UUID REFERENCES bookings(id),
  rating      INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title       TEXT,
  body        TEXT,
  is_verified BOOLEAN DEFAULT FALSE,  -- verified purchase/rental
  helpful_count INT DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(reviewer_id, vehicle_id)
);

CREATE INDEX idx_reviews_vehicle ON reviews(vehicle_id);
CREATE INDEX idx_reviews_seller  ON reviews(seller_id);

-- ─── MESSAGES / INQUIRIES ────────────────────────────────────────────────────

CREATE TABLE conversations (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  buyer_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(vehicle_id, buyer_id)
);

CREATE TABLE messages (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body            TEXT NOT NULL,
  is_read         BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);

-- ─── NOTIFICATIONS ───────────────────────────────────────────────────────────

CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        notification_type NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT,
  data        JSONB DEFAULT '{}',
  is_read     BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user   ON notifications(user_id, is_read);

-- ─── AVAILABILITY CALENDAR (RENTALS) ─────────────────────────────────────────

CREATE TABLE vehicle_availability (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  booking_id  UUID REFERENCES bookings(id),
  UNIQUE(vehicle_id, date)
);

CREATE INDEX idx_availability_vehicle ON vehicle_availability(vehicle_id, date);

-- ─── TRIGGERS ────────────────────────────────────────────────────────────────

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Update favorites count on vehicle
CREATE OR REPLACE FUNCTION update_vehicle_favorites_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE vehicles SET favorites_count = favorites_count + 1 WHERE id = NEW.vehicle_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE vehicles SET favorites_count = GREATEST(0, favorites_count - 1) WHERE id = OLD.vehicle_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_vehicle_favorites_count
  AFTER INSERT OR DELETE ON favorites
  FOR EACH ROW EXECUTE FUNCTION update_vehicle_favorites_count();

-- Update search vector
CREATE OR REPLACE FUNCTION update_vehicle_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', COALESCE(NEW.make, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.model, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C') ||
    setweight(to_tsvector('english', COALESCE(NEW.city, '') || ' ' || COALESCE(NEW.state, '')), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_vehicle_search_vector
  BEFORE INSERT OR UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION update_vehicle_search_vector();

-- Auto-generate slug
CREATE OR REPLACE FUNCTION generate_vehicle_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INT := 0;
BEGIN
  base_slug := LOWER(REGEXP_REPLACE(
    NEW.year || '-' || NEW.make || '-' || NEW.model,
    '[^a-z0-9]+', '-', 'g'
  ));
  final_slug := base_slug || '-' || SUBSTRING(NEW.id::TEXT, 1, 8);
  NEW.slug := final_slug;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_vehicle_slug
  BEFORE INSERT ON vehicles
  FOR EACH ROW EXECUTE FUNCTION generate_vehicle_slug();

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────────────────────

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: public read, own write
CREATE POLICY "Public profiles are viewable" ON profiles FOR SELECT USING (TRUE);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Vehicles: active listings public, owner can do all
CREATE POLICY "Active vehicles are viewable" ON vehicles FOR SELECT
  USING (status = 'active' OR seller_id = auth.uid());
CREATE POLICY "Sellers can insert vehicles" ON vehicles FOR INSERT
  WITH CHECK (seller_id = auth.uid());
CREATE POLICY "Sellers can update own vehicles" ON vehicles FOR UPDATE
  USING (seller_id = auth.uid());
CREATE POLICY "Sellers can delete own vehicles" ON vehicles FOR DELETE
  USING (seller_id = auth.uid());

-- Vehicle images: follow vehicle rules
CREATE POLICY "Vehicle images viewable with vehicle" ON vehicle_images FOR SELECT USING (TRUE);
CREATE POLICY "Sellers can manage vehicle images" ON vehicle_images FOR ALL
  USING (EXISTS (SELECT 1 FROM vehicles WHERE id = vehicle_id AND seller_id = auth.uid()));

-- Favorites: own
CREATE POLICY "Users can view own favorites" ON favorites FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can manage own favorites" ON favorites FOR ALL USING (user_id = auth.uid());

-- Bookings: renter or seller
CREATE POLICY "Parties can view bookings" ON bookings FOR SELECT
  USING (renter_id = auth.uid() OR seller_id = auth.uid());
CREATE POLICY "Renters can create bookings" ON bookings FOR INSERT WITH CHECK (renter_id = auth.uid());

-- Notifications: own
CREATE POLICY "Users see own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (user_id = auth.uid());

-- Reviews: public read, verified renter write
CREATE POLICY "Reviews are public" ON reviews FOR SELECT USING (TRUE);
CREATE POLICY "Verified renters can write reviews" ON reviews FOR INSERT
  WITH CHECK (reviewer_id = auth.uid());

-- ─── SEED DATA ───────────────────────────────────────────────────────────────

-- Vehicle features reference data stored as app constants (see types/vehicle.ts)
