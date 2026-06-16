/**
 * Seed DriveMarket with demo vehicle listings.
 * Run: node scripts/seed-demo.mjs
 *
 * Creates a demo seller + 15 diverse vehicles with real Unsplash photos.
 */

const SUPABASE_URL = 'https://hhdtylvtvyobnfmfbrxo.supabase.co';
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_KEY;

if (!SERVICE_KEY) {
  console.error('Set SUPABASE_SERVICE_KEY env var');
  process.exit(1);
}

const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

async function db(path, method = 'GET', body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`${method} ${path} → ${res.status}: ${err}`);
  }
  return res.json();
}

// ── Demo seller ───────────────────────────────────────────────────────────────
const SELLER_ID = '00000000-0000-0000-0000-000000000001';

// Upsert demo seller profile (bypasses auth.users FK via service role)
await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
  method: 'POST',
  headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
  body: JSON.stringify({
    id: SELLER_ID,
    email: 'demo@drivemarket.com',
    full_name: 'DriveMarket Demo',
    business_name: 'DriveMarket Showcase Dealer',
    role: 'dealer',
    is_verified: true,
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&q=80',
    location: 'Los Angeles, CA',
    listing_count: 15,
  }),
}).then(r => r.ok ? console.log('✓ Demo seller upserted') : r.text().then(t => console.log('seller note:', t.slice(0, 100))));

// ── Vehicle data ──────────────────────────────────────────────────────────────
const NOW = new Date().toISOString();
const FUTURE = new Date(Date.now() + 30 * 864e5).toISOString();

