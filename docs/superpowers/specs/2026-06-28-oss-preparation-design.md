# Design Specification: Preparing ScreenerX for OSS Release

**Date**: 2026-06-28  
**Topic**: Transitioning ScreenerX from private repository to public OSS  
**Status**: Proposed

---

## 1. Goal & Context
The goal is to prepare the **screenerx** repository for transition from private to Open Source Software (OSS). This requires removing any personal secrets/configurations, cleaning up unused directories and files, establishing proper OSS documentation, restructuring the Groww deep-linking system to resolve mappings via a database backed by a one-time API sync, and preparing the repository to follow Next.js standards.

---

## 2. Unused Files & Folders Cleanup
*   **Keep**: `DESIGN.md` (retains the design principles of ScreenerX).
*   **Delete**:
    *   `DOCS.md`
    *   `deep-linking.md`
*   **Verify Exclusions**: Ensure that local environment configurations (`.env`, `.env.local`) are excluded from git history.
*   **Clean Workspace**: No `.cursor`, `.agent` (except active workspace tooling if required, but untracked), or `data-resources` folders will be included in the release.

---

## 3. Database Schema & Deep-Linking Resolution
We will utilize the `StockInstrument` database collection to resolve standard exchange symbols to Groww slugs and deep links.

### 3.1. Database Model (`prisma/schema.prisma`)
The existing schema definition will be kept:
```prisma
model StockInstrument {
  id          String   @id @default(auto()) @map("_id") @db.ObjectId
  symbol      String   @unique
  indices     String[]
  growwSlug   String?
  growwUrl    String?
  zerodhaSlug String?
  zerodhaUrl  String?
  updatedAt   DateTime @updatedAt
}
```

### 3.2. Administrative Seeding API Endpoint
We will introduce `src/app/api/admin/sync-groww/route.ts` to fetch and parse Groww's official instruments list, matching symbols to slugs.

*   **Endpoint**: `POST /api/admin/sync-groww`
*   **Authentication**: Header `x-admin-secret` matching the server's `ADMIN_SECRET` env variable.
*   **Behavior**:
    1. Fetches `https://growwapi-assets.groww.in/instruments/instrument.csv`.
    2. Parses the CSV records.
    3. Filters for rows where `segment` is `"CASH"`.
    4. Upserts records into `StockInstrument` collection matching symbol (e.g. mapping `nseId` / symbol to `growwSlug` and `growwUrl`).

---

## 4. API & Helper Refactoring
We will update our APIs to query `StockInstrument` in bulk rather than on-the-fly heuristic slug generation, providing a name-based fallback if no seeded match is found.

### 4.1. Core Resolver Helper (`src/lib/groww.ts`)
```typescript
import { toGrowwUrl } from "@/lib/groww-fallback"; // move existing regex string helper here
import { prisma } from "@/lib/prisma";

export async function resolveGrowwUrls(symbols: string[], fallbackNames: Record<string, string>): Promise<Map<string, string>> {
  const instruments = await prisma.stockInstrument.findMany({
    where: { symbol: { in: symbols } },
    select: { symbol: true, growwUrl: true }
  });

  const urlMap = new Map<string, string>();
  instruments.forEach((inst) => {
    if (inst.growwUrl) urlMap.set(inst.symbol, inst.growwUrl);
  });

  // Fallback to name heuristic if DB record is not found or lacks URL
  symbols.forEach((symbol) => {
    if (!urlMap.has(symbol)) {
      const name = fallbackNames[symbol] || symbol;
      urlMap.set(symbol, toGrowwUrl(name));
    }
  });

  return urlMap;
}
```

### 4.2. API Endpoint Updates
*   **`/api/stocks/entry`** and **`/api/stocks/list`**:
    *   Perform a single bulk database query using `resolveGrowwUrls` for the retrieved symbols.
    *   Inject `growwMapUrl` fields into the JSON payload returned to the client.

---

## 5. OSS Documentation
We will create and update metadata files in the root directory:

1.  **`LICENSE`**: Standard MIT License file.
2.  **`CONTRIBUTING.md`**: Clean onboarding documentation for open-source contributors.
3.  **`STRATEGY.md`**: Concise description of the NIFTYSMALLCAP50 SMA20 Pullback trading rules.
4.  **`README.md`**:
    *   Point to [nifty-indices-datasets](https://github.com/vishalvx/nifty-indices-datasets) for data scraping.
    *   Point to [niftyshop-backtester](https://github.com/vishalvx/niftyshop-backtester) for backtesting results.
    *   Document the setup and the administrative `/api/admin/sync-groww` execution flow.

---

## 6. Verification Plan
*   **Database Sync Test**: Call `POST /api/admin/sync-groww` and verify that the `StockInstrument` collection gets populated.
*   **API Verification**: Verify `/api/stocks/entry` and `/api/stocks/list` return proper `growwMapUrl` properties sourced from the database.
*   **Code Review**: Verify no credentials or API keys exist in git status or tracked files.
