import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PAT = process.env.SUPABASE_PAT; // set via: export SUPABASE_PAT=sbp_...
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF; // e.g. hhdtylvtvyobnfmfbrxo
const API = `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`;

async function sql(query, label = '') {
  const res = await fetch(API, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${PAT}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  });
  const data = await res.json();
  if (data.message || data.error) {
    const msg = data.message || data.error;
    // Ignore "already exists" errors — safe to re-run
    if (msg.includes('already exists') || msg.includes('duplicate')) {
      console.log(`  ⚠ ${label || 'query'}: already exists (skipped)`);
    } else {
      console.error(`  ✗ ${label || 'query'}: ${msg}`);
      return false;
    }
  } else {
    console.log(`  ✓ ${label}`);
  }
  return true;
}

console.log('\n🚀 Pushing DriveMarket schema to Supabase...\n');

// ── EXTENSIONS ────────────────────────────────────────────────────────────────
console.log('📦 Extensions');
await sql(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`, 'uuid-ossp');

// ── ENUMS ─────────────────────────────────────────────────────────────────────
console.log('\n🔤 Enums');
const enums = [
  [`CREATE TYPE user_role AS ENUM ('buyer','seller','dealer','admin');`, 'user_role'],
  [`CREATE TYPE listing_type AS ENUM ('sale','rent','both');`, 'listing_type'],
  [`CREATE TYPE listing_status AS ENUM ('draft','pending','active','sold','rented','expired','rejected');`, 'listing_status'],
  [`CREATE TYPE ad_tier AS ENUM ('basic','featured','premium');`, 'ad_tier'],
  [`CREATE TYPE body_type AS ENUM ('sedan','suv','truck','coupe','convertible','wagon','van','hatchback','minivan');`, 'body_type'],
  [`CREATE TYPE fuel_type AS ENUM ('gasoline','diesel','electric','hybrid','plug_in_hybrid','hydrogen');`, 'fuel_type'],
  [`CREATE TYPE transmission AS ENUM ('automatic','manual','cvt','dual_clutch');`, 'transmission'],
  [`CREATE TYPE condition AS ENUM ('new','certified_pre_owned','used','salvage');`, 'condition'],
  [`CREATE TYPE booking_status AS ENUM ('pending','confirmed','active','completed','cancelled','disputed');`, 'booking_status'],
  [`CREATE TYPE payment_status AS ENUM ('pending','processing','succeeded','failed','refunded');`, 'payment_status'],
  [`CREATE TYPE notification_type AS ENUM ('inquiry','offer','booking','review','listing_approved','listing_expired','system');`, 'notification_type'],
];
for (const [q, label] of enums) await sql(q, label);

// ── TABLES ────────────────────────────────────────────────────────────────────
console.log('\n📋 Tables');

await sql(`
CREATE TABLE IF NOT EXISTS profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL UNIQUE,
  full_name     TEXT,
  avatar_url    TEXT,
  phone         TEXT,
  role          user_role NOT NULL DEFAULT 'buyer',
  bio           TEXT,
  location      TEXT,
  website       TEXT,
  business_name TEXT,
  dealer_license TEXT,
  is_verified   BOOLEAN DEFAULT FALSE,
  saved_search_count INT DEFAULT 0,
  listing_count      INT DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'profiles');