const VEHICLES = [
  {
    title: '2023 Tesla Model Y Long Range',
    make: 'Tesla', model: 'Model Y', trim: 'Long Range', year: 2023,
    body_type: 'suv', fuel_type: 'electric', transmission: 'automatic',
    drivetrain: 'awd', condition: 'used', mileage: 18400,
    exterior_color: 'Pearl White', interior_color: 'Black',
    horsepower: 384, seats: 5, doors: 4,
    sale_price: 42900, msrp: 52990, price_negotiable: false,
    rent_daily: 149, rent_weekly: 850, deposit_amount: 500,
    listing_type: 'both', status: 'active', ad_tier: 'premium',
    city: 'Los Angeles', state: 'CA', zip_code: '90001',
    description: 'One-owner Tesla Model Y in pristine condition. Full self-driving capability, premium audio, panoramic glass roof. Supercharger network access included. 18,400 miles — barely broken in.',
    thumbnail_url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&q=80',
    featured_until: FUTURE,
  },
  {
    title: '2022 BMW X5 xDrive40i',
    make: 'BMW', model: 'X5', trim: 'xDrive40i', year: 2022,
    body_type: 'suv', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: 'awd', condition: 'certified_pre_owned', mileage: 31200,
    exterior_color: 'Alpine White', interior_color: 'Cognac Leather',
    horsepower: 335, engine: '3.0L Turbo Inline-6', seats: 5, doors: 4,
    sale_price: 58500, msrp: 67400, price_negotiable: true,
    listing_type: 'sale', status: 'active', ad_tier: 'featured',
    city: 'Beverly Hills', state: 'CA', zip_code: '90210',
    description: 'BMW Certified Pre-Owned X5 with full warranty. Heated/ventilated seats, panoramic sunroof, Harman Kardon audio, 360° camera. One of the most refined luxury SUVs on the road.',
    thumbnail_url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
    featured_until: FUTURE,
  },
  {
    title: '2024 Ford F-150 Lariat',
    make: 'Ford', model: 'F-150', trim: 'Lariat', year: 2024,
    body_type: 'truck', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: '4wd', condition: 'new', mileage: 450,
    exterior_color: 'Iconic Silver', interior_color: 'Medium Earth Gray',
    horsepower: 400, engine: '3.5L EcoBoost V6', seats: 5, doors: 4,
    sale_price: 54900, msrp: 57200, price_negotiable: true,
    listing_type: 'sale', status: 'active', ad_tier: 'basic',
    city: 'Dallas', state: 'TX', zip_code: '75201',
    description: 'Brand new F-150 Lariat with Pro Trailer Backup Assist, B&O premium audio, 12" touchscreen, Max Recline seats. America\'s best-selling truck for a reason.',
    thumbnail_url: 'https://images.unsplash.com/photo-1632245889029-e406faaa34cd?w=800&q=80',
  },
  {
    title: '2023 Toyota RAV4 Hybrid XSE',
    make: 'Toyota', model: 'RAV4', trim: 'Hybrid XSE', year: 2023,
    body_type: 'suv', fuel_type: 'hybrid', transmission: 'cvt',
    drivetrain: 'awd', condition: 'used', mileage: 22100,
    exterior_color: 'Blueprint', interior_color: 'Black',
    horsepower: 219, engine: '2.5L 4-Cyl Hybrid', seats: 5, doors: 4,
    sale_price: 35800, msrp: 39450, price_negotiable: false,
    rent_daily: 89, rent_weekly: 520, deposit_amount: 300,
    listing_type: 'both', status: 'active', ad_tier: 'featured',
    city: 'Seattle', state: 'WA', zip_code: '98101',
    description: 'Fuel-efficient hybrid SUV perfect for city and highway. Toyota Safety Sense 2.0, wireless Apple CarPlay, heated front seats, moonroof. 36 MPG combined.',
    thumbnail_url: 'https://images.unsplash.com/photo-1592853285447-c2bd02267bc2?w=800&q=80',
    featured_until: FUTURE,
  },
  {
    title: '2022 Mercedes-Benz C300 Sedan',
    make: 'Mercedes-Benz', model: 'C300', trim: 'Sedan', year: 2022,
    body_type: 'sedan', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: 'rwd', condition: 'certified_pre_owned', mileage: 28900,
    exterior_color: 'Polar White', interior_color: 'Mahogany/Black Leather',
    horsepower: 255, engine: '2.0L Turbo I-4', seats: 5, doors: 4,
    sale_price: 44500, msrp: 51900, price_negotiable: true,
    listing_type: 'sale', status: 'active', ad_tier: 'basic',
    city: 'Miami', state: 'FL', zip_code: '33101',
    description: 'MBUSA Certified with 2-year unlimited mileage warranty. AMG Line package, MBUX infotainment, ambient lighting, panoramic sunroof. Luxury without the wait.',
    thumbnail_url: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800&q=80',
  },
  {
    title: '2021 Chevrolet Silverado 1500 LTZ',
    make: 'Chevrolet', model: 'Silverado 1500', trim: 'LTZ', year: 2021,
    body_type: 'truck', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: '4wd', condition: 'used', mileage: 45300,
    exterior_color: 'Black', interior_color: 'Jet Black Leather',
    horsepower: 355, engine: '5.3L V8', seats: 5, doors: 4,
    sale_price: 41900, price_negotiable: true,
    listing_type: 'sale', status: 'active', ad_tier: 'basic',
    city: 'Chicago', state: 'IL', zip_code: '60601',
    description: 'Loaded Silverado LTZ with Duramax diesel-alternative 5.3L V8. Multi-Flex tailgate, Bose audio, heated/cooled leather seats, Power running boards.',
    thumbnail_url: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&q=80',
  },
  {
    title: '2023 Honda Civic Sport Touring',
    make: 'Honda', model: 'Civic', trim: 'Sport Touring', year: 2023,
    body_type: 'sedan', fuel_type: 'gasoline', transmission: 'cvt',
    drivetrain: 'fwd', condition: 'used', mileage: 14600,
    exterior_color: 'Sonic Gray Pearl', interior_color: 'Black',
    horsepower: 158, engine: '1.5L Turbo I-4', seats: 5, doors: 4,
    sale_price: 27900, msrp: 30150, price_negotiable: false,
    rent_daily: 65, rent_weekly: 380, deposit_amount: 200,
    listing_type: 'both', status: 'active', ad_tier: 'basic',
    city: 'Austin', state: 'TX', zip_code: '78701',
    description: 'Sporty and fuel-efficient Civic Sport Touring. Wireless CarPlay/Android Auto, heated seats, sunroof, Honda Sensing suite. The perfect daily driver.',
    thumbnail_url: 'https://images.unsplash.com/photo-1629897048514-3dd7414fe72a?w=800&q=80',
  },
  {
    title: '2022 Porsche Cayenne S',
    make: 'Porsche', model: 'Cayenne', trim: 'S', year: 2022,
    body_type: 'suv', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: 'awd', condition: 'used', mileage: 19800,
    exterior_color: 'Jet Black Metallic', interior_color: 'Black/Bordeaux Red',
    horsepower: 434, engine: '2.9L Twin-Turbo V6', seats: 5, doors: 4,
    sale_price: 89900, msrp: 105000, price_negotiable: true,
    rent_daily: 299, rent_weekly: 1750, deposit_amount: 2000,
    listing_type: 'both', status: 'active', ad_tier: 'premium',
    city: 'Scottsdale', state: 'AZ', zip_code: '85251',
    description: 'Stunning Cayenne S with Sport Chrono Package, PASM air suspension, Bose Surround Sound, panoramic roof, Sport Exhaust. The benchmark luxury performance SUV.',
    thumbnail_url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80',
    featured_until: FUTURE,
  },
  {
    title: '2023 Jeep Wrangler Rubicon 4xe',
    make: 'Jeep', model: 'Wrangler', trim: 'Rubicon 4xe', year: 2023,
    body_type: 'suv', fuel_type: 'plug_in_hybrid', transmission: 'automatic',
    drivetrain: '4wd', condition: 'used', mileage: 8900,
    exterior_color: 'Hydro Blue', interior_color: 'Black',
    horsepower: 375, engine: '2.0L PHEV', seats: 5, doors: 4,
    sale_price: 62500, price_negotiable: true,
    listing_type: 'sale', status: 'active', ad_tier: 'basic',
    city: 'Denver', state: 'CO', zip_code: '80201',
    description: 'Trail-rated Wrangler Rubicon 4xe — the world\'s most capable plug-in hybrid. Electric-only 21-mile range, 375hp combined, removable top and doors. Adventure awaits.',
    thumbnail_url: 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=800&q=80',
  },
  {
    title: '2022 Audi A4 Premium Plus',
    make: 'Audi', model: 'A4', trim: 'Premium Plus', year: 2022,
    body_type: 'sedan', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: 'awd', condition: 'certified_pre_owned', mileage: 33100,
    exterior_color: 'Florett Silver', interior_color: 'Rock Gray',
    horsepower: 201, engine: '2.0L TFSI I-4', seats: 5, doors: 4,
    sale_price: 38900, msrp: 46500, price_negotiable: false,
    rent_daily: 119, rent_weekly: 699, deposit_amount: 500,
    listing_type: 'both', status: 'active', ad_tier: 'featured',
    city: 'New York', state: 'NY', zip_code: '10001',
    description: 'Audi Certified with 300/unlimited warranty. Virtual cockpit, Bang & Olufsen audio, adaptive cruise, lane keep assist. Quattro AWD confidence year-round.',
    thumbnail_url: 'https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?w=800&q=80',
    featured_until: FUTURE,
  },
  {
    title: '2023 Toyota Camry SE Nightshade',
    make: 'Toyota', model: 'Camry', trim: 'SE Nightshade', year: 2023,
    body_type: 'sedan', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: 'fwd', condition: 'used', mileage: 11200,
    exterior_color: 'Midnight Black', interior_color: 'Black Sport',
    horsepower: 203, engine: '2.5L I-4', seats: 5, doors: 4,
    sale_price: 28500, price_negotiable: true,
    rent_daily: 72, rent_weekly: 420, deposit_amount: 200,
    listing_type: 'both', status: 'active', ad_tier: 'basic',
    city: 'Phoenix', state: 'AZ', zip_code: '85001',
    description: 'Sleek Camry SE Nightshade Edition with blacked-out exterior trim. Sport-tuned suspension, wireless charging, JBL audio. One of the best-looking sedans at any price.',
    thumbnail_url: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=800&q=80',
  },
  {
    title: '2021 Ford Mustang GT Premium',
    make: 'Ford', model: 'Mustang', trim: 'GT Premium', year: 2021,
    body_type: 'coupe', fuel_type: 'gasoline', transmission: 'manual',
    drivetrain: 'rwd', condition: 'used', mileage: 26400,
    exterior_color: 'Grabber Blue', interior_color: 'Ebony Leather',
    horsepower: 450, engine: '5.0L V8 Coyote', seats: 4, doors: 2,
    sale_price: 37500, price_negotiable: true,
    listing_type: 'sale', status: 'active', ad_tier: 'basic',
    city: 'Nashville', state: 'TN', zip_code: '37201',
    description: 'Pure American muscle. 450hp 5.0L Coyote V8 with 6-speed manual. Active exhaust, MagneRide damping, B&O audio, heated/cooled seats. Meticulously maintained.',
    thumbnail_url: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&q=80',
  },
  {
    title: '2023 Kia EV6 GT-Line',
    make: 'Kia', model: 'EV6', trim: 'GT-Line', year: 2023,
    body_type: 'hatchback', fuel_type: 'electric', transmission: 'automatic',
    drivetrain: 'awd', condition: 'used', mileage: 12800,
    exterior_color: 'Glacier', interior_color: 'Black',
    horsepower: 320, seats: 5, doors: 4,
    sale_price: 44500, msrp: 49900, price_negotiable: false,
    rent_daily: 110, rent_weekly: 640, deposit_amount: 400,
    listing_type: 'both', status: 'active', ad_tier: 'basic',
    city: 'San Francisco', state: 'CA', zip_code: '94102',
    description: 'Award-winning EV6 with 310-mile range and 800V ultra-fast charging (10-80% in 18 min). Head-up display, augmented reality navigation, heated/ventilated seats.',
    thumbnail_url: 'https://images.unsplash.com/photo-1471444928139-48c5bf5173f8?w=800&q=80',
  },
  {
    title: '2022 RAM 1500 TRX',
    make: 'Ram', model: '1500', trim: 'TRX', year: 2022,
    body_type: 'truck', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: '4wd', condition: 'used', mileage: 14200,
    exterior_color: 'Anvil Gray', interior_color: 'Black',
    horsepower: 702, engine: '6.2L Supercharged V8', seats: 5, doors: 4,
    sale_price: 98000, price_negotiable: true,
    listing_type: 'sale', status: 'active', ad_tier: 'premium',
    city: 'Las Vegas', state: 'NV', zip_code: '89101',
    description: 'The king of performance trucks. 702hp supercharged Hellcat V8, Bilstein Black Hawk e2 shocks, 35" tires, 155mph top speed. Purpose-built to dominate.',
    thumbnail_url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80',
    featured_until: FUTURE,
  },
  {
    title: '2023 Hyundai Sonata Limited',
    make: 'Hyundai', model: 'Sonata', trim: 'Limited', year: 2023,
    body_type: 'sedan', fuel_type: 'gasoline', transmission: 'automatic',
    drivetrain: 'fwd', condition: 'used', mileage: 9800,
    exterior_color: 'Shimmering Silver', interior_color: 'Dark Gray',
    horsepower: 191, engine: '1.6L Turbo I-4', seats: 5, doors: 4,
    sale_price: 29900, price_negotiable: false,
    rent_daily: 69, rent_weekly: 399, deposit_amount: 200,
    listing_type: 'both', status: 'active', ad_tier: 'basic',
    city: 'Atlanta', state: 'GA', zip_code: '30301',
    description: 'Feature-packed Sonata Limited with solar roof charging panel, Bose audio, remote start, wireless charging, highway driving assist. Best value in its class.',
    thumbnail_url: 'https://images.unsplash.com/photo-1605559424843-9073730702e3?w=800&q=80',
  },
];

