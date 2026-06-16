/**
 * Fix non-car and broken photos in existing DB records.
 * Run: SUPABASE_SERVICE_KEY=<key> node scripts/fix-bad-photos.mjs
 */

const SUPABASE_URL = 'https://hhdtylvtvyobnfmfbrxo.supabase.co';
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_KEY;

if (!SERVICE_KEY) { console.error('Set SUPABASE_SERVICE_KEY env var'); process.exit(1); }

const headers = {
  apikey: SERVICE_KEY,
  Authorization: `Bearer ${SERVICE_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
};

async function db(path, method = 'GET', body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    method, headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${await res.text()}`);
  return res.json();
}

// Listings with broken (404) or non-car photos, and their verified replacements
const FIXES = [
  { make: 'Kia',          model: 'EV6',        year: 2023, url: 'https://images.unsplash.com/photo-1471444928139-48c5bf5173f8?w=800&q=80' },
  { make: 'Lexus',        model: 'RX 350',      year: 2023, url: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=800&q=80' },
  { make: 'Rivian',       model: 'R1T',         year: 2024, url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80' },
  { make: 'Mazda',        model: 'CX-5',        year: 2023, url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80' },
  { make: 'Cadillac',     model: 'Escalade',    year: 2022, url: 'https://images.unsplash.com/photo-1542362567-b07e54358753?w=800&q=80' },
  { make: 'Honda',        model: 'CR-V',        year: 2022, url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80' },
  { make: 'Nissan',       model: 'Frontier',    year: 2022, url: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=800&q=80' },
  { make: 'Hyundai',      model: 'Ioniq 6',     year: 2023, url: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800&q=80' },
  { make: 'Acura',        model: 'MDX',         year: 2023, url: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=800&q=80' },
];

console.log(`\n🔧 Fixing ${FIXES.length} bad photos...\n`);

for (const fix of FIXES) {
  try {
    // Find the vehicle
    const vehicles = await db(
      `/vehicles?make=eq.${encodeURIComponent(fix.make)}&model=eq.${encodeURIComponent(fix.model)}&year=eq.${fix.year}&select=id,title`
    );

    if (!vehicles.length) {
      console.log(`  ⚠ Not found: ${fix.year} ${fix.make} ${fix.model}`);
      continue;
    }

    const vehicle = vehicles[0];

    // Update thumbnail_url on vehicle
    await fetch(`${SUPABASE_URL}/rest/v1/vehicles?id=eq.${vehicle.id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ thumbnail_url: fix.url }),
    });

    // Delete existing primary image
    await fetch(`${SUPABASE_URL}/rest/v1/vehicle_images?vehicle_id=eq.${vehicle.id}&is_primary=eq.true`, {
      method: 'DELETE', headers,
    });

    // Insert new primary image
    await db('/vehicle_images', 'POST', {
      vehicle_id: vehicle.id,
      url: fix.url,
      is_primary: true,
      sort_order: 0,
      alt_text: `${fix.year} ${fix.make} ${fix.model}`,
    });

    console.log(`  ✓ Fixed: ${vehicle.title}`);
  } catch (err) {
    console.error(`  ✗ ${fix.year} ${fix.make} ${fix.model}: ${err.message.slice(0, 100)}`);
  }
}

console.log('\n✅ Done!\n');
