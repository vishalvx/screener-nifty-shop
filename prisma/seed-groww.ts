import { PrismaClient } from "@prisma/client";
import { toGrowwSlug } from "../src/lib/groww";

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

const prisma = new PrismaClient();

async function main() {
  console.log("Starting Groww instrument database sync...");

  const csvUrl = "https://growwapi-assets.groww.in/instruments/instrument.csv";
  console.log(`Fetching Groww CSV from ${csvUrl}...`);
  const response = await fetch(csvUrl);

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

  const headers = parseCsvLine(rows[0]);
  const exchangeIdx = headers.indexOf("exchange");
  const symbolIdx = headers.indexOf("trading_symbol");
  const nameIdx = headers.indexOf("name");
  const segmentIdx = headers.indexOf("segment");

  const finalExchangeIdx = exchangeIdx !== -1 ? exchangeIdx : 0;
  const finalSymbolIdx = symbolIdx !== -1 ? symbolIdx : 2;
  const finalNameIdx = nameIdx !== -1 ? nameIdx : 4;
  const finalSegmentIdx = segmentIdx !== -1 ? segmentIdx : 6;

  console.log(`Parsed CSV headers. exchange_idx=${finalExchangeIdx}, symbol_idx=${finalSymbolIdx}, name_idx=${finalNameIdx}, segment_idx=${finalSegmentIdx}`);

  const instrumentsToUpsert: Array<{ symbol: string; growwSlug: string; growwUrl: string }> = [];

  for (let i = 1; i < rows.length; i++) {
    const parsedRow = parseCsvLine(rows[i]);
    if (parsedRow.length < 4) continue;

    const exchange = parsedRow[finalExchangeIdx];
    const segment = parsedRow[finalSegmentIdx];
    const symbol = parsedRow[finalSymbolIdx];
    const name = parsedRow[finalNameIdx];

    if (exchange === "NSE" && segment === "CASH" && symbol && name) {
      const growwSlug = toGrowwSlug(name);
      instrumentsToUpsert.push({
        symbol,
        growwSlug,
        growwUrl: `https://groww.in/stocks/${growwSlug}`
      });
    }
  }

  console.log(`Filtered ${instrumentsToUpsert.length} NSE CASH instruments to upsert.`);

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
    if (upsertCount % 500 === 0 || upsertCount === instrumentsToUpsert.length) {
      console.log(`Processed ${upsertCount}/${instrumentsToUpsert.length} instruments...`);
    }
  }

  console.log(`Successfully synchronized ${upsertCount} instruments.`);
}

main()
  .catch((err) => {
    console.error("Sync failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