// ── Insert vehicles ───────────────────────────────────────────────────────────
console.log(`\n🚗 Seeding ${VEHICLES.length} demo vehicles...\n`);

for (const v of VEHICLES) {
  const { thumbnail_url, ...vehicleData } = v;
  try {
    const [vehicle] = await db('/vehicles', 'POST', {
      ...vehicleData,
      seller_id: SELLER_ID,
      service_records: true,
      accident_history: false,
      owners_count: vehicleData.condition === 'new' ? 0 : 1,
      listed_at: NOW,
      expires_at: FUTURE,
    });

    // Add primary image
    await db('/vehicle_images', 'POST', {
      vehicle_id: vehicle.id,
      url: thumbnail_url,
      is_primary: true,
      sort_order: 0,
      alt_text: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    });

    // Update thumbnail on vehicle
    await fetch(`${SUPABASE_URL}/rest/v1/vehicles?id=eq.${vehicle.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ thumbnail_url }),
    });

    console.log(`  ✓ ${v.year} ${v.make} ${v.model} (${v.ad_tier})`);
  } catch (err) {
    console.error(`  ✗ ${v.year} ${v.make} ${v.model}: ${err.message.slice(0, 80)}`);
  }
}

console.log('\n✅ Demo data seeded! Visit https://drivemarket-ecru.vercel.app\n');
