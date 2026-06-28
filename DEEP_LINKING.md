# Groww Deep Linking & Seeding Guide

ScreenerX features a database-backed deep-linking mechanism that redirects user stock selection to the respective stock pages on the Groww web and mobile apps.

This document describes how to seed the mapping data, how it is resolved, and key implementation constraints ("catches").

---

## 1. How to Seed the Deep Links

To map exchange symbols (e.g. `RELIANCE`, `TCS`) to their respective web dashboard slugs, you must seed the `StockInstrument` collection in MongoDB.

### Method A: Command Line Script (Recommended locally)
Run the built-in database sync seeder directly in your terminal:
```bash
npm run db:seed-groww
# or: pnpm db:seed-groww
```

### Method B: Admin Sync API Endpoint (Recommended for production)
Send a `POST` request to the administrative sync endpoint:
*   **URL**: `https://<your-domain>/api/admin/sync-groww`
*   **Headers**: 
    *   `x-admin-secret`: `<YOUR_ADMIN_SECRET>`
*   **Response**: `{ success: true, processed: 4005 }`

---

## 2. Key Implementation "Catches" (Nuances & Gotchas)

During development, we resolved several edge cases to make the links reliable:

### Catch 1: Web Slug vs. API Symbol (`groww_symbol`)
*   **The Trap**: Groww's official instruments CSV lists `groww_symbol` values (e.g. `NSE-RELIANCE`). However, mapping the URL to `https://groww.in/stocks/NSE-RELIANCE` returns a **404 error** on their website.
*   **The Solution**: Groww's website uses a slug derived from the company name (e.g. `reliance-industries-ltd`). We extract the `name` column from the CSV and slugify it programmatically.

### Catch 2: Normalizing Legal Suffixes
*   **The Trap**: Company names on the exchange contain legal suffixes like `Limited`, `Ltd`, `Ltd.`, or even `Limited-Date`. If directly converted, this creates mismatched slugs (e.g. `infosys-limited` instead of `infosys-ltd`).
*   **The Solution**: Our slug generator normalizes these suffixes. It strips any trailing occurrences of `limited`, `ltd`, `limiteddate`, `limited-date`, or `indlimited` and appends a standardized `-ltd` to the end:
    ```typescript
    "Reliance Industries"          → "reliance-industries-ltd"
    "Tata Consultancy Services Ltd"→ "tata-consultancy-services-ltd"
    "Infosys Limited"              → "infosys-ltd"
    ```

### Catch 3: MongoDB Atlas Free-Tier Concurrency Limits
*   **The Trap**: Upserting thousands of instruments using large concurrency pools (e.g., `Promise.all` with a batch size of 100) will overload the connection pool of MongoDB Atlas shared clusters, causing stats check timeouts and query failures (`AtlasError 8000`).
*   **The Solution**: The sync algorithm operates on a throttled batch size of `15` concurrent requests. This prevents database resource starvation while completing the full sync of ~4,000 stocks in under 15 seconds.

### Catch 4: Resolution Fallback
*   **The Trap**: If the seeder has not run yet (or if a new IPO is not present in the seeded cache), looking up deep links would return empty/null values.
*   **The Solution**: The candidates API has a fallback layer: if a database record is not found for a symbol, it dynamically generates the slug using the name-based heuristic on-the-fly as a fallback.
