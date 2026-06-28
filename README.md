# ScreenerX

ScreenerX is a high-performance Progressive Web App (PWA) built with Next.js 14, Tailwind CSS, and Shadcn UI, designed for strategy screening and position tracking in Indian equity markets.

I kept this nifty shop screener private for a long time, and now I am making it public.

It natively implements the NIFTYSMALLCAP50 SMA20 Pullback trading strategy.

---

## Related Repositories

*   **Detail Data Scraping**: Scraping and historical index data collection is powered by [nifty-indices-datasets](https://github.com/vishalvx/nifty-indices-datasets).
*   **Backtesting Engine**: The core strategy verification and historical backtesting execution resides at [niftyshop-backtester](https://github.com/vishalvx/niftyshop-backtester).

---

## Features

*   🎯 **Pullback Screener**: Identifies oversold entry opportunities based on SMA20 distance.
*   📊 **Position Tracking**: Tracks up to 3 lots per stock with automatic average cost calculations.
*   🚦 **Rules Enforcement**: Prevents over-trading by limiting buys to maximum 1 per day.
*   🔗 **Broker Deep Linking**: Dynamically links stocks to Groww mobile and web terminals.

---

## Tech Stack

*   **Framework**: Next.js 14 (App Router)
*   **Database**: MongoDB with Prisma ORM
*   **Auth**: NextAuth.js
*   **Styling**: Tailwind CSS + Shadcn UI

---

## Getting Started

### 1. Prerequisites
*   Node.js 18+
*   pnpm (recommended)
*   MongoDB database instance

### 2. Installation
```bash
git clone https://github.com/vishalvx/screenerx.git
cd screenerx
pnpm install
```

### 3. Environment Setup
Copy the example environment configuration:
```bash
cp .env.example .env.local
```
Set the following variables:
*   `DATABASE_URL`: MongoDB connection URI.
*   `NEXTAUTH_SECRET`: Secret key for token encryption.
*   `ADMIN_SECRET`: Admin token to secure system endpoints.

### 4. Database Setup
```bash
pnpm prisma generate
pnpm prisma db push
```

### 5. Seeding Instrument Mappings (One-Time Setup)

To enable accurate Groww deep linking, you must synchronize the stock-instrument mapping cache. You can do this in two ways:

#### Option A: Command Line Script (Recommended locally)
Run the following script directly in your terminal:
```bash
pnpm db:seed-groww
```

#### Option B: HTTP Sync Endpoint
Send a request to the administrative sync endpoint:
*   **Endpoint**: `POST /api/admin/sync-groww`
*   **Header**: `x-admin-secret: <YOUR_ADMIN_SECRET>`

This downloads the official Groww instruments list, filters for active NSE CASH segment listings, and populates the `StockInstrument` collection.

> [!NOTE]
> **Technical Seeding Details & Gotchas**:
> 1. **URL Suffix Normalization**: Groww web URLs require company name slugs to end in `-ltd` (e.g. `reliance-industries-ltd`). The seeder automatically strips other legal entity suffixes (`limited`, `limited-date`, etc.) and normalizes all generated stock URLs to end with `-ltd`.
> 2. **Database Concurrency Throttling**: Since the CSV file contains over 4,000 active cash instruments, the seeder uses a throttled batch size of `15` parallel upserts. This prevents connection exhaustion and request timeouts when using shared database tiers (such as MongoDB Atlas Free Tier).

### 6. Run the Application
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Contribution & License

Please refer to [CONTRIBUTING.md](file:///Users/vishalprajapati/Developer/GROW/Projects/Stocks/screenerx/CONTRIBUTING.md) for development guidelines, and [LICENSE](file:///Users/vishalprajapati/Developer/GROW/Projects/Stocks/screenerx/LICENSE) for MIT license details.
