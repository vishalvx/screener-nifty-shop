import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toGrowwSlug } from "@/lib/groww";

// Basic CSV parser to handle quotes and commas properly
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate with ADMIN_SECRET
    const authHeader = request.headers.get("x-admin-secret");
    const adminSecret = process.env.ADMIN_SECRET;

    if (!adminSecret || authHeader !== adminSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Sync Groww API] Starting Groww instrument synchronization...");

    // 2. Fetch official Groww instrument CSV
    const csvUrl = "https://growwapi-assets.groww.in/instruments/instrument.csv";
    const response = await fetch(csvUrl, {
      next: { revalidate: 0 } // Bypass Next.js fetch cache
    } as RequestInit & { next?: { revalidate?: number } });

    if (!response.ok) {
      throw new Error(`Failed to fetch Groww CSV: ${response.statusText}`);
    }

    const csvText = await response.text();
    const rows = csvText
      .split("\n")
      .map((row) => row.trim())
      .filter((row) => row.length > 0);

    if (rows.length < 2) {
      throw new Error("CSV file is empty or missing header");
    }

    // 3. Dynamic header indices mapping
    const headers = parseCsvLine(rows[0]);
    const exchangeIdx = headers.indexOf("exchange");
    const symbolIdx = headers.indexOf("trading_symbol");
    const nameIdx = headers.indexOf("name");
    const segmentIdx = headers.indexOf("segment");

    // Fallbacks if header names change
    const finalExchangeIdx = exchangeIdx !== -1 ? exchangeIdx : 0;
    const finalSymbolIdx = symbolIdx !== -1 ? symbolIdx : 2;
    const finalNameIdx = nameIdx !== -1 ? nameIdx : 4;
    const finalSegmentIdx = segmentIdx !== -1 ? segmentIdx : 6;

    console.log(`[Sync Groww API] Parsed CSV headers. exchange_idx=${finalExchangeIdx}, symbol_idx=${finalSymbolIdx}, name_idx=${finalNameIdx}, segment_idx=${finalSegmentIdx}`);

    const instrumentsToUpsert: Array<{ symbol: string; growwSlug: string; growwUrl: string }> = [];

    // 4. Parse rows
    for (let i = 1; i < rows.length; i++) {
      const parsedRow = parseCsvLine(rows[i]);
      if (parsedRow.length < 4) continue;

      const exchange = parsedRow[finalExchangeIdx];
      const segment = parsedRow[finalSegmentIdx];
      const symbol = parsedRow[finalSymbolIdx];
      const name = parsedRow[finalNameIdx];

      // We only want Cash Equities on NSE
      if (exchange === "NSE" && segment === "CASH" && symbol && name) {
        const growwSlug = toGrowwSlug(name);
        instrumentsToUpsert.push({
          symbol,
          growwSlug,
          growwUrl: `https://groww.in/stocks/${growwSlug}`
        });
      }
    }

    console.log(`[Sync Groww API] Filtered ${instrumentsToUpsert.length} NSE CASH instruments to upsert.`);

    // 5. Bulk database upserts in batches of 15
    const batchSize = 15;
    let upsertCount = 0;

    for (let i = 0; i < instrumentsToUpsert.length; i += batchSize) {
      const batch = instrumentsToUpsert.slice(i, i + batchSize);
      
      await Promise.all(
        batch.map((item) =>
          prisma.stockInstrument.upsert({
            where: { symbol: item.symbol },
            update: {
              growwSlug: item.growwSlug,
              growwUrl: item.growwUrl,
              updatedAt: new Date()
            },
            create: {
              symbol: item.symbol,
              indices: [],
              growwSlug: item.growwSlug,
              growwUrl: item.growwUrl,
              updatedAt: new Date()
            }
          })
        )
      );

      upsertCount += batch.length;
    }

    console.log(`[Sync Groww API] Successfully synchronized ${upsertCount} instruments.`);

    return NextResponse.json({
      success: true,
      processed: upsertCount,
      message: `Successfully synchronized ${upsertCount} NSE CASH instruments from Groww CSV.`
    });

  } catch (error) {
    console.error("[Sync Groww API Error]", error);
    return NextResponse.json(
      {
        error: "Failed to synchronize Groww instruments",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
