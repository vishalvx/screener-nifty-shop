import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SCREENER_RULES } from "@/utils/constants";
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
    const universe = searchParams.get("universe") || "NIFTYSMALLCAP50";

    console.log(`Fetching entry candidates for universe: ${universe}`);

    const normalizedScreenerType = universe.toUpperCase();
    const rules = SCREENER_RULES[normalizedScreenerType] || SCREENER_RULES.NIFTYSMALLCAP50;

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

    // Fetch current prices and SMA20 values for all stocks (includes prev day values)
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

    // Sort by difference percentage in ASCENDING order (most negative first)
    stocksWithSMA.sort((a, b) => a.diffFromSMAPct - b.diffFromSMAPct);

    // Get user's active positions to check for existing holdings and averaging
    const activePositions = await prisma.position.findMany({
      where: {
        userId: session.user.id,
        isActive: true,
      },
      select: {
        symbol: true,
        lotNumber: true,
        averageCost: true,
        entryPrice: true,
        quantity: true,
      },
    });

    // Group positions by symbol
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

    // 1. Process Averaging Candidates
    const averagingCandidates: EntryCandidate[] = [];

    for (const [symbol, existingPositions] of Object.entries(positionsBySymbol)) {
      if (existingPositions.length === 0 || existingPositions.length >= rules.maxLotsPerStock) {
        continue;
      }

      // Find the most recent lot by sorting by lotNumber descending
      const sortedLots = [...existingPositions].sort((a, b) => b.lotNumber - a.lotNumber);
      const mostRecentLot = sortedLots[0];

      // Get the stock's live price from the data map
      const data = stockDataMap.get(symbol);
      if (!data) continue;

      const currentPrice = data.price;
      const recentLotPrice = mostRecentLot.entryPrice; // drops below its most recent purchase price
      const dropPct = ((currentPrice - recentLotPrice) / recentLotPrice) * 100;

      if (dropPct <= -rules.averageTriggerPct) {
        const stockInfo = stockList.find(s => s.symbol === symbol);
        if (!stockInfo) continue;

        const positionSize = initialCapital / rules.positionSizeDivisor;
        const totalShares = Math.floor(positionSize / currentPrice);

        // Calculate new weighted average cost
        const totalExistingShares = existingPositions.reduce((sum, p) => sum + p.quantity, 0);
        const totalExistingCost = existingPositions.reduce((sum, p) => sum + (p.entryPrice * p.quantity), 0);
        const newShares = totalShares;
        const newTotalShares = totalExistingShares + newShares;
        const newWeightedAverageCost = (totalExistingCost + (currentPrice * newShares)) / newTotalShares;
        const targetPrice = newWeightedAverageCost * (1 + rules.exitTargetPct / 100);

        averagingCandidates.push({
          symbol,
          name: stockInfo.name,
          currentPrice,
          sma20: data.sma20,
          entryType: "AVERAGE",
          reason: `Averaging opportunity: ${Math.abs(dropPct).toFixed(2)}% below recent lot price (Lot ${existingPositions.length + 1}/${rules.maxLotsPerStock})`,
          positionSize,
          targetPrice,
          totalShares,
          currentLots: existingPositions.length,
          dropFromAvgPct: dropPct,
          priceSource: "live",
          lastUpdated: new Date().toISOString(),
        });
      }
    }

    // 2. Process Fresh Entry Candidates
    const freshCandidates: EntryCandidate[] = [];

    if (rules.isVPivot) {
      // Filter out stocks already in portfolio
      const eligibleFresh = stocksWithSMA.filter(
        s => s.diffFromSMAPct < 0 && (!positionsBySymbol[s.symbol] || positionsBySymbol[s.symbol].length === 0)
      );

      // Extract top N candidates (poolSize)
      const pool = eligibleFresh.slice(0, rules.poolSize || 5);

      // For each pool candidate, calculate S1 and filter
      pool.forEach(stock => {
        const liveData = stockDataMap.get(stock.symbol);
        if (liveData && liveData.prevHigh != null && liveData.prevLow != null && liveData.prevClose != null) {
          const H = liveData.prevHigh;
          const L = liveData.prevLow;
          const C = liveData.prevClose;

          let S1 = 0;
          if (rules.pivotSystem === "camarilla") {
            S1 = C - (H - L) * (1.1 / 12);
          } else {
            // Fibonacci
            const P = (H + L + C) / 3;
            S1 = P - 0.382 * (H - L);
          }

          if (stock.currentPrice >= S1) {
            const pivotDistance = ((stock.currentPrice - S1) / stock.currentPrice) * 100;
            const positionSize = initialCapital / rules.positionSizeDivisor;
            const targetPrice = stock.currentPrice * (1 + rules.exitTargetPct / 100);
            const totalShares = Math.floor(positionSize / stock.currentPrice);

            freshCandidates.push({
              symbol: stock.symbol,
              name: stock.name,
              currentPrice: stock.currentPrice,
              sma20: stock.sma20,
              entryType: "FRESH",
              reason: `Distance to S1 support is ${pivotDistance.toFixed(2)}%`,
              positionSize,
              targetPrice,
              totalShares,
              currentLots: 0,
              prevHigh: H,
              prevLow: L,
              prevClose: C,
              pivotS1: S1,
              pivotDistance,
              priceSource: "live",
              lastUpdated: new Date().toISOString(),
            });
          }
        }
      });

      // Sort fresh candidates by pivot distance ascending (closest support first)
      freshCandidates.sort((a, b) => (a.pivotDistance || 0) - (b.pivotDistance || 0));
    } else {
      // Standard strategy: Filter out stocks already in portfolio
      const eligibleFresh = stocksWithSMA.filter(
        s => s.diffFromSMAPct < 0 && (!positionsBySymbol[s.symbol] || positionsBySymbol[s.symbol].length === 0)
      );

      // Just take top 10 stocks below SMA20
      const topStocks = eligibleFresh.slice(0, 10);
      topStocks.forEach(stock => {
        const positionSize = initialCapital / rules.positionSizeDivisor;
        const targetPrice = stock.currentPrice * (1 + rules.exitTargetPct / 100);
        const totalShares = Math.floor(positionSize / stock.currentPrice);

        freshCandidates.push({
          symbol: stock.symbol,
          name: stock.name,
          currentPrice: stock.currentPrice,
          sma20: stock.sma20,
          entryType: "FRESH",
          reason: `Stock is ${Math.abs(stock.diffFromSMAPct).toFixed(2)}% below SMA20`,
          positionSize,
          targetPrice,
          totalShares,
          currentLots: 0,
          priceSource: "live",
          lastUpdated: new Date().toISOString(),
        });
      });
    }

    // Combine: Averaging down takes priority over fresh entries
    const finalCandidates = [...averagingCandidates, ...freshCandidates];

    // Resolve Groww deep-link URLs
    const entrySymbols = finalCandidates.map((c) => c.symbol);
    const fallbackNames: Record<string, string> = {};
    finalCandidates.forEach((c) => {
      if (c.name) fallbackNames[c.symbol] = c.name;
    });

    const growwUrlMap = await resolveGrowwUrls(entrySymbols, fallbackNames);
    finalCandidates.forEach((c) => {
      c.growwMapUrl = growwUrlMap.get(c.symbol);
    });

    console.log(
      `Returning ${finalCandidates.length} entry candidates for universe ${universe}`,
    );

    return NextResponse.json({
      candidates: finalCandidates,
      positionSize: initialCapital / rules.positionSizeDivisor,
      hasBoughtToday: false, // TODO: Implement daily buy tracking
      priceSource: "live",
      lastUpdated: new Date().toISOString(),
      message: `Candidates fetched successfully. Averaging opportunities: ${averagingCandidates.length}, Fresh: ${freshCandidates.length}`,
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
