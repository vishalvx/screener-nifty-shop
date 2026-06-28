import { prisma } from "@/lib/prisma";

const GROWW_STOCK_BASE = "https://groww.in/stocks";

/**
 * Converts a company name to a Groww-compatible slug.
 *
 * e.g. "Reliance Industries Ltd"       → "reliance-industries-ltd"
 *      "Dr. Reddy's Laboratories Ltd"  → "dr-reddys-laboratories-ltd"
 */
export function toGrowwSlug(companyName: string): string {
  let slug = companyName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "") // strip &, ., ', (, ) etc.
    .trim()
    .replace(/\s+/g, "-"); // spaces → hyphens

  // Remove common legal suffixes from the end of the slug
  slug = slug
    .replace(/-(limited|ltd|limiteddate|limited-date|indlimited)$/g, "")
    .trim();

  // Ensure it ends with "-ltd"
  return `${slug}-ltd`;
}

/**
 * Returns the full Groww deep-link URL for a company name.
 *
 * e.g. "Reliance Industries Ltd" → "https://groww.in/stocks/reliance-industries-ltd"
 */
export function toGrowwUrl(companyName: string): string {
  return `${GROWW_STOCK_BASE}/${toGrowwSlug(companyName)}`;
}

/**
 * Resolves a list of stock symbols to their respective Groww URLs.
 * Queries the database mapping collection (`StockInstrument`) in bulk.
 * Falls back to the string-based name heuristic if no database record is found.
 *
 * @param symbols Array of NSE stock symbols (e.g. ["RELIANCE", "INFY"])
 * @param fallbackNames A dictionary of symbol to company name for fallback slug generation
 * @returns A Map containing symbol-to-GrowwUrl mappings
 */
export async function resolveGrowwUrls(
  symbols: string[],
  fallbackNames: Record<string, string>
): Promise<Map<string, string>> {
  if (symbols.length === 0) {
    return new Map();
  }

  // Fetch all mappings in bulk
  const instruments = await prisma.stockInstrument.findMany({
    where: {
      symbol: { in: symbols }
    },
    select: {
      symbol: true,
      growwUrl: true
    }
  });

  const urlMap = new Map<string, string>();
  instruments.forEach((inst) => {
    if (inst.growwUrl) {
      urlMap.set(inst.symbol, inst.growwUrl);
    }
  });

  // Fallback to name-based heuristic if mapping not found in DB
  symbols.forEach((symbol) => {
    if (!urlMap.has(symbol)) {
      const name = fallbackNames[symbol] || symbol;
      urlMap.set(symbol, toGrowwUrl(name));
    }
  });

  return urlMap;
}
