# DriveMarket 🚗

A premium, production-ready vehicle marketplace — Buy, Sell & Rent Cars.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui + Radix UI  
- **Backend**: Supabase (Auth + PostgreSQL + Storage)
- **Payments**: Stripe (purchases, rentals, ad boosts)
- **State**: Zustand
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod

---

## Quick Start

### 1. Install Dependencies

```bash
cd drivemarket
npm install
```

### 2. Environment Variables

```bash
cp .env.local.example .env.local
```

Fill in your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set Up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the database schema:
   ```bash
   # In Supabase SQL Editor, paste and run:
   # supabase/schema.sql
   ```
3. Enable Google OAuth in Supabase Dashboard → Authentication → Providers
4. Create storage bucket `vehicle-images` with public access

### 4. Set Up Stripe

1. Create account at [stripe.com](https://stripe.com)
2. Get API keys from Dashboard
3. Set up webhook endpoint:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
4. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
drivemarket/
├── app/
│   ├── (auth)/              # Login, Register pages
│   ├── (dashboard)/         # Buyer, Seller, Admin dashboards
│   ├── (main)/              # Public pages (homepage, vehicles, rent, sell)
│   ├── api/                 # API routes (vehicles, bookings, stripe, favorites)
│   └── auth/callback/       # OAuth callback handler
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── layout/              # Header, Footer, DashboardNav
│   ├── home/                # Homepage sections
│   ├── vehicles/            # Vehicle listing, search, gallery, detail
│   ├── booking/             # Rental booking flow
│   └── seller/              # Seller dashboard, listing form
├── lib/
│   ├── supabase/            # Client & server Supabase clients
│   ├── stripe/              # Stripe server utils
│   └── utils/               # Formatters, helpers
├── store/                   # Zustand stores (auth, search, favorites)
├── types/                   # TypeScript types + constants
└── supabase/
    └── schema.sql           # Complete database schema
```

---

## Key Features

### For Buyers
- 🔍 Advanced search with 15+ filters
- ❤️ Save favorite vehicles
- 💳 Secure purchase flow via Stripe
- 🗓️ Rental booking with date picker & insurance options

### For Sellers
- 📝 5-step listing creation wizard
- 🖼️ Photo upload to Supabase Storage
- 📊 Analytics dashboard (views, favorites, inquiries)
- 🚀 Advertising tiers: Free / Featured ($49) / Premium ($129)

### For Admins
- 👥 User management
- 🚗 Listing moderation (approve/reject)
- 📈 Platform analytics

---

## Database Schema

Key tables:
- `profiles` — extends Supabase auth users
- `vehicles` — core listings with full-text search
- `vehicle_images` — multi-photo support  
- `vehicle_features` — categorized feature tags
- `bookings` — rental bookings with Stripe payment tracking
- `transactions` — purchase flow
- `ad_orders` — advertising payment records
- `favorites`, `reviews`, `conversations`, `messages`, `notifications`

Row Level Security is enabled on all tables.

---

## Stripe Integration

### Checkout Flow

1. **Rental**: User picks dates → POST `/api/bookings` → Creates booking record → Stripe Checkout session → Webhook confirms → Booking marked `confirmed`

2. **Purchase**: User clicks Buy Now → POST `/api/stripe/checkout` with `type=purchase` → Webhook marks vehicle `sold`

3. **Ad Boost**: Seller picks tier → POST `/api/stripe/checkout` with `type=ad_boost` → Webhook upgrades `ad_tier` and sets `featured_until`

### Webhook Events Handled
- `checkout.session.completed` — confirm rental/purchase/ad boost
- `checkout.session.expired` — cancel pending booking
- `charge.refunded` — update booking to refunded/cancelled

---

## Deployment (Vercel)

```bash
npm run build   # verify build passes
```

1. Push to GitHub
2. Import to [vercel.com](https://vercel.com)
3. Add all environment variables
4. Set Stripe webhook URL to `https://your-domain.com/api/stripe/webhook`
5. Update Supabase Site URL in Auth settings

---

## Development Notes

- Dark mode supported via `next-themes`
- SEO: dynamic `<metadata>` on all major pages, sitemap-ready slugs
- Images: Next.js `<Image>` with AVIF/WebP format optimization
- Full-text search via PostgreSQL `tsvector` on vehicles table
- RLS ensures users only access their own data