await sql(`
CREATE TABLE IF NOT EXISTS vehicles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT,
  listing_type    listing_type NOT NULL DEFAULT 'sale',
  status          listing_status NOT NULL DEFAULT 'draft',
  ad_tier         ad_tier NOT NULL DEFAULT 'basic',
  make            TEXT NOT NULL,
  model           TEXT NOT NULL,
  trim            TEXT,
  year            INT NOT NULL,
  vin             TEXT UNIQUE,
  stock_number    TEXT,
  body_type       body_type,
  exterior_color  TEXT,
  interior_color  TEXT,
  doors           INT,
  seats           INT,
  fuel_type       fuel_type,
  transmission    transmission,
  engine          TEXT,
  horsepower      INT,
  drivetrain      TEXT,
  condition       condition DEFAULT 'used',
  mileage         INT,
  accident_history BOOLEAN DEFAULT FALSE,
  service_records  BOOLEAN DEFAULT FALSE,
  owners_count    INT DEFAULT 1,
  sale_price      NUMERIC(12,2),
  msrp            NUMERIC(12,2),
  price_negotiable BOOLEAN DEFAULT TRUE,
  rent_daily      NUMERIC(8,2),
  rent_weekly     NUMERIC(8,2),
  rent_monthly    NUMERIC(8,2),
  deposit_amount  NUMERIC(10,2),
  min_rental_days INT DEFAULT 1,
  max_rental_days INT DEFAULT 30,
  city            TEXT,
  state           TEXT,
  zip_code        TEXT,
  country         TEXT DEFAULT 'US',
  latitude        FLOAT,
  longitude       FLOAT,
  thumbnail_url   TEXT,
  video_url       TEXT,
  featured_until  TIMESTAMPTZ,
  promoted_at     TIMESTAMPTZ,
  views_count     INT DEFAULT 0,
  favorites_count INT DEFAULT 0,
  inquiries_count INT DEFAULT 0,
  contact_count   INT DEFAULT 0,
  slug            TEXT UNIQUE,
  listed_at       TIMESTAMPTZ,
  expires_at      TIMESTAMPTZ,
  sold_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'vehicles');

await sql(`ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS search_vector TSVECTOR;`, 'vehicles.search_vector');

await sql(`
CREATE TABLE IF NOT EXISTS vehicle_images (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  alt_text    TEXT,
  sort_order  INT DEFAULT 0,
  is_primary  BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'vehicle_images');

await sql(`
CREATE TABLE IF NOT EXISTS vehicle_features (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  category    TEXT NOT NULL,
  name        TEXT NOT NULL,
  UNIQUE(vehicle_id, name)
);`, 'vehicle_features');

await sql(`
CREATE TABLE IF NOT EXISTS bookings (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id        UUID NOT NULL REFERENCES vehicles(id),
  renter_id         UUID NOT NULL REFERENCES profiles(id),
  seller_id         UUID NOT NULL REFERENCES profiles(id),
  status            booking_status NOT NULL DEFAULT 'pending',
  pickup_date       DATE NOT NULL,
  return_date       DATE NOT NULL,
  actual_return_date DATE,
  total_days        INT NOT NULL,
  pickup_location   TEXT,
  delivery_requested BOOLEAN DEFAULT FALSE,
  delivery_address  TEXT,
  daily_rate        NUMERIC(8,2) NOT NULL,
  subtotal          NUMERIC(10,2) NOT NULL,
  insurance_fee     NUMERIC(10,2) DEFAULT 0,
  delivery_fee      NUMERIC(10,2) DEFAULT 0,
  deposit_amount    NUMERIC(10,2) DEFAULT 0,
  platform_fee      NUMERIC(10,2) DEFAULT 0,
  tax_amount        NUMERIC(10,2) DEFAULT 0,
  total_amount      NUMERIC(10,2) NOT NULL,
  insurance_tier    TEXT,
  payment_status    payment_status DEFAULT 'pending',
  stripe_payment_intent_id TEXT,
  stripe_session_id TEXT,
  renter_notes      TEXT,
  seller_notes      TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'bookings');

await sql(`
CREATE TABLE IF NOT EXISTS transactions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id      UUID NOT NULL REFERENCES vehicles(id),
  buyer_id        UUID NOT NULL REFERENCES profiles(id),
  seller_id       UUID NOT NULL REFERENCES profiles(id),
  offer_amount    NUMERIC(12,2) NOT NULL,
  final_price     NUMERIC(12,2),
  is_accepted     BOOLEAN,
  payment_status  payment_status DEFAULT 'pending',
  stripe_payment_intent_id TEXT,
  offer_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at     TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'transactions');

await sql(`
CREATE TABLE IF NOT EXISTS ad_orders (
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
);`, 'ad_orders');

await sql(`
CREATE TABLE IF NOT EXISTS favorites (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, vehicle_id)
);`, 'favorites');

await sql(`
CREATE TABLE IF NOT EXISTS saved_searches (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name        TEXT,
  filters     JSONB NOT NULL DEFAULT '{}',
  alert_enabled BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'saved_searches');

await sql(`
CREATE TABLE IF NOT EXISTS reviews (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  booking_id  UUID REFERENCES bookings(id),
  rating      INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title       TEXT,
  body        TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  helpful_count INT DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(reviewer_id, vehicle_id)
);`, 'reviews');

await sql(`
CREATE TABLE IF NOT EXISTS conversations (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  buyer_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_message_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(vehicle_id, buyer_id)
);`, 'conversations');

await sql(`
CREATE TABLE IF NOT EXISTS messages (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body            TEXT NOT NULL,
  is_read         BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'messages');

await sql(`
CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type        notification_type NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT,
  data        JSONB DEFAULT '{}',
  is_read     BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`, 'notifications');

await sql(`
CREATE TABLE IF NOT EXISTS vehicle_availability (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id  UUID NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  booking_id  UUID REFERENCES bookings(id),
  UNIQUE(vehicle_id, date)
);`, 'vehicle_availability');

// ── INDEXES ───────────────────────────────────────────────────────────────────
console.log('\n🔍 Indexes');
const indexes = [
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_seller ON vehicles(seller_id);`, 'idx_vehicles_seller'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);`, 'idx_vehicles_status'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_listing_type ON vehicles(listing_type);`, 'idx_vehicles_listing_type'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_make_model ON vehicles(make, model);`, 'idx_vehicles_make_model'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_year ON vehicles(year);`, 'idx_vehicles_year'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_sale_price ON vehicles(sale_price);`, 'idx_vehicles_sale_price'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_location ON vehicles(state, city);`, 'idx_vehicles_location'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_featured ON vehicles(ad_tier, featured_until);`, 'idx_vehicles_featured'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicles_search ON vehicles USING GIN(search_vector);`, 'idx_vehicles_search'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicle_images_vehicle ON vehicle_images(vehicle_id);`, 'idx_vehicle_images'],
  [`CREATE INDEX IF NOT EXISTS idx_vehicle_features_vehicle ON vehicle_features(vehicle_id);`, 'idx_vehicle_features'],
  [`CREATE INDEX IF NOT EXISTS idx_bookings_vehicle ON bookings(vehicle_id);`, 'idx_bookings_vehicle'],
  [`CREATE INDEX IF NOT EXISTS idx_bookings_renter ON bookings(renter_id);`, 'idx_bookings_renter'],
  [`CREATE INDEX IF NOT EXISTS idx_bookings_seller ON bookings(seller_id);`, 'idx_bookings_seller'],
  [`CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(pickup_date, return_date);`, 'idx_bookings_dates'],
  [`CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);`, 'idx_favorites_user'],
  [`CREATE INDEX IF NOT EXISTS idx_favorites_vehicle ON favorites(vehicle_id);`, 'idx_favorites_vehicle'],
  [`CREATE INDEX IF NOT EXISTS idx_reviews_vehicle ON reviews(vehicle_id);`, 'idx_reviews_vehicle'],
  [`CREATE INDEX IF NOT EXISTS idx_reviews_seller ON reviews(seller_id);`, 'idx_reviews_seller'],
  [`CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);`, 'idx_messages'],
  [`CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);`, 'idx_notifications'],
  [`CREATE INDEX IF NOT EXISTS idx_availability_vehicle ON vehicle_availability(vehicle_id, date);`, 'idx_availability'],
];
for (const [q, label] of indexes) await sql(q, label);

// ── FUNCTIONS & TRIGGERS ──────────────────────────────────────────────────────
console.log('\n⚙️  Functions & Triggers');

await sql(`
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;`, 'fn:update_updated_at');

await sql(`
DROP TRIGGER IF EXISTS trg_vehicles_updated_at ON vehicles;
CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();`, 'trg:vehicles_updated_at');

await sql(`
DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();`, 'trg:bookings_updated_at');

await sql(`
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();`, 'trg:profiles_updated_at');

await sql(`
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;`, 'fn:handle_new_user');

await sql(`
DROP TRIGGER IF EXISTS trg_on_auth_user_created ON auth.users;
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();`, 'trg:on_auth_user_created');

await sql(`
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
$$ LANGUAGE plpgsql;`, 'fn:favorites_count');

await sql(`
DROP TRIGGER IF EXISTS trg_vehicle_favorites_count ON favorites;
CREATE TRIGGER trg_vehicle_favorites_count
  AFTER INSERT OR DELETE ON favorites
  FOR EACH ROW EXECUTE FUNCTION update_vehicle_favorites_count();`, 'trg:favorites_count');

await sql(`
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
$$ LANGUAGE plpgsql;`, 'fn:search_vector');

await sql(`
DROP TRIGGER IF EXISTS trg_vehicle_search_vector ON vehicles;
CREATE TRIGGER trg_vehicle_search_vector
  BEFORE INSERT OR UPDATE ON vehicles
  FOR EACH ROW EXECUTE FUNCTION update_vehicle_search_vector();`, 'trg:search_vector');

await sql(`
CREATE OR REPLACE FUNCTION generate_vehicle_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
BEGIN
  base_slug := LOWER(REGEXP_REPLACE(
    NEW.year::TEXT || '-' || NEW.make || '-' || NEW.model,
    '[^a-z0-9]+', '-', 'g'
  ));
  NEW.slug := base_slug || '-' || SUBSTRING(NEW.id::TEXT, 1, 8);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;`, 'fn:generate_slug');

await sql(`
DROP TRIGGER IF EXISTS trg_vehicle_slug ON vehicles;
CREATE TRIGGER trg_vehicle_slug
  BEFORE INSERT ON vehicles
  FOR EACH ROW EXECUTE FUNCTION generate_vehicle_slug();`, 'trg:vehicle_slug');

await sql(`
CREATE OR REPLACE FUNCTION increment_vehicle_views(vid UUID)
RETURNS void AS $$
  UPDATE vehicles SET views_count = views_count + 1 WHERE id = vid;
$$ LANGUAGE SQL SECURITY DEFINER;`, 'fn:increment_views');

// ── ROW LEVEL SECURITY ────────────────────────────────────────────────────────
console.log('\n🔒 Row Level Security');
const tables = ['profiles','vehicles','vehicle_images','vehicle_features','bookings','transactions','favorites','saved_searches','reviews','conversations','messages','notifications','vehicle_availability'];
for (const t of tables) {
  await sql(`ALTER TABLE ${t} ENABLE ROW LEVEL SECURITY;`, `RLS: ${t}`);
}

// Policies
await sql(`
DROP POLICY IF EXISTS "Public profiles are viewable" ON profiles;
CREATE POLICY "Public profiles are viewable" ON profiles FOR SELECT USING (TRUE);`, 'policy:profiles select');

await sql(`
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);`, 'policy:profiles update');

await sql(`
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);`, 'policy:profiles insert');

await sql(`
DROP POLICY IF EXISTS "Active vehicles are viewable" ON vehicles;
CREATE POLICY "Active vehicles are viewable" ON vehicles FOR SELECT
  USING (status = 'active' OR seller_id = auth.uid());`, 'policy:vehicles select');

await sql(`
DROP POLICY IF EXISTS "Sellers can insert vehicles" ON vehicles;
CREATE POLICY "Sellers can insert vehicles" ON vehicles FOR INSERT
  WITH CHECK (seller_id = auth.uid());`, 'policy:vehicles insert');

await sql(`
DROP POLICY IF EXISTS "Sellers can update own vehicles" ON vehicles;
CREATE POLICY "Sellers can update own vehicles" ON vehicles FOR UPDATE
  USING (seller_id = auth.uid());`, 'policy:vehicles update');

await sql(`
DROP POLICY IF EXISTS "Sellers can delete own vehicles" ON vehicles;
CREATE POLICY "Sellers can delete own vehicles" ON vehicles FOR DELETE
  USING (seller_id = auth.uid());`, 'policy:vehicles delete');

await sql(`
DROP POLICY IF EXISTS "Vehicle images viewable" ON vehicle_images;
CREATE POLICY "Vehicle images viewable" ON vehicle_images FOR SELECT USING (TRUE);`, 'policy:vehicle_images select');

await sql(`
DROP POLICY IF EXISTS "Sellers manage vehicle images" ON vehicle_images;
CREATE POLICY "Sellers manage vehicle images" ON vehicle_images FOR ALL
  USING (EXISTS (SELECT 1 FROM vehicles WHERE id = vehicle_id AND seller_id = auth.uid()));`, 'policy:vehicle_images all');

await sql(`
DROP POLICY IF EXISTS "Vehicle features viewable" ON vehicle_features;
CREATE POLICY "Vehicle features viewable" ON vehicle_features FOR SELECT USING (TRUE);`, 'policy:vehicle_features select');

await sql(`
DROP POLICY IF EXISTS "Users view own favorites" ON favorites;
CREATE POLICY "Users view own favorites" ON favorites FOR SELECT USING (user_id = auth.uid());`, 'policy:favorites select');

await sql(`
DROP POLICY IF EXISTS "Users manage own favorites" ON favorites;
CREATE POLICY "Users manage own favorites" ON favorites FOR ALL USING (user_id = auth.uid());`, 'policy:favorites all');

await sql(`
DROP POLICY IF EXISTS "Parties view bookings" ON bookings;
CREATE POLICY "Parties view bookings" ON bookings FOR SELECT
  USING (renter_id = auth.uid() OR seller_id = auth.uid());`, 'policy:bookings select');

await sql(`
DROP POLICY IF EXISTS "Renters create bookings" ON bookings;
CREATE POLICY "Renters create bookings" ON bookings FOR INSERT WITH CHECK (renter_id = auth.uid());`, 'policy:bookings insert');

await sql(`
DROP POLICY IF EXISTS "Users see own notifications" ON notifications;
CREATE POLICY "Users see own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());`, 'policy:notifications select');

await sql(`
DROP POLICY IF EXISTS "Users update own notifications" ON notifications;
CREATE POLICY "Users update own notifications" ON notifications FOR UPDATE USING (user_id = auth.uid());`, 'policy:notifications update');

await sql(`
DROP POLICY IF EXISTS "Reviews are public" ON reviews;
CREATE POLICY "Reviews are public" ON reviews FOR SELECT USING (TRUE);`, 'policy:reviews select');

await sql(`
DROP POLICY IF EXISTS "Verified renters write reviews" ON reviews;
CREATE POLICY "Verified renters write reviews" ON reviews FOR INSERT WITH CHECK (reviewer_id = auth.uid());`, 'policy:reviews insert');

await sql(`
DROP POLICY IF EXISTS "Users view own saved searches" ON saved_searches;
CREATE POLICY "Users view own saved searches" ON saved_searches FOR ALL USING (user_id = auth.uid());`, 'policy:saved_searches');

await sql(`
DROP POLICY IF EXISTS "Parties view conversations" ON conversations;
CREATE POLICY "Parties view conversations" ON conversations FOR SELECT
  USING (buyer_id = auth.uid() OR seller_id = auth.uid());`, 'policy:conversations select');

await sql(`
DROP POLICY IF EXISTS "Buyers create conversations" ON conversations;
CREATE POLICY "Buyers create conversations" ON conversations FOR INSERT WITH CHECK (buyer_id = auth.uid());`, 'policy:conversations insert');

await sql(`
DROP POLICY IF EXISTS "Parties view messages" ON messages;
CREATE POLICY "Parties view messages" ON messages FOR SELECT
  USING (EXISTS (SELECT 1 FROM conversations c WHERE c.id = conversation_id AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())));`, 'policy:messages select');

await sql(`
DROP POLICY IF EXISTS "Parties send messages" ON messages;
CREATE POLICY "Parties send messages" ON messages FOR INSERT WITH CHECK (sender_id = auth.uid());`, 'policy:messages insert');

// ── STORAGE POLICIES ─────────────────────────────────────────────────────────
console.log('\n🗄️  Storage Policies');
await sql(`
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('vehicle-images', 'vehicle-images', true, 10485760, ARRAY['image/jpeg','image/png','image/webp','image/avif','image/gif'])
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 10485760;`, 'storage: bucket upsert');

await sql(`
DROP POLICY IF EXISTS "Anyone can view vehicle images" ON storage.objects;
CREATE POLICY "Anyone can view vehicle images" ON storage.objects
  FOR SELECT USING (bucket_id = 'vehicle-images');`, 'storage: public read');

await sql(`
DROP POLICY IF EXISTS "Auth users can upload vehicle images" ON storage.objects;
CREATE POLICY "Auth users can upload vehicle images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'vehicle-images' AND auth.role() = 'authenticated');`, 'storage: auth upload');

await sql(`
DROP POLICY IF EXISTS "Users can delete own vehicle images" ON storage.objects;
CREATE POLICY "Users can delete own vehicle images" ON storage.objects
  FOR DELETE USING (bucket_id = 'vehicle-images' AND auth.uid()::text = (storage.foldername(name))[1]);`, 'storage: auth delete');

console.log('\n✅ Schema pushed successfully!\n');
