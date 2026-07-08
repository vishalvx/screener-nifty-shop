import { Stock } from "@/types";
import { ScreenerType, SCREENER_TYPES } from "@/utils/constants";

const NSE_INDICES = {
  [SCREENER_TYPES.NIFTY50]: "ind_nifty50list.csv",
  [SCREENER_TYPES.NIFTYMIDCAP50]: "ind_niftymidcap50list.csv",
  [SCREENER_TYPES.NIFTYMIDCAP150]: "ind_niftymidcap150list.csv",
  [SCREENER_TYPES.NIFTYSMALLCAP50]: "ind_niftysmallcap50list.csv",
};

interface CacheEntry {
  data: Stock[];
  timestamp: number;
}

const memoryCache = new Map<string, CacheEntry>();
const CACHE_TTL = 60 * 60 * 1000; // 1 hour cache

export async function fetchNSEIndexStocks(universe: string): Promise<Stock[]> {
  const normalizedUniverse = universe.toUpperCase();

  let indexKey: ScreenerType = SCREENER_TYPES.NIFTYSMALLCAP50;
  if (normalizedUniverse.includes("NIFTY50")) {
    indexKey = SCREENER_TYPES.NIFTY50;
  } else if (
    normalizedUniverse.includes("MIDCAP50") ||
    normalizedUniverse.includes("NIFTYMIDCAP50")
  ) {
    indexKey = SCREENER_TYPES.NIFTYMIDCAP50;
  } else if (
    normalizedUniverse.includes("MIDCAP150") ||
    normalizedUniverse.includes("NIFTYMIDCAP150")
  ) {
    indexKey = SCREENER_TYPES.NIFTYMIDCAP150;
  } else if (
    normalizedUniverse.includes("SMALLCAP50") ||
    normalizedUniverse.includes("NIFTYSMALLCAP50")
  ) {
    indexKey = SCREENER_TYPES.NIFTYSMALLCAP50;
  }

  // 1. Check Memory Cache
  const cached = memoryCache.get(indexKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log(`[NSE API] Returning ${indexKey} stocks from memory cache`);
    return cached.data;
  }

  // 2. Fetch from NSE
  const filename = NSE_INDICES[indexKey];
  const url = `https://archives.nseindia.com/content/indices/${filename}`;

  console.log(`[NSE API] Fetching live index list for ${indexKey} from ${url}`);

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 },
    } as RequestInit & { next?: { revalidate?: number } });

    if (!response.ok) {
      throw new Error(`Failed to fetch NSE index data: ${response.statusText}`);
    }

    const csvText = await response.text();
    const rows = csvText
      .split("\n")
      .map((row) => row.trim())
      .filter((row) => row.length > 0);

    const stocks: Stock[] = [];

    // Skip the first row (header validation can be done here)
    for (let i = 1; i < rows.length; i++) {
      // Simple CSV parse. NSE uses: Company Name,Industry,Symbol,Series,ISIN Code
      // Quotes are generally not used for these indices, but we'll try to split carefully
      const rowData = rows[i].split(",");

      if (rowData.length >= 3) {
        const name = rowData[0].trim();
        const symbol = rowData[2].trim();
        if (symbol && name) {
          stocks.push({ symbol, name });
        }
      }
    }

    if (stocks.length === 0) {
      throw new Error("No stocks parsed from NSE CSV.");
    }

    // Save to memory cache
    memoryCache.set(indexKey, { data: stocks, timestamp: Date.now() });

    return stocks;
  } catch (error) {
    console.error("[NSE API Error] Failed to fetch index CSV:", error);
    // If it fails, fallback to what's in the cache even if expired if we have it
    if (cached) {
      console.warn(
        `[NSE API] Falling back to expired memory cache for ${indexKey}`,
      );
      return cached.data;
    }
    throw error;
  }
}
