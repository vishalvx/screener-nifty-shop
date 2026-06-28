import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NIFTYSMALLCAP50_RULES } from "@/utils/constants";
import { fetchNSEIndexStocks } from "@/lib/nse";
import { StockWithSMA, EntryCandidate } from "@/types";
import { fetchMultipleStocksWithSMA20 } from "@/lib/yahoo-finance";
import { prisma } from "@/lib/prisma";
import { resolveGrowwUrls } from "@/lib/groww";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get universe parameter from query string
    const { searchParams } = new URL(request.url);
    const universe = searchParams.get("universe") || "smallcap50";

    console.log(`Fetching entry candidates for universe: ${universe}`);

    // Fetch user data to get initialCapital
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        initialCapital: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Use user's initialCapital for position sizing
    const initialCapital = user.initialCapital;

    // Get the stock list based on universe from NSE
    const stockList = await fetchNSEIndexStocks(universe);

    // Extract all symbols
    const allSymbols = stockList.map((stock) => stock.symbol);

    console.log(`Fetching prices and SMA20 for ${allSymbols.length} stocks...`);

    // Fetch current prices and SMA20 values for all stocks
    const stockDataMap = await fetchMultipleStocksWithSMA20(allSymbols);

    console.log(
      `Successfully fetched data for ${stockDataMap.size} out of ${allSymbols.length} stocks`,
    );

    // Build the result array with difference percentages
    const stocksWithSMA: StockWithSMA[] = [];

    stockList.forEach((stock) => {
      const data = stockDataMap.get(stock.symbol);

      if (data) {
        // Calculate difference percentage: ((currentPrice - sma20) / sma20) * 100
        const diffFromSMAPct = ((data.price - data.sma20) / data.sma20) * 100;

        stocksWithSMA.push({
          ...stock,
          currentPrice: data.price,
          sma20: data.sma20,
          diffFromSMA: diffFromSMAPct,
          diffFromSMAPct: diffFromSMAPct,
        });
      }
    });

    // Sort by difference percentage in ASCENDING order
    // This puts the most negative values first (stocks furthest below their SMA20)
    // These are the best entry candidates as they are oversold
    stocksWithSMA.sort((a, b) => a.diffFromSMAPct - b.diffFromSMAPct);

    // Get only the top 10 stocks with lowest (most negative) SMA difference
    const top5Stocks = stocksWithSMA.slice(0, 10);

    // Get user's active positions to check for existing holdings
    const activePositions = await prisma.position.findMany({
      where: {
        userId: session.user.id,
        isActive: true,
      },
      select: {
        symbol: true,
        lotNumber: true,
        averageCost: true,
      },
    });

    // Group positions by symbol to count lots
    const positionsBySymbol = activePositions.reduce(
      (acc, pos) => {
        if (!acc[pos.symbol]) {
          acc[pos.symbol] = [];
        }
        acc[pos.symbol].push(pos);
        return acc;
      },
      {} as Record<string, typeof activePositions>,
    );

    // Convert to EntryCandidate format with trading rules
    const entryCandidates: EntryCandidate[] = top5Stocks.map((stock) => {
      const existingPositions = positionsBySymbol[stock.symbol] || [];
      const currentLots = existingPositions.length;
      const hasPosition = currentLots > 0;

      // Calculate position size based on user's initialCapital
      const positionSize =
        initialCapital / NIFTYSMALLCAP50_RULES.positionSizeDivisor;

      // Calculate target price (exit target percentage gain)
      const targetPrice =
        stock.currentPrice * (1 + NIFTYSMALLCAP50_RULES.exitTargetPct / 100);

      // Calculate total shares we can buy with position size
      const totalShares = Math.floor(positionSize / stock.currentPrice);

      let entryType: "FRESH" | "AVERAGE" = "FRESH";
      let reason = `Stock is ${Math.abs(stock.diffFromSMAPct).toFixed(
        2,
      )}% below SMA20`;

      if (hasPosition) {
        const avgCost =
          existingPositions.reduce((sum, p) => sum + p.averageCost, 0) /
          existingPositions.length;
        const dropFromAvg = ((stock.currentPrice - avgCost) / avgCost) * 100;

        if (dropFromAvg <= -NIFTYSMALLCAP50_RULES.averageTriggerPct) {
          entryType = "AVERAGE";
          reason = `Averaging opportunity: ${Math.abs(dropFromAvg).toFixed(
            2,
          )}% below average cost (Lot ${currentLots + 1}/${
            NIFTYSMALLCAP50_RULES.maxLotsPerStock
          })`;
        } else {
          // Skip this stock if it doesn't meet averaging criteria
          reason = `Already own ${currentLots} lot(s). Price not low enough for averaging.`;
        }
      }

      return {
        ...stock,
        entryType,
        reason,
        positionSize,
        targetPrice,
        totalShares,
        currentLots,
        dropFromAvgPct: hasPosition
          ? ((stock.currentPrice -
              existingPositions.reduce((sum, p) => sum + p.averageCost, 0) /
                existingPositions.length) /
              (existingPositions.reduce((sum, p) => sum + p.averageCost, 0) /
                existingPositions.length)) *
            100
          : undefined,
        priceSource: "live",
        lastUpdated: new Date().toISOString(),
      };
    });

    // Resolve Groww deep-link URLs from the database (falling back to name heuristic)
    const entrySymbols = entryCandidates.map((c) => c.symbol);
    const fallbackNames: Record<string, string> = {};
    entryCandidates.forEach((c) => {
      if (c.name) fallbackNames[c.symbol] = c.name;
    });

    const growwUrlMap = await resolveGrowwUrls(entrySymbols, fallbackNames);
    entryCandidates.forEach((c) => {
      c.growwMapUrl = growwUrlMap.get(c.symbol);
    });

    console.log(
      `Returning ${entryCandidates.length} entry candidates out of ${stocksWithSMA.length} stocks`,
    );

    return NextResponse.json({
      candidates: entryCandidates,
      positionSize: initialCapital / NIFTYSMALLCAP50_RULES.positionSizeDivisor,
      hasBoughtToday: false, // TODO: Implement daily buy tracking
      priceSource: "live",
      lastUpdated: new Date().toISOString(),
      message: `Top ${entryCandidates.length} stocks with lowest SMA difference (best entry candidates)`,
    });
  } catch (error) {
    console.error("Error fetching entry candidates:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch entry candidates",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
